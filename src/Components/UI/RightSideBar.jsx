import { useEffect, useState } from "react";
import { HEAD, LINE, MUTE, PANEL, PERMS } from "../../Utils/UIElements";
import {
  Activity,
  PanelRightOpen,
  X,
  ChevronDown,
  Laptop,
  ShieldCheck,
} from "lucide-react";
import MemoryPanel from "./MemoryPanel";
import SystemStats from "./SystemStatus";
import GlobalGpuPanel from "./GlobalGpuPanel";
import Dropdown from "./DropDown";
import { fetchSystemResources } from "../../redux/slice/systemResourceSlice";
import { useSelector, useDispatch } from "react-redux";

function RightSideBar({model}) {
  const [permissionOpen, setPermissionOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const activity = useSelector((state) => state.messages.pending?.activity);
  const dispatch = useDispatch();

  const used=model||"Local model";

  useEffect(() => {
    dispatch(fetchSystemResources());
    const id = setInterval(() => dispatch(fetchSystemResources()), 2000);
    return () => clearInterval(id);
  }, [dispatch]);
  return (
    <>
      <button
        type="button"
        aria-label="Open activity and memory"
        title="Open activity and memory"
        aria-expanded={drawerOpen}
        onClick={() => setDrawerOpen(true)}
        className="fixed right-2 bottom-1 z-20 grid size-8 place-items-center rounded-xl bg-violet-600 text-white xl:hidden"
      >
        <PanelRightOpen size={17} />
      </button>
      {drawerOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/25 xl:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}
      <aside
        onKeyDown={(event) => {
          if (event.key === "Escape") setDrawerOpen(false);
        }}
        aria-label="Activity"
        className={`
          custom-scrollbar
          ${drawerOpen ? "fixed inset-y-0 right-0 z-40 flex w-72 max-w-full xl:static xl:w-auto xl:z-auto" : "hidden"} min-h-0 min-w-0 flex-col
          overflow-auto
          border-l p-4
          xl:flex
          ${PANEL}
          ${LINE}
        `}
      >
        {drawerOpen && (
          <button
            autoFocus
            type="button"
            title="Close sidebar"
            aria-label="Close sidebar"
            onClick={() => setDrawerOpen(false)}
            className="self-end p-2 xl:hidden"
          >
            <X size={16} />
          </button>
        )}

        <section
          className={`
            border-t ${activityOpen && "py-4"}
            first:border-t-0
            first:pt-0
            ${LINE}
          `}
        >
          <button
            onClick={() => setActivityOpen((prev) => !prev)}
            className={`
              py-4 w-full flex items-center justify-between cursor-pointer
              gap-2 text-[15px]
              ${HEAD}
            `}
          >
            <h2
              className={`
             flex gap-2 items-center
              ${HEAD}
            `}
            >
              <Activity size={16} />
              Activity
            </h2>
            <ChevronDown
              size={22}
              aria-hidden="true"
              className={`transition-transform duration-200 ${activityOpen ? "rotate-180" : ""}`}
            />
          </button>
          <div className={`${activityOpen ? "block" : "hidden"}`}>
            {used && (
              <p
                className={`
                mb-1.5 text-[13px]
                ${MUTE}
              `}
              >
                Model: {used}
              </p>
            )}

            <p role="status" className="text-sm">
              {activity || "No active request."}
            </p>
          </div>
        </section>

        <MemoryPanel />

        {/* PERMISSIONS */}

        <section
          className={`
            border-t ${permissionOpen && "pb-4"}
            ${LINE}
          `}
        >
          <button
            onClick={() => setPermissionOpen((prev) => !prev)}
            className={`
              py-4 w-full flex items-center justify-between cursor-pointer
              gap-2 text-[15px]
              ${HEAD}
            `}
          >
            <h2 className="flex gap-2 items-center">
              <ShieldCheck size={16} />
              Permissions
            </h2>
            <ChevronDown
              size={22}
              aria-hidden="true"
              className={`transition-transform duration-200 ${permissionOpen ? "rotate-180" : ""}`}
            />
          </button>

          <div className={`${permissionOpen ? "block" : "hidden"}`}>
            {PERMS.map(([key, label]) => (
              <label
                key={key}
                className="
                  mb-2 flex
                  items-center
                  justify-between
                  gap-2
                  text-[13.5px]
                "
              >
                {label}

                <Dropdown buttonClass={"py-1"} className="" align="right" />
              </label>
            ))}
          </div>
          {/* ALWAYS ASK DELETE */}

          {/* <label
            className="
              mb-2 flex
              items-center
              justify-between
              gap-2
              text-[13.5px]
            "
          >
            <span
              className="
                flex items-center
                gap-1.5
              "
            >
              Delete files
              <Lock size={12} />
            </span>

            <select disabled className={SEL}>
              <option>Always ask</option>
            </select>
          </label> */}
        </section>
        <section
          className={`
            border-t py-4
            ${LINE}
          `}
        >
          <h2
            className={`
              mb-2 flex items-center
              gap-2 text-[15px]
              ${HEAD}
            `}
          >
            <Laptop size={16} />
            Resources
          </h2>
          <div className="mb-4">
            <GlobalGpuPanel />
          </div>
          <div className="mb-4">
            <SystemStats />
          </div>
        </section>
      </aside>
    </>
  );
}

export default RightSideBar;
