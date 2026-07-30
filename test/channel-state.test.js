import test from "node:test";
import assert from "node:assert/strict";

import { clearUnreadCount, createChannelState, visitChannel } from "../src/channel-state.js";

const channels = [
  { id: "general", unreadCount: 0 },
  { id: "project-aurora", unreadCount: 3 },
  { id: "random", unreadCount: 5 },
];

test("createChannelState uses the requested channel and copies unread counts", () => {
  const state = createChannelState(channels, "general");

  assert.deepEqual(state, {
    activeChannelId: "general",
    unreadCounts: {
      general: 0,
      "project-aurora": 3,
      random: 5,
    },
  });
});

test("visitChannel activates a known channel and clears only its unread count", () => {
  const currentState = createChannelState(channels, "general");

  const nextState = visitChannel(currentState, "project-aurora");

  assert.deepEqual(nextState, {
    activeChannelId: "project-aurora",
    unreadCounts: {
      general: 0,
      "project-aurora": 0,
      random: 5,
    },
  });
  assert.equal(currentState.activeChannelId, "general");
  assert.equal(currentState.unreadCounts["project-aurora"], 3);
});

test("visitChannel preserves state for an unknown channel", () => {
  const state = createChannelState(channels, "general");

  assert.equal(visitChannel(state, "does-not-exist"), state);
});

test("clearUnreadCount leaves unknown and already-read channels unchanged", () => {
  const unreadCounts = { general: 0, random: 5 };

  assert.equal(clearUnreadCount(unreadCounts, "general"), unreadCounts);
  assert.equal(clearUnreadCount(unreadCounts, "missing"), unreadCounts);
});
