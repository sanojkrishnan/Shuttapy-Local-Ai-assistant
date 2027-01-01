import { useId, useRef, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  Check,
  Ellipsis,
  Pencil,
  Pin,
  PinOff,
  Trash2,
  X,
} from "lucide-react";
import { LINE, MUTE, PANEL } from "../../Utils/UIElements";
import { focus } from "../../TailwindElements/tailwindClass";
import SidebarAction from "./SidebarAction";

function TitleEditor({ title, onCancel, onSave }) {
  function submit(event) {
    event.preventDefault();
    const nextTitle = event.currentTarget.elements.titleInput.value.trim();
    if (!nextTitle) return;
    if (nextTitle === title) onCancel();
    else onSave(nextTitle);
  }
  return (
    <form
      onSubmit={submit}
      className="flex items-center gap-1"
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
        if (
          event.key === "Enter" &&
          event.target.name === "titleInput" &&
          !event.nativeEvent.isComposing
        ) {
          event.preventDefault();
          event.currentTarget.requestSubmit();
        }
      }}
    >
      <input
        autoFocus
        onFocus={(event) => event.target.select()}
        name="titleInput"
        aria-label="Conversation title"
        defaultValue={title}
        required
        maxLength={160}
        className="h-8 min-w-0 flex-1 rounded-lg bg-violet-500/5 px-2 text-sm outline-1 outline-violet-500"
      />
      <SidebarAction icon={Check} label="Save title" type="submit" />
      <SidebarAction icon={X} label="Cancel rename" onClick={onCancel} />
    </form>
  );
}

export default function ConversationRow({
  conversation,
  active,
  onSelect,
  onUpdate,
  onDelete,
}) {
  const { title, pinned, archived } = conversation;
  const [editing, setEditing] = useState(false);
  const menuId = useId();
  const menu = useRef(null);
  const trigger = useRef(null);

  // The native popover renders above the scrolling list. Measure it after opening
  // so the last row can open upwards without relying on a hardcoded menu height.
  function positionMenu(event) {
    if (event.newState !== "open") return;
    const panel = event.currentTarget;
    const anchor = trigger.current.getBoundingClientRect();
    const gap = 6;
    const fitsBelow =
      anchor.bottom + gap + panel.offsetHeight <= window.innerHeight;
    const top = fitsBelow
      ? anchor.bottom + gap
      : anchor.top - gap - panel.offsetHeight;
    panel.style.top = Math.max(gap, top) + "px";
    panel.style.left = Math.max(gap, anchor.right - panel.offsetWidth) + "px";
  }
  function runAction(action) {
    menu.current.hidePopover();
    action();
  }

  if (editing)
    return (
      <TitleEditor
        title={title}
        onCancel={() => setEditing(false)}
        onSave={(nextTitle) => {
          setEditing(false);
          onUpdate({ title: nextTitle });
        }}
      />
    );

  const actions = [
    {
      label: pinned ? "Unpin" : "Pin",
      icon: pinned ? PinOff : Pin,
      run: () => onUpdate({ pinned: !pinned }),
    },
    {
      label: archived ? "Restore" : "Archive",
      icon: archived ? ArchiveRestore : Archive,
      run: () => onUpdate({ archived: !archived }),
    },
    { label: "Delete", icon: Trash2, run: onDelete },
  ];
  return (
    <div
      className={`group flex min-w-0 items-center rounded-xl px-1 transition-colors ${active ? "bg-violet-500/12 text-violet-800 dark:text-violet-200" : "hover:bg-violet-500/5"}`}
    >
      <button
        type="button"
        onClick={onSelect}
        title={title}
        aria-current={active ? "page" : undefined}
        className={`flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg px-1.5 py-2 text-left text-[13.5px] ${focus}`}
      >
        {pinned && (
          <Pin
            aria-label="Pinned"
            size={13}
            className="shrink-0 fill-current text-violet-500"
          />
        )}
        <span className="truncate">{title}</span>
      </button>
      <SidebarAction
        icon={Pencil}
        label={"Rename " + title}
        onClick={() => setEditing(true)}
        className={`${MUTE} pointer-fine:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100`}
      />
      <SidebarAction
        ref={trigger}
        icon={Ellipsis}
        label={"Actions for " + title}
        popoverTarget={menuId}
        className={`${MUTE} pointer-fine:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 group-has-[:popover-open]:opacity-100`}
      />
      <div
        id={menuId}
        popover="auto"
        ref={menu}
        onToggle={positionMenu}
        className={`fixed inset-auto m-0 w-40 max-h-[90dvh] overflow-y-auto rounded-xl border p-1 text-sm text-[#1D1A3B] shadow-lg dark:text-[#EEEBFF] ${PANEL} ${LINE}`}
      >
        {actions.map(({ label, icon: Icon, run }) => (
          <button
            key={label}
            title={label}
            type="button"
            onClick={() => runAction(run)}
            className={`flex min-h-9 pointer-coarse:min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 hover:bg-violet-500/10 ${focus} ${label === "Delete" ? "text-rose-600 dark:text-rose-400" : ""}`}
          >
            <Icon aria-hidden="true" size={15} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
