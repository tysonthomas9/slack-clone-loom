import test from "node:test";
import assert from "node:assert/strict";

import {
  buildMessageRows,
  formatDayDivider,
  formatMessageTime,
  getAvatarColor,
  getAvatarInitials,
  isGroupedWithPreviousMessage,
} from "../src/message-formatting.js";

test("formats message times as zero-padded 24-hour HH:MM values", () => {
  assert.equal(formatMessageTime("2026-07-30T09:05:00Z"), "09:05");
  assert.equal(formatMessageTime("2026-07-30T18:42:00Z"), "18:42");
});

test("creates avatar initials and a deterministic color for each user", () => {
  assert.equal(getAvatarInitials("Maya Chen"), "MC");
  assert.equal(getAvatarInitials("Madonna"), "MA");
  assert.equal(getAvatarInitials(""), "?");
  assert.equal(getAvatarColor("maya"), getAvatarColor("maya"));
  assert.match(getAvatarColor("maya"), /^#[0-9a-f]{6}$/i);
});

test("groups only consecutive same-author messages sent within five minutes on the same day", () => {
  const first = { userId: "maya", timestamp: "2026-07-30T09:00:00Z" };

  assert.equal(
    isGroupedWithPreviousMessage(first, { userId: "maya", timestamp: "2026-07-30T09:05:00Z" }),
    true,
  );
  assert.equal(
    isGroupedWithPreviousMessage(first, { userId: "maya", timestamp: "2026-07-30T09:05:01Z" }),
    false,
  );
  assert.equal(
    isGroupedWithPreviousMessage(first, { userId: "diego", timestamp: "2026-07-30T09:03:00Z" }),
    false,
  );
  assert.equal(
    isGroupedWithPreviousMessage(first, { userId: "maya", timestamp: "2026-07-31T09:03:00Z" }),
    false,
  );
});

test("buildMessageRows inserts day dividers and marks grouped messages", () => {
  const first = { id: "one", userId: "maya", timestamp: "2026-07-29T23:57:00Z" };
  const second = { id: "two", userId: "maya", timestamp: "2026-07-30T00:01:00Z" };
  const third = { id: "three", userId: "maya", timestamp: "2026-07-30T00:04:00Z" };

  assert.deepEqual(buildMessageRows([first, second, third]), [
    { type: "message", message: first, isGrouped: false },
    {
      type: "day-divider",
      dayKey: "2026-07-30",
      label: formatDayDivider(second.timestamp),
    },
    { type: "message", message: second, isGrouped: false },
    { type: "message", message: third, isGrouped: true },
  ]);
});
