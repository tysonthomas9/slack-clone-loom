export function createChannelState(channels, initialChannelId) {
  const unreadCounts = Object.fromEntries(
    channels.map((channel) => [channel.id, Math.max(0, channel.unreadCount ?? 0)]),
  );
  const activeChannelId = unreadCounts[initialChannelId] !== undefined
    ? initialChannelId
    : channels[0]?.id ?? null;

  return {
    activeChannelId,
    unreadCounts: activeChannelId
      ? clearUnreadCount(unreadCounts, activeChannelId)
      : unreadCounts,
  };
}

export function clearUnreadCount(unreadCounts, channelId) {
  if (unreadCounts[channelId] === undefined || unreadCounts[channelId] === 0) {
    return unreadCounts;
  }

  return { ...unreadCounts, [channelId]: 0 };
}

export function visitChannel(channelState, channelId) {
  if (channelState.unreadCounts[channelId] === undefined) {
    return channelState;
  }

  return {
    activeChannelId: channelId,
    unreadCounts: clearUnreadCount(channelState.unreadCounts, channelId),
  };
}
