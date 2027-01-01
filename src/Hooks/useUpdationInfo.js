import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ollamaUpdateCheck } from "../redux/slice/updateInfoSlice";

export default function useUpdationInfo() {
  const local = useSelector((state) => state.messages.researchMode === "local");
  const dispatch = useDispatch();

  useEffect(() => {
    if (!local) dispatch(ollamaUpdateCheck());
  }, [dispatch, local]);

  return;
}
