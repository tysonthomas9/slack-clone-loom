function normalizedText(value) {
  return String(value ?? "").trim().toLocaleLowerCase();
}

/**
 * Returns only messages whose text includes the query, without mutating the
 * supplied list. An empty query intentionally preserves the original list.
 */
export function filterMessages(messages, query) {
  const normalizedQuery = normalizedText(query);

  if (!normalizedQuery) {
    return messages;
  }

  return messages.filter((message) => normalizedText(message.text).includes(normalizedQuery));
}

/**
 * Returns the character positions of a query matched in order within text.
 * Consecutive matches and word starts receive a small score bonus so channel
 * results feel natural while remaining deterministic.
 */
export function fuzzyMatch(query, text) {
  const normalizedQuery = normalizedText(query).replace(/^#/, "");
  const normalizedCandidate = normalizedText(text).replace(/^#/, "");

  if (!normalizedQuery) {
    return { score: 0, indices: [] };
  }

  const indices = [];
  let candidateIndex = 0;
  let score = 0;

  for (const character of normalizedQuery) {
    const matchIndex = normalizedCandidate.indexOf(character, candidateIndex);

    if (matchIndex === -1) {
      return null;
    }

    score += 1;
    if (matchIndex === 0 || /[\s_-]/.test(normalizedCandidate[matchIndex - 1])) {
      score += 2;
    }
    if (indices.at(-1) === matchIndex - 1) {
      score += 3;
    }

    indices.push(matchIndex);
    candidateIndex = matchIndex + 1;
  }

  return { score, indices };
}

/**
 * Produces channels that fuzzy-match a query, ordered by match quality while
 * retaining the source order for ties.
 */
export function fuzzyMatchChannels(channels, query) {
  return channels
    .map((channel, index) => {
      const match = fuzzyMatch(query, channel.name);

      return match ? { channel, ...match, index } : null;
    })
    .filter(Boolean)
    .sort((first, second) => second.score - first.score || first.index - second.index)
    .map(({ index, ...result }) => result);
}

/** Returns each non-overlapping substring range that should be highlighted. */
export function getTextMatchRanges(text, query) {
  const normalizedQuery = normalizedText(query);
  const candidate = String(text ?? "");
  const normalizedCandidate = candidate.toLocaleLowerCase();

  if (!normalizedQuery) {
    return [];
  }

  const ranges = [];
  let startIndex = 0;

  while (startIndex < normalizedCandidate.length) {
    const matchIndex = normalizedCandidate.indexOf(normalizedQuery, startIndex);

    if (matchIndex === -1) {
      break;
    }

    ranges.push([matchIndex, matchIndex + normalizedQuery.length]);
    startIndex = matchIndex + normalizedQuery.length;
  }

  return ranges;
}
