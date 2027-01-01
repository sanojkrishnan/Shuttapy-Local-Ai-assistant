import ModelSelect from "./ModelSelect";
import { ArrowUp, ChevronDown, Paperclip } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { setMode } from "../../redux/slice/messageSlice";
import { focus, iconBtn } from "../../TailwindElements/tailwindClass";
import { LINE, PANEL } from "../../Utils/UIElements";
import { useEffect, useRef } from "react";
import useFileMethods from "../../Hooks/useFileMethods";
import FilePreview from "./FilePreview";
import { Button } from "./Button";

function Composer({ history, showScrollBtn, onScrollToBottom }) {
  const dispatch = useDispatch();
  const mode = useSelector((state) => state.messages.researchMode);
  const fileRef = useRef(null);
  const textareaRef = useRef(null);

  const {
    fileError,
    handleFileSelect,
    removeFile,
    handleSend,
    files,
    text,
    setText,
  } = useFileMethods(history);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto"; // reset so it can shrink too
    textarea.style.height = `${textarea.scrollHeight}px`; // grow to fit content
  }, [text]);


  return (
    <>
      <div className="w-full  mb-4 px-5 pt-1.5">
        <div className="mx-auto w-full max-w-[1000px]">
          <div className="flex flex-wrap items-center gap-2 mb-2 text-sm">
            <select
              aria-label="Research mode"
              className="rounded-lg border border-violet-400/40 px-2 py-1 dark:bg-slate-900"
              value={mode}
              disabled={history.busy}
              onChange={(event) => {
                localStorage.setItem(
                  "shuttapy.researchMode",
                  event.target.value,
                );
                dispatch(setMode(event.target.value));
              }}
            >
              <option value="auto">Auto</option>
              <option value="local">Local only</option>
              <option value="web">Web search</option>
              <option value="deep">Deep research</option>
            </select><ModelSelect history={history}/>
            <small className="hidden lg:block">
              {files.length
                ? "Shared with local model only. Omit secrets."
                : mode === "local"
                  ? "Web research off"
                  : "Public questions may go to search providers"}
            </small>
          </div>
          {fileError && <p role="alert">{fileError}</p>}
          <FilePreview files={files} removeFile={removeFile} />

          {/* INPUT ROW: pr-14 leaves room for the chevron */}
          <div className="relative flex w-full items-center pr-14">
            {/* input box */}
            <div
              className={`
          relative z-10
          flex min-w-0 flex-1 items-end gap-1.5
          rounded-[26px]
          border py-2 pl-3 pr-2
          focus-within:border-violet-500
          ${PANEL}
          ${LINE}
        `}
            >
              {/* FILE INPUT */}

              <input
                ref={fileRef}
                type="file"
                accept=".txt,.md,.js,.jsx,.ts,.tsx,.py,.css,.html,.json,.csv,.log"
                hidden
                onChange={handleFileSelect}
              />

              <button
                className={`cursor-pointer ${iconBtn}`}
                onClick={() => fileRef.current?.click()}
                title="Attach text file" aria-label="Attach files"
              >
                <Paperclip size={18} />
              </button>

              {/* TEXTAREA */}

              <textarea
                ref={textareaRef}
                rows={1}
                value={text}
                placeholder="Message Shuttapy"
                aria-label="Message"
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (!event.nativeEvent.isComposing && event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    handleSend();
                  }
                }}
                className="
                  max-h-50
                  min-w-0 flex-1 resize-none
                  border-0
                  overflow-y-auto
                  bg-transparent
                  px-1 py-2
                  text-[15.5px]
                  outline-none
                  custom-scrollbar
                "
              />

              {/* SEND */}
              <button
                title={history.streaming?"Stop generation":"Send message"} onClick={history.streaming ? history.stop : handleSend}
                disabled={!history.streaming && (history.busy || !text.trim())}
                aria-label={
                  history.streaming ? "Stop generation" : "Send message"
                }
                className={`cursor-pointer
                  grid h-10.5 w-10.5
                  shrink-0 place-items-center
                  rounded-full
                  bg-violet-600
                  text-white
                  hover:bg-violet-700
                  disabled:cursor-default
                  disabled:opacity-40
                  ${focus}
                `}
              >
                {history.streaming ? "Stop" : <ArrowUp size={20} />}
              </button>
            </div>

            <div className="absolute right-0 z-0 flex items-center justify-center">
              <Button
                onClick={onScrollToBottom}
                title="Scroll to bottom" aria-label="Scroll to bottom"
                aria-hidden={!showScrollBtn}
                tabIndex={showScrollBtn ? 0 : -1}
                className={`
            flex h-fit w-fit p-2
            transition-all duration-300 ease-out
            ${
              showScrollBtn
                ? "translate-x-0 opacity-100"
                : "-translate-x-14 opacity-0 pointer-events-none"
            }
          `}
              >
                <ChevronDown />
              </Button>
            </div>
          </div>
          
        </div>
      </div>
    </>
  );
}

export default Composer;
