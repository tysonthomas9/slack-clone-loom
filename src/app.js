import { channels, messages, users } from "./data.js";
import { createChannelState, visitChannel } from "./channel-state.js";
import { appendMessage } from "./message-composer.js";
import {
  appendThreadReply,
  findThreadParent,
  getReplyCount,
  hasReplies,
} from "./thread-helpers.js";
import {
  buildMessageRows,
  formatMessageTime,
  getAvatarColor,
  getAvatarInitials,
} from "./message-formatting.js";
import {
  filterMessages,
  fuzzyMatchChannels,
  getTextMatchRanges,
} from "./search-command.js";

let channelState = createChannelState(channels, "general");
let activeThreadId = null;
let threadTrigger = null;
let commandPaletteTrigger = null;
let commandMatches = [];
let commandSelectedIndex = 0;

const appShell = document.querySelector(".app-shell");
const channelList = document.querySelector("#channel-list");
const sidebarToggle = document.querySelector("#sidebar-toggle");
const sidebarClose = document.querySelector("#sidebar-close");
const channelName = document.querySelector("#channel-name");
const channelDescription = document.querySelector("#channel-description");
const messageList = document.querySelector("#message-list");
const composer = document.querySelector(".composer");
const messageInput = document.querySelector("#message-input");
const messageSearch = document.querySelector("#message-search");
const threadPanel = document.querySelector("#thread-panel");
const closeThreadButton = document.querySelector("#close-thread");
const threadParent = document.querySelector("#thread-parent");
const threadReplies = document.querySelector("#thread-replies");
const threadComposer = document.querySelector(".thread-composer");
const threadReplyInput = document.querySelector("#thread-reply-input");
const commandPalette = document.querySelector("#command-palette");
const commandPaletteInput = document.querySelector("#command-palette-input");
const commandResults = document.querySelector("#command-results");

function activateChannel(channelId) {
  channelState = visitChannel(channelState, channelId);
  closeThread({ restoreFocus: false });
  closeSidebar();
  renderChannels();
  renderMessages();
}

function isMobileLayout() {
  return window.matchMedia("(max-width: 719px)").matches;
}

function setSidebarOpen(isOpen) {
  const shouldOpen = isOpen && isMobileLayout();

  appShell.classList.toggle("is-sidebar-open", shouldOpen);
  sidebarToggle.setAttribute("aria-expanded", String(shouldOpen));
  sidebarToggle.setAttribute("aria-label", shouldOpen ? "Close channel navigation" : "Open channel navigation");
}

function closeSidebar() {
  setSidebarOpen(false);
}

function renderChannels() {
  channelList.replaceChildren(
    ...channels.map((channel) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      const label = document.createElement("span");
      const unreadCount = channelState.unreadCounts[channel.id];

      button.type = "button";
      button.className = `channel-button${channel.id === channelState.activeChannelId ? " is-active" : ""}`;
      button.setAttribute("aria-current", channel.id === channelState.activeChannelId ? "page" : "false");
      button.addEventListener("click", () => activateChannel(channel.id));

      label.className = "channel-label";
      label.textContent = `# ${channel.name}`;
      button.append(label);

      if (unreadCount > 0) {
        const badge = document.createElement("span");

        badge.className = "unread-badge";
        badge.textContent = unreadCount;
        badge.setAttribute("aria-label", `${unreadCount} unread messages`);
        button.append(badge);
      }

      item.append(button);
      return item;
    }),
  );
}

function appendHighlightedText(element, value, query) {
  const text = String(value ?? "");
  const ranges = getTextMatchRanges(text, query);
  let currentIndex = 0;

  for (const [start, end] of ranges) {
    element.append(document.createTextNode(text.slice(currentIndex, start)));
    const match = document.createElement("mark");

    match.textContent = text.slice(start, end);
    element.append(match);
    currentIndex = end;
  }

  element.append(document.createTextNode(text.slice(currentIndex)));
}

