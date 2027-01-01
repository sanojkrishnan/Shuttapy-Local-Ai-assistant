import { useEffect, useState, useEffectEvent } from "react";
import { CHAT_CONFIG } from "../config/app";
import { conversationService } from "../services/conversationService";
import { describeError } from "../Utils/APIClient";

/** Load the latest page and prepend older pages without mixing chat IDs. */
export default function useConversationHistory({
  id,
  revision,
  setActiveId,
  setMode,
  setIssue,
  streamingId,
}) {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [older, setOlder] = useState(false);
  const ownsStream = useEffectEvent(() => streamingId === id);
  const chat = record?._id === id ? record : null;

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer;
    async function load() {
      setLoading(true);
      try {
        const [metadata, history] = await Promise.all([
          conversationService.get(id, signal),
          conversationService.history(id, 1, signal),
        ]);
        if (signal.aborted) return;
        setRecord({
          ...metadata,
          messages: history.items,
          page: 1,
          more: history.more,
          canRetry: history.canRetry,
        });
        setMode(metadata.mode);
        // Poll only when a different tab or a disconnected client owns the stream.
        if (history.items.at(-1)?.status === "generating" && !ownsStream()) {
          timer = setTimeout(load, CHAT_CONFIG.statusPollMs);
        }
      } catch (error) {
        if (signal.aborted) return;
        if (error.response?.status === 404) setActiveId(null);
        setIssue(describeError(error));
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    // Deferring also avoids a duplicate request during the StrictMode mount check.
    timer = setTimeout(load, 0);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [id, revision, setActiveId, setMode, setIssue]);

  async function loadOlder() {
    if (older || !chat?.more) return;
    setOlder(true);
    try {
      const result = await conversationService.history(id, chat.page + 1);
      setRecord((current) => {
        if (current !== chat) return current;
        return {
          ...chat,
          messages: [...result.items, ...chat.messages],
          page: result.page,
          more: result.more,
        };
      });
    } catch (error) {
      setIssue(describeError(error));
    } finally {
      setOlder(false);
    }
  }
  return { chat, loading: loading && Boolean(id), older, loadOlder };
}
