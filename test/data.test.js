import test from "node:test";
import assert from "node:assert/strict";

import { channels, messages, users } from "../src/data.js";

test("seed data contains channels, users, and messages", () => {
  assert.ok(Array.isArray(channels));
  assert.ok(Array.isArray(users));
  assert.ok(Array.isArray(messages));
  assert.ok(channels.length > 0);
  assert.ok(users.length > 0);
  assert.ok(messages.length > 0);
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
    assert.ok(channelIds.has(message.channelId));
    assert.ok(userIds.has(message.userId));
  }
});
