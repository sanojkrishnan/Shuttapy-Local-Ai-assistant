import { useState, useEffect, useCallback } from "react";
import { CHAT_CONFIG } from "../config/app";
import { conversationService } from "../services/conversationService";
import { describeError } from "../Utils/APIClient";
import useChatStream from "./useChatStream";
import useConversationHistory from "./useConversationHistory";

/**
 * Coordinate sidebar selection and the two independent history and stream hooks.
 * Only the selected ID survives locally. MongoDB owns the conversation contents.
 * @param {string} mode Selected mode for new chats.
 * @param {Function} setMode Restores the saved mode when switching chats.
 * @returns {object} Sidebar actions, message state and generation controls.
 */
export default function useChatFinder(mode, setMode) {
  const [id, select] = useState(() =>
    localStorage.getItem(CHAT_CONFIG.activeIdKey),
  );
  const [list, setList] = useState({ items: [] });
  const [search, setSearch] = useState("");
  const [archived, setArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [listError, setListError] = useState("");
  const [issue, setIssue] = useState("");
  const [creating, setCreating] = useState(false);

  function reload() {
    setIssue("");
    setRevision((value) => value + 1);
  }

  const setActiveId = useCallback((next) => {
    if (next) localStorage.setItem(CHAT_CONFIG.activeIdKey, next);
    else localStorage.removeItem(CHAT_CONFIG.activeIdKey);
    select(next);
    setIssue("");
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = { q: search, archived, page };
        const result = await conversationService.list(
          params,
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setList({ ...result, search, archived });
          setListError("");
        }
      } catch (error) {
        if (!controller.signal.aborted) setListError(describeError(error));
      }
    }, CHAT_CONFIG.searchDelayMs);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [search, archived, page, revision]);

  async function updateConversation(target, changes) {
    try {
      await conversationService.patch(target, changes);
      if (changes.archived !== undefined && list.items.length === 1 && page > 1)
        setPage(page - 1);
      reload();
    } catch (error) {
      setIssue(describeError(error));
    }
  }

  async function deleteConversation(target) {
    if (!window.confirm("Delete conversation and all messages?")) return;
    try {
      await conversationService.remove(target);
      if (target === id) setActiveId(null);
      if (list.items.length === 1 && page > 1) setPage(page - 1);
      reload();
    } catch (error) {
      setIssue(describeError(error));
    }
  }

  async function createNewChat() {
    if (creating) return;
    setCreating(true);
    try {
      const record = await conversationService.create(mode);
      setActiveId(record._id);
      setPage(1);
      setSearch("");
      setArchived(false);
      reload();
      return record._id;
    } catch (error) {
      setIssue(describeError(error));
    } finally {
      setCreating(false);
    }
  }

const [selection,setSelection]=useState({});
const model=selection.id===id?selection.model:undefined;
async function deleteMessage(message){
 if(!window.confirm("Delete only this message and its saved versions? Other messages and long-term memory will stay."))return;
 try{await conversationService.deleteMessage(message._id);reload()}catch(error){setIssue(describeError(error))}
}
const stream=useChatStream(id,createNewChat,reload,model);
  const history = useConversationHistory({
    id,
    revision,
    setActiveId,
    setMode,
    setIssue,
    streamingId: stream.streaming?.conversationId,
  });
  const waitingForChat = id && !history.chat;
  const pendingAnswer = history.chat?.messages.at(-1)?.status === "generating";
  return {
    ...history,
    ...stream,deleteMessage,model:model||history.chat?.model,setModel:model=>setSelection({id,model}),
    busy: Boolean(
      stream.generating || creating || waitingForChat || pendingAnswer,
    ),
    listError,
    listLoading:
      !issue &&
      (list.search !== search ||
        list.archived !== archived ||
        list.page !== page),
    chats: list.items,
    more: list.more,
    page,
    setPage,
    search,
    archived,
    issue,
    reload,
    setActiveId,
    createNewChat,
    updateConversation,
    deleteConversation,
    changeMode(next) {
      setMode(next);
      if (id) updateConversation(id, { mode: next });
    },
    filter(text) {
      setSearch(text);
      setPage(1);
    },
    toggleArchive() {
      setArchived(!archived);
      setPage(1);
    },
  };
}
