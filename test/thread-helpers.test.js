import test from "node:test";
import assert from "node:assert/strict";

import {
  appendThreadReply,
  findThreadParent,
  getReplyCount,
  hasReplies,
} from "../src/thread-helpers.js";

const messages = [
  {
    id: "message-0",
    text: "Parent message",
    replies: [
      {
        id: "reply-message-0-1",
        userId: "maya",
        text: "An existing reply",
        timestamp: "2026-07-30T09:03:00.000Z",
      },
    ],
  },
  { id: "message-1", text: "Another message", replies: [] },
];

test("thread helpers find parents and report reply counts", () => {
  assert.equal(findThreadParent(messages, "message-0"), messages[0]);
  assert.equal(findThreadParent(messages, "missing"), undefined);
  assert.equal(getReplyCount(messages[0]), 1);
  assert.equal(getReplyCount({}), 0);
  assert.equal(hasReplies(messages[0]), true);
  assert.equal(hasReplies(messages[1]), false);
});

test("appendThreadReply adds a reply without mutating existing data", () => {
  const result = appendThreadReply(messages, "message-0", {
    text: "A new reply",
    timestamp: "2026-07-30T09:05:00.000Z",
  });

  assert.notEqual(result, messages);
  assert.notEqual(result[0], messages[0]);
  assert.equal(messages[0].replies.length, 1);
  assert.deepEqual(result[0].replies.at(-1), {
    id: "reply-message-0-2",
    userId: "you",
    text: "A new reply",
    timestamp: "2026-07-30T09:05:00.000Z",
  });
  assert.equal(result[1], messages[1]);
});

test("appendThreadReply leaves data unchanged for invalid submissions or parents", () => {
  assert.equal(
    appendThreadReply(messages, "message-0", { text: "   ", timestamp: "2026-07-30T09:05:00.000Z" }),
    messages,
  );
  assert.equal(
    appendThreadReply(messages, "missing", { text: "A reply", timestamp: "2026-07-30T09:05:00.000Z" }),
    messages,
  );
});
