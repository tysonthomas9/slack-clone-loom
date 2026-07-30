import test from "node:test";
import assert from "node:assert/strict";

import { channels, messages, users } from "../src/data.js";

test("seed data contains channels, users, and messages", () => {
  assert.ok(Array.isArray(channels));
  assert.ok(Array.isArray(users));
  assert.ok(Array.isArray(messages));
  assert.equal(channels.length, 5);
  assert.equal(users.length, 6);
  assert.equal(messages.length, 30);
});

test("each channel includes a non-negative unread count", () => {
  for (const channel of channels) {
    assert.equal(typeof channel.unreadCount, "number");
    assert.ok(Number.isInteger(channel.unreadCount));
    assert.ok(channel.unreadCount >= 0);
  }
});

test("each message references an existing channel and user", () => {
  const channelIds = new Set(channels.map((channel) => channel.id));
  const userIds = new Set(users.map((user) => user.id));

  for (const message of messages) {
    assert.equal(typeof message.id, "string");
    assert.equal(typeof message.text, "string");
    assert.equal(typeof message.timestamp, "string");
    assert.ok(Array.isArray(message.replies));
    assert.ok(channelIds.has(message.channelId));
    assert.ok(userIds.has(message.userId));
  }
});

test("seed data includes two threaded conversations", () => {
  const threadedMessages = messages.filter((message) => message.replies.length > 0);
  const userIds = new Set(users.map((user) => user.id));

  assert.equal(threadedMessages.length, 2);
  for (const message of threadedMessages) {
    for (const reply of message.replies) {
      assert.equal(typeof reply.id, "string");
      assert.equal(typeof reply.text, "string");
      assert.equal(typeof reply.timestamp, "string");
      assert.ok(userIds.has(reply.userId));
    }
  }
});
