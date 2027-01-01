import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { conversationService } from "../services/conversationService";
import { activity, start, append, finish } from "../redux/slice/messageSlice";
import { describeError } from "../Utils/APIClient";

/**
 * One generation at a time per browser tab. This hook stays mounted across
 * chat switches so cancellation follows the request, not the visible panel.
 * @param {string|null} activeId Selected conversation.
 * @param {Function} createNewChat Creates the first chat on demand.
 * @param {Function} reload Refreshes saved history after success or failure.
 * @returns {object} Send and stop actions with the selected chat's transient state.
 */
export default function useChatStream(activeId, createNewChat, reload,model) {
  const dispatch = useDispatch();
  const { researchMode, pending, error } = useSelector(
    (state) => state.messages,
  );
  const currentRequest = useRef(null);
  useEffect(() => () => currentRequest.current?.abort(), []);

  async function send(
    message,
    requestId = crypto.randomUUID(),
    regenerate = false,
    attachment,
  ) {
    // Ref guards the interval before React has rendered a disabled Send button.
    if (currentRequest.current) return;
    const controller = new AbortController();
    currentRequest.current = controller;
    const conversationId = activeId || (await createNewChat());
    if (!conversationId || controller.signal.aborted) {
      currentRequest.current = null;
      return;
    }
    const input = {model,
      conversationId,
      message,
      requestId,
      regenerate,
      researchMode,
    };
    dispatch(start(input));
    let failure;
    try {
      const receive = (chunk) => dispatch(append({ id: requestId, chunk }));
      await conversationService.generate(
        { ...input, attachment },
        receive,
        controller.signal,
        (label) => dispatch(activity({ id: requestId, label })),
      );
    } catch (error) {
      const reason = controller.signal.aborted
        ? "Generation stopped"
        : describeError(error);
      failure = { ...input, hasAttachment: Boolean(attachment), reason };
    } finally {
      currentRequest.current = null;
      dispatch(finish(failure));
      reload();
    }
    return true;
  }

  return {
    send,
    stop: () => currentRequest.current?.abort(),
    generating: Boolean(pending),
    streaming: pending?.conversationId === activeId ? pending : null,
    failed: error?.conversationId === activeId ? error : null,
  };
}
