import { channels, messages, users } from "./data.js";
import { createChannelState, visitChannel } from "./channel-state.js";
import { appendMessage } from "./message-composer.js";
import {
  buildMessageRows,
  formatMessageTime,
  getAvatarColor,
  getAvatarInitials,
} from "./message-formatting.js";

let channelState = createChannelState(channels, "general");

const channelList = document.querySelector("#channel-list");
const channelName = document.querySelector("#channel-name");
const channelDescription = document.querySelector("#channel-description");
const messageList = document.querySelector("#message-list");
const composer = document.querySelector(".composer");
const messageInput = document.querySelector("#message-input");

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
      button.addEventListener("click", () => {
        channelState = visitChannel(channelState, channel.id);
        renderChannels();
        renderMessages();
      });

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

function renderMessages() {
  const activeChannel = channels.find((channel) => channel.id === channelState.activeChannelId);
  const activeMessages = messages.filter((message) => message.channelId === channelState.activeChannelId);

  channelName.textContent = `# ${activeChannel.name}`;
  channelDescription.textContent = activeChannel.description;
  messageInput.placeholder = `Message #${activeChannel.name}`;
  messageList.replaceChildren(
    ...buildMessageRows(activeMessages).map((row) => {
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

      const { message, isGrouped } = row;
      const user = users.find((candidate) => candidate.id === message.userId);
      const article = document.createElement("article");
      const content = document.createElement("div");
      const time = document.createElement("time");
      const text = document.createElement("p");

      article.className = `message${isGrouped ? " is-grouped" : ""}`;
      time.dateTime = message.timestamp;
      time.textContent = formatMessageTime(message.timestamp);
      text.textContent = message.text;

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

      return article;
    }),
  );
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

renderChannels();
renderMessages();
