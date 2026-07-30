/** Returns a message by id without modifying the message list. */
export function findThreadParent(messages, parentMessageId) {
  return messages.find((message) => message.id === parentMessageId);
}

/** Returns the number of replies attached to a message. */
export function getReplyCount(message) {
  return Array.isArray(message?.replies) ? message.replies.length : 0;
}

/** Returns whether a message has one or more replies. */
export function hasReplies(message) {
  return getReplyCount(message) > 0;
}

/**
 * Adds a current-user reply to a thread without mutating the message list,
 * parent message, or its existing replies.
 */
export function appendThreadReply(messages, parentMessageId, { text, timestamp, userId = "you" }) {
  const parentMessage = findThreadParent(messages, parentMessageId);

  if (!parentMessage || typeof text !== "string" || text.trim() === "") {
    return messages;
  }

  const replies = Array.isArray(parentMessage.replies) ? parentMessage.replies : [];
  const reply = {
    id: `reply-${parentMessageId}-${replies.length + 1}`,
    userId,
    text,
    timestamp,
  };

  return messages.map((message) => (
    message.id === parentMessageId
      ? { ...message, replies: [...replies, reply] }
      : message
  ));
}
