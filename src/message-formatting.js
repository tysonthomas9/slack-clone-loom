const AVATAR_COLORS = [
  "#1264a3",
  "#007a5a",
  "#5c3566",
  "#9f5f00",
  "#9e3b4f",
  "#1d6f62",
];

const FIVE_MINUTES_IN_MS = 5 * 60 * 1000;

function toDate(timestamp) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid message timestamp: ${timestamp}`);
  }

  return date;
}

function messageDayKey(timestamp) {
  return toDate(timestamp).toISOString().slice(0, 10);
}

export function formatMessageTime(timestamp) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(toDate(timestamp));
}

export function formatDayDivider(timestamp) {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    weekday: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(toDate(timestamp));
}

export function getAvatarInitials(name) {
  const nameParts = String(name ?? "").trim().split(/\s+/).filter(Boolean);

  if (nameParts.length === 0) {
    return "?";
  }

  if (nameParts.length === 1) {
    return nameParts[0].slice(0, 2).toUpperCase();
  }

  return `${nameParts[0][0]}${nameParts.at(-1)[0]}`.toUpperCase();
}

export function getAvatarColor(userId) {
  const hash = [...String(userId ?? "")].reduce(
    (value, character) => ((value * 31) + character.codePointAt(0)) >>> 0,
    0,
  );

  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function isGroupedWithPreviousMessage(previousMessage, message) {
  if (!previousMessage || previousMessage.userId !== message.userId) {
    return false;
  }

  if (messageDayKey(previousMessage.timestamp) !== messageDayKey(message.timestamp)) {
    return false;
  }

  const elapsed = toDate(message.timestamp).getTime() - toDate(previousMessage.timestamp).getTime();

  return elapsed >= 0 && elapsed <= FIVE_MINUTES_IN_MS;
}

export function buildMessageRows(messages) {
  return messages.flatMap((message, index) => {
    const previousMessage = messages[index - 1];
    const rows = [];

    if (previousMessage && messageDayKey(previousMessage.timestamp) !== messageDayKey(message.timestamp)) {
      rows.push({
        type: "day-divider",
        dayKey: messageDayKey(message.timestamp),
        label: formatDayDivider(message.timestamp),
      });
    }

    rows.push({
      type: "message",
      message,
      isGrouped: isGroupedWithPreviousMessage(previousMessage, message),
    });

    return rows;
  });
}
