import PanelControl from "./PanelControl";
import NewChat from "./NewChat";
import Header from "./Header";
import Messages from "./Messages";
import Composer from "./Composer";
import { useLayoutEffect, useRef, useState } from "react";

function CenterMain({ panels, mode, setMode, DefaultMode, history }) {
  const { chat } = history;
  const scrollRef = useRef(null); // the scrolling container
  const [atBottom, setAtBottom] = useState(true);

  function handleScroll() {
    const container = scrollRef.current;
    if (!container) return;
    // 40px tolerance so "almost at bottom" counts as bottom
    following.current=container.scrollHeight-container.scrollTop-container.clientHeight<40;setAtBottom(following.current);
  }

  function scrollToBottom() {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",
    });
  }

  const following=useRef(true);
useLayoutEffect(()=>{
const container=scrollRef.current;
following.current=true;
container.scrollTop=container.scrollHeight;
const observer=new ResizeObserver(()=>{if(following.current)container.scrollTop=container.scrollHeight});
observer.observe(container.firstElementChild);
return ()=>observer.disconnect();
},[chat?._id]);
return (<>
      <main className="relative flex h-full min-h-0 min-w-0 flex-col items-center overflow-hidden">
        {/* HEADER */}
        <div className="flex w-full items-center gap-1 px-2"><PanelControl side="left" panels={panels}/><div className="min-w-0 flex-1">
          <Header mode={mode} setMode={setMode} DefaultMode={DefaultMode} />
</div><PanelControl side="right" panels={panels}/></div>

        {/* CONVERSATION */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="
            flex-1 overflow-auto
            px-5 py-6
            custom-scrollbar
            mb-1
            w-full
          "
        >
          <div className="mx-auto flex max-w-[1060px] flex-col gap-4 w-full">
            {/* EMPTY STATE */}
            {history.issue && (
              <button role="alert" onClick={history.reload}>
                {history.issue} - Retry
              </button>
            )}
            {history.loading && <p>Loading conversation...</p>}
            {chat?.more && (
              <button disabled={history.older} onClick={history.loadOlder}>
                Load older messages
              </button>
            )}
            <NewChat chat={chat} DefaultMode={DefaultMode} mode={mode} />

            {/* MESSAGES */}
            <Messages history={history} chat={chat} />
          </div>
        </div>

        {/* COMPOSER */}
        <Composer
          history={history}
          showScrollBtn={!atBottom}
          onScrollToBottom={scrollToBottom}
        />
      </main>
    </>
  );
}

export default CenterMain;
