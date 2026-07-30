import test from "node:test";
import assert from "node:assert/strict";

import {
  filterMessages,
  fuzzyMatch,
  fuzzyMatchChannels,
  getTextMatchRanges,
} from "../src/search-command.js";

const messages = [
  { id: "one", text: "The Aurora prototype is ready." },
  { id: "two", text: "Please review the checklist." },
  { id: "three", text: "aurora feedback is welcome" },
];

const channels = [
  { id: "general", name: "general" },
  { id: "project-aurora", name: "project-aurora" },
  { id: "random", name: "random" },
];

test("filterMessages matches message text case-insensitively without mutation", () => {
  const result = filterMessages(messages, "AURORA");

  assert.deepEqual(result, [messages[0], messages[2]]);
  assert.equal(messages.length, 3);
  assert.equal(filterMessages(messages, "   "), messages);
});

test("getTextMatchRanges identifies every case-insensitive match", () => {
  assert.deepEqual(getTextMatchRanges("Aurora and aurora", "aUrOrA"), [[0, 6], [11, 17]]);
  assert.deepEqual(getTextMatchRanges("Aurora", "missing"), []);
});

test("fuzzyMatch requires query characters in order and scores adjacent characters", () => {
  assert.deepEqual(fuzzyMatch("pra", "project-aurora"), {
    score: 10,
    indices: [0, 1, 8],
  });
  assert.equal(fuzzyMatch("rap", "project-aurora"), null);
});

test("fuzzyMatchChannels ranks matching channels and accepts a leading hash", () => {
  const results = fuzzyMatchChannels(channels, "#pro");

  assert.deepEqual(results.map(({ channel }) => channel.id), ["project-aurora"]);
  assert.deepEqual(results[0].indices, [0, 1, 2]);
  assert.equal(fuzzyMatchChannels(channels, "zzz").length, 0);
});
