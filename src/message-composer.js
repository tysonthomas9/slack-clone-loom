/**
 * Returns a new message list containing a message from the current user.
 * Whitespace-only submissions leave the original list unchanged.
 */
export function appendMessage(messages, { channelId, text, timestamp, userId = "you" }) {
  if (typeof text !== "string" || text.trim() === "") {
    return messages;
  }

  return [
    ...messages,
    {
      id: `message-${messages.length}`,
      channelId,
      userId,
      text,
      timestamp,
      replies: [],
    },
  ];
}
