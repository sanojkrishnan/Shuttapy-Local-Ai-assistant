import axios from "axios";
import { API_CONFIG } from "../config/app";

const apiClient = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
});

export function describeError(error) {
  const body = error.response?.data;
  return (
    body?.error?.message || body?.message || error.message || "Request failed"
  );
}

async function checkStreamResponse(response) {
  if (!response.ok) {
    const fallback = "Request failed (HTTP " + response.status + ")";
    const type = response.headers.get("content-type") || "";
    if (!type.includes("application/json")) throw new Error(fallback);
    const body = await response.json();
    throw new Error(body.error?.message || body.message || fallback);
  }
  if (!response.body)
    throw new Error("The server returned no response stream.");
}

/**
 * Read UTF-8 incrementally. A cold model needs a longer deadline than a model
 * already producing text. Both deadlines also cover stalled network reads.
 * @param {string} path Relative API path.
 * @param {object} data JSON request.
 * @param {Function} onChunk Called for each decoded text fragment.
 * @param {{signal?:AbortSignal}} options Pass the caller's cancellation signal.
 * @returns {Promise<{reply:string}>} Complete text after a clean stream close.
 * @throws {Error} HTTP failure, interrupted connection, cancellation or timeout.
 */
async function stream(path, data, onChunk, { signal, onActivity } = {}) {
  const timeout = new AbortController();
  const combined = signal
    ? AbortSignal.any([signal, timeout.signal])
    : timeout.signal;
  let timer;
  function setDeadline(milliseconds) {
    clearTimeout(timer);
    timer = setTimeout(() => timeout.abort(), milliseconds);
  }
  try {
    setDeadline(API_CONFIG.firstOutputMs);
    const response = await fetch(new URL(path, API_CONFIG.baseURL), {
      method: "POST",
      headers: {
        Accept: "application/x-ndjson",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
      signal: combined,
    });
    await checkStreamResponse(response);
    const reader = response.body
      .pipeThrough(new TextDecoderStream())
      .getReader();
    let reply = "",
      buffer = "";
    const events = response.headers.get("content-type")?.includes("ndjson");
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          if (events) throw new Error("Stream interrupted before completion.");
          return { reply };
        }

        if (!events) {
          setDeadline(API_CONFIG.streamIdleMs);
          reply += value;
          onChunk(value);
          continue;
        }
        // A transport chunk can contain a partial event or several complete lines.
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop();
        for (const line of lines) {
          const event = JSON.parse(line);
          if (event.type === "error") throw new Error(event.message);
          if (event.type === "done") return { reply, sources: event.sources };
          if (event.type === "activity") {
            setDeadline(API_CONFIG.firstOutputMs);
            onActivity?.(event.label);
          }
          if (event.type === "text") {
            setDeadline(API_CONFIG.streamIdleMs);
            reply += event.chunk;
            onChunk(event.chunk);
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  } catch (error) {
    if (timeout.signal.aborted)
      throw new Error("The reply timed out. Check Ollama and retry.", {
        cause: error,
      });
    throw error;
  } finally {
    clearTimeout(timer);
    timeout.abort();
  }
}

const responseBody = (response) => response.data;
export const api = {
  get: (url, config) => apiClient.get(url, config).then(responseBody),
  post: (url, data, config) =>
    apiClient.post(url, data, config).then(responseBody),
  patch: (url, data, config) =>
    apiClient.patch(url, data, config).then(responseBody),
  delete: (url, config) => apiClient.delete(url, config).then(responseBody),
  stream,
};
export default apiClient;
