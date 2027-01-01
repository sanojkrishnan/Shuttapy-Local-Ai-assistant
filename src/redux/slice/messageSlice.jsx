import { createSlice } from "@reduxjs/toolkit";
const messageSlice = createSlice({
  name: "messages",
  initialState: {
    researchMode: localStorage.getItem("shuttapy.researchMode") || "auto",
    pending: null,
    error: null,
  },
  reducers: {
    setMode(state, { payload }) {
      state.researchMode = payload;
    },
    activity(state, { payload }) {
      if (state.pending?.requestId === payload.id)
        state.pending.activity = payload.label;
    },
    start(state, { payload }) {
      state.pending = { ...payload, content: "" };
      state.error = null;
    },
    append(state, { payload }) {
      if (state.pending?.requestId === payload.id)
        state.pending.content += payload.chunk;
    },
    finish(state, { payload }) {
      state.pending = null;
      state.error = payload || null;
    },
  },
});
export const { activity, setMode, start, append, finish } =
  messageSlice.actions;
export default messageSlice.reducer;
