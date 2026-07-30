export const channels = [
  {
    id: "general",
    name: "general",
    description: "Company-wide announcements and discussion",
    unreadCount: 0,
  },
  {
    id: "project-aurora",
    name: "project-aurora",
    description: "Planning and updates for Project Aurora",
    unreadCount: 3,
  },
  {
    id: "random",
    name: "random",
    description: "A place for the fun stuff",
    unreadCount: 5,
  },
];

export const users = [
  { id: "maya", name: "Maya Chen", avatar: "MC" },
  { id: "diego", name: "Diego Rivera", avatar: "DR" },
  { id: "nora", name: "Nora Williams", avatar: "NW" },
  { id: "sam", name: "Sam Patel", avatar: "SP" },
  { id: "you", name: "you", avatar: "YO" },
];

export const messages = [
  {
    id: "message-0",
    channelId: "general",
    userId: "maya",
    text: "A reminder that the all-hands starts at 10:00 tomorrow.",
    timestamp: "2026-07-29T16:45:00Z",
  },
  {
    id: "message-1",
    channelId: "general",
    userId: "maya",
    text: "Good morning, everyone! The all-hands notes are ready.",
    timestamp: "2026-07-30T09:00:00Z",
  },
  {
    id: "message-2",
    channelId: "general",
    userId: "diego",
    text: "Thanks, Maya. I added the recording link to the agenda.",
    timestamp: "2026-07-30T09:08:00Z",
  },
  {
    id: "message-3",
    channelId: "general",
    userId: "nora",
    text: "Welcome to our two newest teammates!",
    timestamp: "2026-07-30T09:15:00Z",
  },
  {
    id: "message-4",
    channelId: "general",
    userId: "sam",
    text: "I will host a short onboarding Q&A tomorrow at 10:00.",
    timestamp: "2026-07-30T09:24:00Z",
  },
  {
    id: "message-4a",
    channelId: "general",
    userId: "sam",
    text: "I will share the Q&A notes afterward for anyone who cannot attend.",
    timestamp: "2026-07-30T09:28:00Z",
  },
  {
    id: "message-5",
    channelId: "project-aurora",
    userId: "diego",
    text: "The first Aurora prototype is ready for review.",
    timestamp: "2026-07-29T14:02:00Z",
  },
  {
    id: "message-5a",
    channelId: "project-aurora",
    userId: "diego",
    text: "I added the review checklist to the prototype brief.",
    timestamp: "2026-07-29T14:06:00Z",
  },
  {
    id: "message-6",
    channelId: "project-aurora",
    userId: "maya",
    text: "Great work. I will collect feedback in the design document.",
    timestamp: "2026-07-29T14:20:00Z",
  },
  {
    id: "message-7",
    channelId: "project-aurora",
    userId: "sam",
    text: "The API contract is still on track for Friday.",
    timestamp: "2026-07-29T14:42:00Z",
  },
  {
    id: "message-8",
    channelId: "random",
    userId: "nora",
    text: "What is everyone listening to while they work today?",
    timestamp: "2026-07-30T11:05:00Z",
  },
  {
    id: "message-9",
    channelId: "random",
    userId: "sam",
    text: "A very energetic playlist that keeps getting more dramatic.",
    timestamp: "2026-07-30T11:11:00Z",
  },
  {
    id: "message-10",
    channelId: "random",
    userId: "maya",
    text: "Sharing a few pictures from the team lunch in a moment!",
    timestamp: "2026-07-30T11:19:00Z",
  },
];
