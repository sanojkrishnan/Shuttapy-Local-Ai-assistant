import { useState } from "react";
import { Brain, ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";
import { CHAT_CONFIG } from "../../config/app";
import useMemories from "../../Hooks/useMemories";
import { HEAD, LINE, MUTE, PAPER } from "../../Utils/UIElements";
import { focus } from "../../TailwindElements/tailwindClass";
import SidebarAction from "./SidebarAction";

function MemorySwitch({ label, enabled, onChange }) {
  return (
    <button
      type="button"
      aria-label={label}
      role="switch"
      title={label}
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className={`grid h-8 w-9 shrink-0 cursor-pointer place-items-center rounded-full ${focus}`}
    >
      <span
        className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${enabled ? "bg-violet-600" : "bg-slate-400 dark:bg-slate-600"}`}
      >
        <span
          className={`size-4 rounded-full bg-white shadow-sm transition-transform ${enabled ? "translate-x-4" : ""}`}
        />
      </span>
    </button>
  );
}

function MemoryEditor({ note, onSave, onClose }) {
  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    values.content = values.content.trim();
    if (!values.content) {
      event.currentTarget.elements.content.focus();
      return;
    }
    if (await onSave(values, note._id)) onClose();
  }
  return (
    <form
      className="grid gap-2 pb-2"
      onSubmit={submit}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <select
        className={`rounded-lg p-2 capitalize ${PAPER}`}
        aria-label="Memory category"
        name="category"
        defaultValue={note.category}
      >
        {CHAT_CONFIG.memoryCategories.map((category) => (
          <option key={category}>{category}</option>
        ))}
      </select>
      <textarea
        autoFocus
        required
        rows={3}
        maxLength={CHAT_CONFIG.memoryLimit}
        name="content"
        aria-label="Memory details"
        placeholder="What should I remember?"
        defaultValue={note.content}
        className={`resize-y rounded-lg p-2 ${PAPER} ${focus}`}
      />
      <div className="flex items-center justify-end gap-3">
        <button className="cursor-pointer" type="button" onClick={onClose}>
          Cancel
        </button>
        <button
          className="cursor-pointer rounded-lg bg-violet-600 px-3 py-1.5 font-medium text-white"
          type="submit"
        >
          Save memory
        </button>
      </div>
    </form>
  );
}

function MemoryEntry({ note, onEdit, onChange, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  function confirmDelete() {
    if (
      window.confirm("Delete this memory? Existing chat messages will remain.")
    )
      onDelete(note._id);
  }
  return (
    <li className="min-w-0 py-1.5">
      <div className="flex items-center gap-1">
        <span
          className={`mr-auto truncate text-xs font-medium capitalize ${MUTE}`}
        >
          {note.category}
        </span>
        <MemorySwitch
          label={"Use " + note.category + " memory"}
          enabled={note.enabled}
          onChange={(enabled) => onChange({ enabled }, note._id)}
        />
        <SidebarAction
          icon={Pencil}
          label="Edit memory"
          onClick={() => onEdit(note)}
        />
        <SidebarAction
          icon={Trash2}
          label="Delete memory"
          className="hover:text-rose-500"
          onClick={confirmDelete}
        />
      </div>
      <button
        type="button"
        className={`flex w-full cursor-pointer items-start gap-1 rounded-lg py-1 text-left ${focus}`}
        aria-expanded={expanded}
        title={expanded ? "Collapse memory" : "Expand memory"}
        onClick={() => setExpanded(!expanded)}
      >
        <span
          className={`min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere ${expanded ? "" : "line-clamp-2"} ${note.enabled ? "" : "opacity-60"}`}
        >
          {note.content}
        </span>
        <ChevronDown
          size={14}
          className={`mt-0.5 shrink-0 transition-transform ${MUTE} ${expanded ? "rotate-180" : ""}`}
        />
      </button>
    </li>
  );
}

export default function MemoryPanel() {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(null);
  const { data, busy, issue, reload, setEnabled, save, remove } = useMemories();
  return (
    <section aria-label="Personal memory" className={`border-t ${LINE}`}>
      <button
        type="button"
        aria-label="Memory"
        aria-expanded={expanded}
        aria-controls="memory-details"
        onClick={() => setExpanded(!expanded)}
        className={`flex w-full cursor-pointer items-center gap-2 rounded-lg py-4 text-[15px] ${HEAD} ${focus}`}
      >
        <Brain size={16} />
        Memory
        {data && (
          <span
            aria-label={data.items.length + " saved memories"}
            className={`rounded-full px-2 text-xs leading-5 ${PAPER}`}
          >
            {data.items.length}
          </span>
        )}
        <ChevronDown
          size={22}
          className={`ml-auto transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
        />
      </button>
      <div id="memory-details" hidden={!expanded} className="pb-3 text-[13px]">
        {issue && (
          <p role="alert" className="mb-2 text-rose-600 dark:text-rose-300">
            {issue}{" "}
            <button className="underline" onClick={reload}>
              Retry
            </button>
          </p>
        )}
        {!data && !issue && <p role="status">Loading memories...</p>}
        {data && (
          <fieldset disabled={busy} aria-busy={busy} className="min-w-0">
            <div className="mb-2 flex items-center justify-between">
              <span>Use memories</span>
              <MemorySwitch
                label="Use memories"
                enabled={data.enabled}
                onChange={setEnabled}
              />
            </div>
            {editing ? (
              <MemoryEditor
                key={editing._id || "new"}
                note={editing}
                onSave={save}
                onClose={() => setEditing(null)}
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditing({})}
                className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 font-medium text-violet-700 hover:bg-violet-500/15 dark:text-violet-300 ${PAPER} ${focus}`}
              >
                <Plus size={15} />
                Add memory
              </button>
            )}
            {data.items.length === 0 ? (
              <p className={`py-3 text-center ${MUTE}`}>
                No saved memories yet.
              </p>
            ) : (
              <ul
                aria-label="Saved memories"
                className="custom-scrollbar mt-1 max-h-64 divide-y divide-violet-400/15 overflow-y-auto overscroll-contain px-1"
              >
                {data.items.map((note) => (
                  <MemoryEntry
                    key={note._id}
                    note={note}
                    onEdit={setEditing}
                    onChange={save}
                    onDelete={async (id) => {
                      if ((await remove(id)) && editing?._id === id)
                        setEditing(null);
                    }}
                  />
                ))}
              </ul>
            )}
          </fieldset>
        )}
      </div>
    </section>
  );
}
