import CitedAnswer from "./CitedAnswer";
import { LINE, PANEL } from "../../Utils/UIElements";
import ChatLoading from "./ChatLoading";
function Messages({ chat, history }) {
  const { streaming, failed, busy, send } = history;
  const messages = (chat?.messages || []).filter(
    (message) => message.requestId !== streaming?.requestId,
  );
  const last = messages.at(-1),
    user = messages.at(-2);
  if (streaming) messages.push({ role: "user", content: streaming.message });
  const retryable = chat?.canRetry;
  function renderAssistantBubble(content, loading = false) {
    return (
      <div className="flex items-start gap-2.5">
        <div
          className={`
            whitespace-pre-wrap
            break-words
            px-4 py-2.5
            text-[15.5px]
            leading-relaxed
            rounded-[4px_20px_20px_20px]
            max-w-[100%]
            ${PANEL}
            ${LINE}
          `}
        >
          {content ||
            (loading ? (
              streaming.activity ? (
                <span role="status">{streaming.activity}</span>
              ) : (
                <ChatLoading />
              )
            ) : null)}
        </div>
      </div>
    );
  }

  return (
    <>
      {messages.map((message) => {
        const isUser = message.role === "user";

        return (
          <div
            key={message._id || streaming.requestId}
            className={`flex items-start gap-2.5 ${
              isUser ? "justify-end" : ""
            }`}
          >
            <div
              className={`
                whitespace-pre-wrap
                break-words
                px-4 py-2.5
                text-[15.5px]
                leading-relaxed
                ${
                  isUser
                    ? "rounded-[20px_4px_20px_20px] bg-[#FFD43B] text-[#1D1A3B] max-w-[85%]"
                    : `rounded-[4px_20px_20px_20px] max-w-[100%] ${PANEL} ${LINE}`
                }
              `}
            >
              {isUser ? message.content : <CitedAnswer message={message} />}
              {message.status && message.status !== "completed" && (
                <small className="block italic">{message.status}</small>
              )}
            </div>
          </div>
        );
      })}

      {/* One temporary assistant bubble for the incoming stream. */}
      {streaming && renderAssistantBubble(streaming.content, true)}
      {failed && <p role="alert">{failed.reason}</p>}
      {!busy && retryable && (
        <button
          className="text-sm underline"
          onClick={() =>
            send(user.content, user.requestId, last.status === "completed")
          }
        >
          {last.status === "completed" ? "Regenerate" : "Retry response"}
        </button>
      )}
      {failed &&
        !failed.hasAttachment &&
        !busy &&
        failed.requestId !== last?.requestId && (
          <button
            onClick={() =>
              send(failed.message, failed.requestId, failed.regenerate)
            }
          >
            Retry send
          </button>
        )}
    </>
  );
}

export default Messages;
