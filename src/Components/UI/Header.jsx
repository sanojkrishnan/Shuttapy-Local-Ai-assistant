import { useEffect } from "react";
import { MODES } from "../../Utils/Modes";
import { HEAD, LINE, MUTE, PANEL } from "../../Utils/UIElements";
import { TriangleAlert } from "lucide-react";
import { selectPermitted } from "../../redux/slice/gpuSlice";
import { useDispatch, useSelector } from "react-redux";
import { startShuttapy } from "../../redux/slice/shuttapySlice";
import useShuttapyConnection from "../../Hooks/useShuttapyConnection";
// import useNotifications from "../../Hooks/useNotifications";

function Header({ mode, setMode, DefaultMode }) {
  const permitted = useSelector(selectPermitted);
  // const { notify } = useNotifications();
  const dispatch = useDispatch();

  const { started, starting, startingError } = useShuttapyConnection();
  useEffect(() => {
    dispatch(startShuttapy());
  }, [dispatch]);

  // notification
  // useEffect(() => {
  //   if (!startingError) return;

  //   notify({
  //     title: "Something Went Wrong...!",
  //     message: startingError,
  //     type: "confirm",
  //     needsAction : true
  //   });
  // }, [startingError, notify]);

  return (
    <>
      <header
        className={`
            flex items-center justify-between
            gap-2 overflow-x-auto border-b
            px-1 py-2
            ${LINE}
          `}
      >
        <select
          aria-label="Mode"
          value={mode}
          onChange={(event) => setMode(event.target.value)}
          className={`
              rounded-lg border
              px-2 py-1.5
              
              ${PANEL}
              ${LINE}
            `}
        >
          {Object.entries(MODES).map(([key, value]) => (
            <option key={key} value={key}>
              {value.label}
            </option>
          ))}
        </select>

        <b
          className={`
              hidden text-lg
              md:block
              ${HEAD}
            `}
        >
          {DefaultMode.label}
        </b>

        <span
          className={`
              flex items-center gap-1.5
              text-[12.5px] ${permitted ? "ml-2.5" : ""}
              ${MUTE}
            `}
        >
          <i
            className={`
                h-2 w-2 rounded-full
                ${started ? "bg-emerald-500" : starting ? "bg-amber-500 animate-pulse" : startingError ? "bg-orange-500 animate-pulse" : " bg-red-500 animate-pulse"}
              `}
          />
          {started
            ? "Local Model"
            : starting
              ? "Connecting"
              : startingError
                ? "Error"
                : "Global Model"}
        </span>

        <span
          className={`hidden lg:flex rounded-xl border-3 border-amber-100 p-1 px-2 items-center gap-1.5 text-[12px] font-semibold ${
            permitted ? " bg-red-500 text-white" : "opacity-30"
          }`}
        >
          {permitted ? (
            <span className="flex gap-1.5">
              <TriangleAlert className="animate-pulse text-white" size={18} />
              Global GPU on
            </span>
          ) : (
            "External GPU off"
          )}
        </span>
      </header>
    </>
  );
}

export default Header;