function createMessageElement(message, {
  isGrouped = false,
  showThreadButton = false,
  searchQuery = "",
} = {}) {
  const user = users.find((candidate) => candidate.id === message.userId) ?? {
    id: "unknown",
    name: "Unknown user",
  };
  const article = document.createElement("article");
  const content = document.createElement("div");
  const time = document.createElement("time");
  const text = document.createElement("p");

  article.className = `message${isGrouped ? " is-grouped" : ""}`;
  time.dateTime = message.timestamp;
  time.textContent = formatMessageTime(message.timestamp);
  appendHighlightedText(text, message.text, searchQuery);

  if (isGrouped) {
    time.className = "message-group-time";
    time.setAttribute("aria-label", `Sent at ${time.textContent}`);
    content.append(text);
    article.append(time, content);
  } else {
    const avatar = document.createElement("div");
    const meta = document.createElement("div");
    const author = document.createElement("strong");

    avatar.className = "avatar";
    avatar.textContent = getAvatarInitials(user.name);
    avatar.style.setProperty("--avatar-color", getAvatarColor(user.id));
    avatar.setAttribute("role", "img");
    avatar.setAttribute("aria-label", `${user.name} avatar`);
    meta.className = "message-meta";
    author.textContent = user.name;
    content.append(meta, text);
    meta.append(author, time);
    article.append(avatar, content);
  }

  if (showThreadButton && hasReplies(message)) {
    const replyCount = getReplyCount(message);
    const threadButton = document.createElement("button");

    threadButton.type = "button";
    threadButton.className = "thread-reply-count";
    threadButton.textContent = `${replyCount} ${replyCount === 1 ? "reply" : "replies"}`;
    threadButton.setAttribute("aria-label", `Open thread with ${replyCount} ${replyCount === 1 ? "reply" : "replies"}`);
    threadButton.addEventListener("click", () => openThread(message.id, threadButton));
    content.append(threadButton);
  }

  return article;
}

function renderMessages() {
  const activeChannel = channels.find((channel) => channel.id === channelState.activeChannelId);
  const activeMessages = messages.filter((message) => message.channelId === channelState.activeChannelId);
  const searchQuery = messageSearch.value;
  const filteredMessages = filterMessages(activeMessages, searchQuery);

  channelName.textContent = `# ${activeChannel.name}`;
  channelDescription.textContent = activeChannel.description;
  messageInput.placeholder = `Message #${activeChannel.name}`;

  if (filteredMessages.length === 0) {
    const emptyState = document.createElement("div");
    const emptyTitle = document.createElement("h2");
    const emptyMessage = document.createElement("p");

    emptyState.className = searchQuery.trim()
      ? "message-empty-state message-search-empty"
      : "message-empty-state message-channel-empty";
    emptyTitle.textContent = searchQuery.trim() ? "No matching messages" : `Welcome to #${activeChannel.name}`;
    emptyMessage.textContent = searchQuery.trim()
      ? `No messages match “${searchQuery.trim()}”. Try a different search.`
      : "This channel does not have any messages yet. Start the conversation below.";
    emptyState.append(emptyTitle, emptyMessage);
    messageList.replaceChildren(emptyState);
    return;
  }

  messageList.replaceChildren(
    ...buildMessageRows(filteredMessages).map((row) => {
      if (row.type === "day-divider") {
        const divider = document.createElement("div");
        const label = document.createElement("span");

        divider.className = "day-divider";
        divider.setAttribute("role", "separator");
        divider.setAttribute("aria-label", row.label);
        label.textContent = row.label;
        divider.append(label);
        return divider;
      }

      return createMessageElement(row.message, {
        isGrouped: row.isGrouped,
        showThreadButton: true,
        searchQuery,
      });
    }),
  );
}

function renderThread() {
  const parentMessage = findThreadParent(messages, activeThreadId);

  if (!parentMessage) {
    closeThread();
    return;
  }

  threadParent.replaceChildren(createMessageElement(parentMessage));
  threadReplies.replaceChildren(
    ...parentMessage.replies.map((reply) => createMessageElement(reply)),
  );
  threadPanel.hidden = false;
  appShell.classList.add("is-thread-open");
}

function openThread(parentMessageId, trigger) {
  activeThreadId = parentMessageId;
  threadTrigger = trigger;
  renderThread();
}

function closeThread({ restoreFocus = true } = {}) {
  const trigger = threadTrigger;

  activeThreadId = null;
  threadTrigger = null;
  threadPanel.hidden = true;
  appShell.classList.remove("is-thread-open");
  if (restoreFocus) {
    trigger?.focus();
  }
}

function isCommandPaletteOpen() {
  return !commandPalette.hidden;
}

