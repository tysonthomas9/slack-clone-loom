import test from "node:test";
import assert from "node:assert/strict";

import { appendMessage } from "../src/message-composer.js";

const existingMessages = [
  {
    id: "message-0",
    channelId: "general",
    userId: "maya",
    text: "Hello everyone",
    timestamp: "2026-07-30T09:00:00.000Z",
  },
];

test("appendMessage adds a current-user message without mutating the existing list", () => {
  const result = appendMessage(existingMessages, {
    channelId: "random",
    text: "A new message",
    timestamp: "2026-07-30T12:34:56.000Z",
  });

  assert.equal(existingMessages.length, 1);
  assert.deepEqual(result, [
    ...existingMessages,
    {
      id: "message-1",
      channelId: "random",
      userId: "you",
      text: "A new message",
      timestamp: "2026-07-30T12:34:56.000Z",
      replies: [],
    },
  ]);
});

test("appendMessage ignores empty and whitespace-only messages", () => {
  assert.equal(
    appendMessage(existingMessages, {
      channelId: "general",
      text: "   \n\t ",
      timestamp: "2026-07-30T12:34:56.000Z",
    }),
    existingMessages,
  );
});
