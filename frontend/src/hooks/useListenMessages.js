import { useEffect } from "react";
import { useSocketContext } from "../context/SocketContext";
import { useAuthContext } from "../context/AuthContext";
import useConversation from "../zustand/useConversation";
import notificationSound from "../assets/sounds/notification.mp3";

const useListenMessages = () => {
  const { socket } = useSocketContext();
  const { authUser } = useAuthContext();
  const { messages, setMessages, selectedConversation } = useConversation();

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      newMessage.shouldShake = true;
      const sound = new Audio(notificationSound);
      sound.play().catch(() => {}); // Play sound without crashing if user hasn't interacted

      // If we are actively viewing the chat with the sender, mark it read immediately
      if (selectedConversation?._id === newMessage.senderId) {
        socket.emit("markAsRead", { senderId: authUser._id, receiverId: selectedConversation._id });
        newMessage.isRead = true;
      }

      setMessages([...messages, newMessage]);
    };

    const handleMessagesRead = ({ readerId }) => {
      // If the reader matches our currently selected conversation, mark our sent messages as read
      if (selectedConversation?._id === readerId) {
        const updated = messages.map((m) => {
          if (m.receiverId === readerId) {
            return { ...m, isRead: true };
          }
          return m;
        });
        setMessages(updated);
      }
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("messagesRead", handleMessagesRead);

    // If we open a chat with unread messages, mark them all as read immediately
    if (selectedConversation) {
      socket.emit("markAsRead", { senderId: authUser._id, receiverId: selectedConversation._id });
    }

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("messagesRead", handleMessagesRead);
    };
  }, [socket, setMessages, messages, selectedConversation, authUser]);
};
export default useListenMessages;
