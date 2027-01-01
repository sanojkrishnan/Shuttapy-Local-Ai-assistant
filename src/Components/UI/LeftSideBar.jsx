import { useState } from "react";
import ConversationHistory from "./ConversationHistory";
import { Plus } from "lucide-react";
import { HEAD, LINE, MUTE, PANEL } from "../../Utils/UIElements";
import { MODES } from "../../Utils/Modes";
import { focus } from "../../TailwindElements/tailwindClass";
import { Button } from "./Button";
import ShuttapyMascot from "./ShuttapyMascot";
import BellButton from "./BellButton";
import { useShuttapyState } from "../../Hooks/useShuttapyState";
import ThemeToggle from "./ThemeToggle";
import UpdateChecker from "./UpdateChecker";

function LeftSideBar({ history, mode, setMode }) {
  const { setActiveId, createNewChat } = history;
  const [open, setOpen] = useState(false);
  const { state, talking } = useShuttapyState({
    enable: ["error", "sleep", "success"],
  });

  return (
    <>
      {/* LEFT SIDEBAR */}
      <button
        title="Toggle history" aria-label="Toggle history"
        aria-expanded={open}
        className="md:hidden fixed bottom-1 left-1 z-40 bg-violet-600 text-white px-2 rounded-xl"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Chats"}
      </button>
      <aside
        className={`
           z-20
    ${open ? "fixed inset-y-0 left-0 flex w-72 pb-12 md:static md:w-auto" : "hidden"} min-h-0 min-w-0 flex-col gap-2 overflow-y-auto
    border-r p-2 md:flex custom-scrollbar
    ${PANEL}
    ${LINE}
        `}
      >
        <div
          className={`
            flex items-center justify-center border-b-2
            text-[25px]
            ${HEAD}
          `}
        >
          <ShuttapyMascot state={state} talking={talking} size={80} />
          <span className="pr-6"> Shuttapy </span>
        </div>
        {/* VISUAL CONFIRMATION BUTTON */}

        <div className="m-1 flex justify-between gap-3 items-center">
          <ThemeToggle />
          <div className="flex items-center justify-end gap-2">
            <UpdateChecker />
            <BellButton />
          </div>
        </div>

        {/* MODES */}

        <nav
          aria-label="Modes"
          className="custom-scrollbar flex min-h-12 max-h-[43dvh] shrink flex-col gap-0.5 overflow-y-auto"
        >
          {Object.entries(MODES).map(([key, value]) => (
            <button
              key={key}
              aria-current={key === mode}
              onClick={() => setMode(key)}
              className={`
                flex items-center gap-2.5
                shrink-0 rounded-xl px-2.5 py-1.5
                text-left text-[14.5px] cursor-pointer
                ${focus}
                ${
                  key === mode
                    ? "bg-[#1D1A3B] font-medium text-[#F8F7FD] dark:bg-[#EEEBFF] dark:text-[#1D1A3B]"
                    : `${MUTE} hover:bg-[#ECEAF6] dark:hover:bg-[#14122B]`
                }
              `}
            >
              <value.icon size={18} />

              {value.label}
            </button>
          ))}
        </nav>

        {/* NEW CHAT */}

        <Button
          onClick={() => {
            createNewChat();
            setOpen(false);
          }}
          className="shrink-0 justify-center"
        >
          <Plus size={16} />
          New chat
        </Button>

        <ConversationHistory
          history={history}
          onSelect={(id) => {
            setActiveId(id);
            setOpen(false);
          }}
        />
      </aside>
    </>
  );
}

export default LeftSideBar;
