import "./workspace.css";import usePanels from "../Hooks/usePanels";
import useChatFinder from "../Hooks/useChatFinder";
import useMode from "../Hooks/useMode";
import LeftSideBar from "./UI/LeftSideBar";
import CenterMain from "./UI/CenterMain";
import { PAPER } from "../Utils/UIElements";
import RightSideBar from "./UI/RightSideBar";
import WelcomeScreen from "./UI/WelcomeScreen";

export default function Shuttapy() {
  const { DefaultMode, mode, setMode } = useMode();

  const panels=usePanels();const history = useChatFinder(mode, setMode);

  return (
    <div style={panels.style} data-left={panels.left} data-right={panels.right}
      className={`
        workspace overflow-hidden
        h-dvh min-h-0
        grid grid-cols-1
        font-['Instrument_Sans']
        text-[#1D1A3B]
        dark:text-[#EEEBFF]
        
        ${PAPER}
      `}
    >
      {/* Welcome Screen */}

      <WelcomeScreen />

      {/* LEFT SIDEBAR */}

      <LeftSideBar history={history} mode={mode} setMode={history.changeMode} />

      {/* CENTER */}
      <CenterMain panels={panels}
        mode={mode}
        setMode={history.changeMode}
        DefaultMode={DefaultMode}
        history={history}
      />

      {/* RIGHT ACTIVITY PANEL */}
      <RightSideBar model={history.chat?.model}/>
    </div>
  );
}
