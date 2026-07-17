import { create } from "zustand";
// ye gloabal state hai
const useConversation = create((set) => ({
  selectedConversation: null,
  setSelectedConversation: (selectedConversation) => set({ selectedConversation }),
  messages: [],
  setMessages: (messages) => set({ messages }),
  searchQuery: "",
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  messageSearchQuery: "",
  setMessageSearchQuery: (messageSearchQuery) => set({ messageSearchQuery }),
}));

export default useConversation;