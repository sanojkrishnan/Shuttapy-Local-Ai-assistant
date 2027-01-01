# Shuttapy browser client

See [development](../DEVELOPMENT.md), [architecture](../ARCHITECTURE.md), the [API](../API.md) and the [change log](../CHANGELOG.md).

Run the local backend first. Use Node 24 and npm. From Shuttapy run `npm ci` and `npm run dev`, then open http://localhost:5173. Keep the backend CORS_STR aligned with the actual page origin.

VITE_SERVER_URL defaults to http://localhost:3000. Use the server origin without /api. Both HTTP and Socket.IO use this setting. Copy [.env.example](.env.example) for a fresh checkout. VITE_SOCKET_URL is ignored. Restart Vite after changing .env. VITE values are public. Never put credentials there.

## Using conversations

- Send a first prompt or choose New chat. The first prompt supplies a title. History shows pinned chats first. Choose the search icon beside History to find titles or messages in the active or archived list. Escape clears the filter. On narrow screens open Chats.
- Hover or focus a conversation to reveal the pencil and more actions. Touchscreens show both icons. Press Enter to save an inline title or Escape to cancel. The ellipsis menu contains pin, unpin, archive, restore and delete. Expand Archived to browse archived conversations. Deletion asks for confirmation and removes all messages. Use Load older messages to prepend 30 earlier entries.
- Switch chats during generation without moving the streamed reply. Return to the originating chat to stop it. This client allows one active stream. Retry the latest failed or cancelled response, or regenerate the latest completed answer. Regeneration replaces the prior response.
- Expand Memory in the right sidebar to save, edit, disable or delete a note, or turn off cross-chat memory. On smaller screens use the activity button in the lower right. The count includes disabled notes. Example commands include “Remember that my project uses React Native.” and “What do you remember about me?” Deleting a note leaves chat transcripts intact. Avoid sending secrets.
- The model uses server history and selected personal notes. Mode selection is saved as metadata. The composer sends text. Files, media, browser actions and agents have no processing pipeline in this phase. Global GPU shows a simulation with illustrative prices. Local Resources reports readings from the backend.

## Client architecture

main.jsx mounts ThemeProvider, Redux and App. Shuttapy coordinates the sidebar, CenterMain and activity panel. useChatFinder coordinates selection, search and conversation edits. useConversationHistory loads pages and cancels obsolete reads. useChatStream manages cancellation and retries. useFileMethods handles drafts and local file previews. useMemories owns the right sidebar list and count. It reads pages of up to 100 entries until the API reports no more, then applies the returned changes locally. conversationService.js and memoryService.js wrap APIClient. Axios handles JSON. Fetch decodes streamed UTF-8 and forwards cancellation. Backend first-output and idle deadlines are 300 and 120 seconds. Browser deadlines allow an extra 10 and 5 seconds respectively.

Redux messages holds the pending turn and error keyed by conversation and request. Persisted messages are fetched from the API. The remaining slices manage readiness, notifications, updates, simulated GPU activity and system resources. localStorage stores shuttapy.chat and theme. sessionStorage stores introShown. A refresh restores the selected conversation and can interrupt an active request.

## Verification

Run `npm run lint`, `npm run build` and optionally `npm run preview` with the matching backend origin. To exercise the production client with a mock model, see the browser smoke check in the backend README. For a blank history check the server, selected archive filter and MongoDB. For connection errors check the browser origin and WebSocket handshake. For interrupted replies inspect the latest stored status and retry.

## Research controls

Choose Auto for routing, Local only to disable research, Web search for public factual questions or Deep research for multiple queries. The preference persists in this browser. Keep sensitive requests local. Automatic update checks are skipped in Local only. Use Stop to cancel the active chat. The activity panel shows the current server stage. Open Sources under a completed answer to compare the linked documents and evidence. Attach one small text or code excerpt per request. The model may quote it in the persisted answer. See [setup](../DEVELOPMENT.md) and [stream events](../API.md).
