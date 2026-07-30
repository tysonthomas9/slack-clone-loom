import { channels, messages, users } from "./data.js";

const activeChannelId = "general";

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

      button.type = "button";
      button.className = `channel-button${channel.id === activeChannelId ? " is-active" : ""}`;
      button.textContent = `# ${channel.name}`;
      button.setAttribute("aria-current", channel.id === activeChannelId ? "page" : "false");
      item.append(button);
      return item;
    }),
  );
}

function renderMessages() {
  const activeChannel = channels.find((channel) => channel.id === activeChannelId);
  const activeMessages = messages.filter((message) => message.channelId === activeChannelId);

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
