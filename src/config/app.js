export const API_CONFIG = {
  baseURL: import.meta.env.VITE_SERVER_URL || "http://localhost:3000",
  timeout: 5000,
  // Allow the server to report its own 300 s / 120 s timeout first.
  firstOutputMs: 310000,
  streamIdleMs: 125000,
};
export const CHAT_CONFIG = {
  activeIdKey: "shuttapy.chat",
  pageSize: 30,
  searchDelayMs: 200,
  statusPollMs: 2000,
  memoryLimit: 500,
  memoryCategories: [
    "preference",
    "personal",
    "project",
    "coding",
    "instruction",
  ],
};
