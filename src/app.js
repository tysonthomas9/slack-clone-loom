import { channels, messages, users } from "./data.js";
import { createChannelState, visitChannel } from "./channel-state.js";

let channelState = createChannelState(channels, "general");

const channelList = document.querySelector("#channel-list");
const channelName = document.querySelector("#channel-name");
const channelDescription = document.querySelector("#channel-description");
const messageList = document.querySelector("#message-list");

function formatTime(timestamp) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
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
  messageList.replaceChildren(
    ...activeMessages.map((message) => {
      const user = users.find((candidate) => candidate.id === message.userId);
      const article = document.createElement("article");
      const avatar = document.createElement("div");
      const content = document.createElement("div");
      const meta = document.createElement("div");
      const author = document.createElement("strong");
      const time = document.createElement("time");
      const text = document.createElement("p");

      article.className = "message";
      avatar.className = "avatar";
      avatar.textContent = user.avatar;
      meta.className = "message-meta";
      author.textContent = user.name;
      time.dateTime = message.timestamp;
      time.textContent = formatTime(message.timestamp);
      text.textContent = message.text;

      meta.append(author, time);
      content.append(meta, text);
      article.append(avatar, content);
      return article;
    }),
  );
}

renderChannels();
renderMessages();
