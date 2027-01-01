import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { memoryService } from "../services/memoryService";
import { describeError } from "../Utils/APIClient";

/** Keep a single list for the badge and entries. Mutations return the saved
 * record, so the sidebar can update it without fetching every page again. */
export default function useMemories() {
  const [data, setData] = useState(null);
  const [issue, setIssue] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  // Only the server executes commands. A possible memory change through chat
  // invalidates our list when the request finishes, even after a disconnect.
  const commandPending = useSelector((state) =>
    /^(remember|forget)\s/i.test(state.messages.pending?.message || ""),
  );

  function reload() {
    setRevision((value) => value + 1);
  }
  useEffect(() => {
    if (commandPending) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const result = await memoryService.list(controller.signal);
        if (!controller.signal.aborted) {
          setData(result);
          setIssue("");
        }
      } catch (error) {
        if (!controller.signal.aborted) setIssue(describeError(error));
      }
    }, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [revision, commandPending]);

  async function change(action, applyResult) {
    if (busy) return false;
    setBusy(true);
    setIssue("");
    try {
      const response = await action();
      setData((current) => applyResult(current, response.data));
      return true;
    } catch (error) {
      setIssue(describeError(error));
      return false;
    } finally {
      setBusy(false);
    }
  }

  function save(values, id) {
    const action = () =>
      id ? memoryService.update(id, values) : memoryService.create(values);
    return change(action, (current, saved) => ({
      ...current,
      items: [saved, ...current.items.filter((note) => note._id !== saved._id)],
    }));
  }
  function remove(id) {
    return change(
      () => memoryService.remove(id),
      (current) => ({
        ...current,
        items: current.items.filter((note) => note._id !== id),
      }),
    );
  }
  function setEnabled(enabled) {
    return change(
      () => memoryService.setEnabled(enabled),
      (current, settings) => ({ ...current, enabled: settings.enabled }),
    );
  }
  return {
    data,
    issue,
    busy: busy || commandPending,
    reload,
    setEnabled,
    save,
    remove,
  };
}
