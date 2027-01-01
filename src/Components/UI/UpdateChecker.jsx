import { RotateCwClock } from "lucide-react";
import { Button } from "./Button";
import { useDispatch, useSelector } from "react-redux";
import { ollamaUpdateCheck } from "../../redux/slice/updateInfoSlice";
function UpdateChecker() {
  const dispatch = useDispatch();
  const busy = useSelector((s) => s.update.ollamaUpdateLoading);
  if (useSelector((state) => state.messages.researchMode === "local"))
    return null;
  return (
    <>
      <Button
        className="w-fit h-fit p-2"
        title="Check for updates"
        disabled={busy}
        onClick={() => dispatch(ollamaUpdateCheck())}
      >
        <RotateCwClock className=" size-5" />
      </Button>
    </>
  );
}

export default UpdateChecker;