function renderCommandResults() {
  commandMatches = fuzzyMatchChannels(channels, commandPaletteInput.value);
  commandSelectedIndex = Math.min(commandSelectedIndex, Math.max(commandMatches.length - 1, 0));
  commandPaletteInput.setAttribute("aria-expanded", "true");

  if (commandMatches.length === 0) {
    const emptyResult = document.createElement("li");

    emptyResult.className = "command-empty";
    emptyResult.textContent = "No matching channels";
    commandResults.replaceChildren(emptyResult);
    commandPaletteInput.removeAttribute("aria-activedescendant");
    return;
  }

  commandResults.replaceChildren(
    ...commandMatches.map(({ channel }, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      const resultId = `command-result-${channel.id}`;

      item.setAttribute("role", "none");
      button.type = "button";
      button.id = resultId;
      button.className = `command-result${index === commandSelectedIndex ? " is-selected" : ""}`;
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", index === commandSelectedIndex ? "true" : "false");
      button.textContent = `# ${channel.name}`;
      button.addEventListener("click", () => selectCommandResult(index));
      item.append(button);
      return item;
    }),
  );
  commandPaletteInput.setAttribute(
    "aria-activedescendant",
    `command-result-${commandMatches[commandSelectedIndex].channel.id}`,
  );
}

function openCommandPalette() {
  if (isCommandPaletteOpen()) {
    commandPaletteInput.focus();
    return;
  }

  commandPaletteTrigger = document.activeElement;
  commandSelectedIndex = 0;
  commandPaletteInput.value = "";
  commandPalette.hidden = false;
  renderCommandResults();
  commandPaletteInput.focus();
}

function closeCommandPalette({ restoreFocus = true } = {}) {
  commandPalette.hidden = true;
  commandPaletteInput.setAttribute("aria-expanded", "false");
  commandPaletteInput.removeAttribute("aria-activedescendant");

  if (restoreFocus) {
    commandPaletteTrigger?.focus();
  }

  commandPaletteTrigger = null;
}

function selectCommandResult(index = commandSelectedIndex) {
  const selected = commandMatches[index];

  if (!selected) {
    return;
  }

  closeCommandPalette({ restoreFocus: false });
  activateChannel(selected.channel.id);
}

function sendMessage() {
  const updatedMessages = appendMessage(messages, {
    channelId: channelState.activeChannelId,
    text: messageInput.value,
    timestamp: new Date().toISOString(),
  });

  if (updatedMessages === messages) {
    return;
  }

  messages.push(updatedMessages.at(-1));
  messageInput.value = "";
  renderMessages();
  messageList.scrollTop = messageList.scrollHeight;
}

function sendThreadReply() {
  const updatedMessages = appendThreadReply(messages, activeThreadId, {
    text: threadReplyInput.value,
    timestamp: new Date().toISOString(),
  });

  if (updatedMessages === messages) {
    return;
  }

  messages.splice(0, messages.length, ...updatedMessages);
  threadReplyInput.value = "";
  renderMessages();
  renderThread();
  threadReplies.scrollTop = threadReplies.scrollHeight;
}

composer.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage();
});

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    sendMessage();
  }
});

messageSearch.addEventListener("input", renderMessages);

threadComposer.addEventListener("submit", (event) => {
  event.preventDefault();
  sendThreadReply();
});

threadReplyInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    sendThreadReply();
  }
});

closeThreadButton.addEventListener("click", closeThread);

sidebarToggle.addEventListener("click", () => {
  setSidebarOpen(!appShell.classList.contains("is-sidebar-open"));
});

sidebarClose.addEventListener("click", closeSidebar);

commandPaletteInput.addEventListener("input", () => {
  commandSelectedIndex = 0;
  renderCommandResults();
});

commandPaletteInput.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" && commandMatches.length > 0) {
    event.preventDefault();
    commandSelectedIndex = (commandSelectedIndex + 1) % commandMatches.length;
    renderCommandResults();
  } else if (event.key === "ArrowUp" && commandMatches.length > 0) {
    event.preventDefault();
    commandSelectedIndex = (commandSelectedIndex - 1 + commandMatches.length) % commandMatches.length;
    renderCommandResults();
  } else if (event.key === "Enter") {
    event.preventDefault();
    selectCommandResult();
  }
});

commandPalette.addEventListener("mousedown", (event) => {
  if (event.target === commandPalette) {
    closeCommandPalette();
  }
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openCommandPalette();
  } else if (event.key === "Escape" && isCommandPaletteOpen()) {
    closeCommandPalette();
  } else if (event.key === "Escape" && appShell.classList.contains("is-sidebar-open")) {
    closeSidebar();
  } else if (event.key === "Escape" && activeThreadId) {
    closeThread();
  }
});

window.addEventListener("resize", () => {
  if (!isMobileLayout()) {
    closeSidebar();
  }
});

renderChannels();
renderMessages();
