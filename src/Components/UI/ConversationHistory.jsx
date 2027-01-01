import { useState, useRef } from "react";
import {
  Archive,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import { HEAD, MUTE, LINE, PANEL } from "../../Utils/UIElements";
import { focus } from "../../TailwindElements/tailwindClass";
import ConversationRow from "./ConversationRow";
import SidebarAction from "./SidebarAction";

function HistoryHeading({ search, filter }) {
  const [expanded, setExpanded] = useState(false);
  const input = useRef(null);
  const trigger = useRef(null);
  function close() {
    filter("");
    setExpanded(false);
    trigger.current.focus();
  }
  function open() {
    setExpanded(true);
    requestAnimationFrame(() => input.current?.focus());
  }
  return (
    <div className="relative flex h-10 shrink-0 items-center justify-between px-1">
      <h2 className={`pl-1 text-[15px] ${HEAD}`}>History</h2>
      <SidebarAction
        ref={trigger}
        icon={Search}
        label="Search conversations"
        aria-expanded={expanded}
        tabIndex={expanded ? -1 : 0}
        onClick={open}
      />
      <div
        inert={!expanded}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            close();
          }
        }}
        className={`absolute inset-y-0.5 right-1 flex items-center overflow-hidden rounded-xl border focus-within:border-violet-400 transition-[width,opacity] duration-200 motion-reduce:transition-none ${PANEL} ${LINE} ${expanded ? "w-[calc(100%-0.5rem)] opacity-100" : "pointer-events-none w-8 opacity-0"}`}
      >
        <Search
          size={15}
          className={`ml-2.5 shrink-0 ${MUTE}`}
          aria-hidden="true"
        />
        <input
          ref={input}
          value={search}
          onChange={(event) => filter(event.target.value)}
          aria-label="Search chats"
          placeholder="Search chats"
          className="min-w-0 flex-1 px-2 text-sm outline-none"
        />
        <SidebarAction icon={X} label="Close search" onClick={close} />
      </div>
    </div>
  );
}

export default function ConversationHistory({ history, onSelect }) {
  const { chats, chat, archived, search, page, more, setPage } = history;
  const groups = [
    { name: "Pinned", items: chats.filter((item) => item.pinned) },
    { name: "Recent", items: chats.filter((item) => !item.pinned) },
  ];
  function renderRows() {
    if (history.listError)
      return (
        <button onClick={history.reload} className="p-2 text-sm text-rose-500">
          {history.listError} - Retry
        </button>
      );
    if (history.listLoading)
      return (
        <p role="status" className={`p-2 text-xs ${MUTE}`}>
          Loading chats...
        </p>
      );
    if (!chats.length) {
      const empty = archived ? "No archived chats" : "No conversations yet";
      return (
        <p role="status" className={`p-2 text-xs ${MUTE}`}>
          {search ? "No matching conversations" : empty}
        </p>
      );
    }
    return groups.map(
      ({ name, items }) =>
        items.length > 0 && (
          <div key={name}>
            {groups[0].items.length > 0 && (
              <h3 className={`px-2 pt-2 pb-1 text-xs font-medium ${MUTE}`}>
                {name}
              </h3>
            )}
            {items.map((item) => (
              <ConversationRow
                key={item._id}
                conversation={item}
                active={item._id === chat?._id}
                onSelect={() => onSelect(item._id)}
                onUpdate={(changes) =>
                  history.updateConversation(item._id, changes)
                }
                onDelete={() => history.deleteConversation(item._id)}
              />
            ))}
          </div>
        ),
    );
  }
  return (
    <section
      aria-label="Conversation history"
      className="flex min-h-36 flex-1 flex-col gap-1"
    >
      <HistoryHeading search={search} filter={history.filter} />
      <button
        type="button"
        aria-expanded={archived}
        aria-controls="conversation-list"
        onClick={history.toggleArchive}
        className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-[13px] hover:bg-violet-500/5 ${MUTE} ${focus} ${archived ? "" : "order-last"}`}
      >
        <Archive size={15} />
        Archived{" "}
        <ChevronDown
          size={15}
          className={`ml-auto transition-transform ${archived ? "rotate-180" : ""}`}
        />
      </button>

      <div
        id="conversation-list"
        key={String(archived) + page + search}
        aria-label={archived ? "Archived conversations" : "Chats"}
        className="custom-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-0.5"
        onScroll={(event) =>
          event.currentTarget.querySelector(":popover-open")?.hidePopover()
        }
      >
        {renderRows()}
      </div>
      {(page > 1 || more) && (
        <div className={`flex items-center justify-between text-xs ${MUTE}`}>
          <SidebarAction
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            label="Previous conversations"
            icon={ChevronLeft}
          />
          Page {page}
          <SidebarAction
            disabled={!more}
            onClick={() => setPage(page + 1)}
            label="Next conversations"
            icon={ChevronRight}
          />
        </div>
      )}
    </section>
  );
}
