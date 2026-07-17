import { useState, useRef, useEffect } from "react";
import { BsSend, BsEmojiSmile } from "react-icons/bs";
import useSendMessage from "../../hooks/useSendMessage";
import { useSocketContext } from "../../context/SocketContext";
import { useAuthContext } from "../../context/AuthContext";
import useConversation from "../../zustand/useConversation";

const MessageInput = () => {
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const { loading, sendMessage } = useSendMessage();
  
  const { socket } = useSocketContext();
  const { authUser } = useAuthContext();
  const { selectedConversation } = useConversation();
  
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);
  const pickerRef = useRef(null);

  const emojis = [
    "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇",
    "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚",
    "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🤩",
    "🥳", "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "☹️", "😣",
    "😖", "😫", "😩", "🥺", "😢", "😭", "😤", "😠", "😡", "🤬",
    "🤯", "😳", "🥵", "🥶", "😱", "😨", "😰", "😥", "😓", "🤗",
    "🤔", "🫣", "🤭", "🤫", "🤥", "😶", "😐", "😑", "😬", "🫠",
    "🙄", "😯", "😦", "😧", "😮", "😲", "🥱", "😴", "🤤", "😪",
    "😵", "😵‍💫", "🤐", "🥴", "🤢", "🤮", "🤧", "😷", "🤒", "🤕",
    "😈", "👿", "👹", "👺", "💀", "☠️", "👻", "👽", "👾", "🤖",
    "😺", "😸", "😹", "😻", "😼", "😽", "🙀", "😿", "😾", "👋",
    "🤚", "🖐️", "✋", "🖖", "👌", "🤌", "🤏", "✌️", "🤞", "🤟",
    "🤘", "🤙", "👈", "👉", "👆", "🖕", "👇", "☝️", "👍", "👎",
    "✊", "👊", "🤛", "🤜", "👏", "🙌", "👐", "🤲", "🤝", "🙏",
    "✍️", "💅", "🤳", "💪", "🦾", "🦿", "🦵", "🦶", "👂", "🦻",
    "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔",
    "🔥", "✨", "🌟", "⭐", "🎈", "🎉", "🎊", "💡", "💯", "💬"
  ];

  // Close emoji picker on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Send typing event to backend
  const handleInputChange = (e) => {
    const val = e.target.value;
    setMessage(val);

    if (!socket || !selectedConversation) return;

    if (!isTypingRef.current && val.trim().length > 0) {
      isTypingRef.current = true;
      socket.emit("typing", { senderId: authUser._id, receiverId: selectedConversation._id });
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      if (isTypingRef.current) {
        isTypingRef.current = false;
        socket.emit("stopTyping", { senderId: authUser._id, receiverId: selectedConversation._id });
      }
    }, 2000);
  };

  const handleEmojiSelect = (emoji) => {
    setMessage((prev) => prev + emoji);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    // Immediately stop typing
    if (socket && selectedConversation && isTypingRef.current) {
      isTypingRef.current = false;
      clearTimeout(typingTimeoutRef.current);
      socket.emit("stopTyping", { senderId: authUser._id, receiverId: selectedConversation._id });
    }

    await sendMessage(message);
    setMessage("");
    setShowEmojiPicker(false);
  };

  return (
    <form className="px-4 py-3 border-t border-white/10 bg-black/10 relative" onSubmit={handleSubmit}>
      <div className="w-full flex items-center gap-2 relative">
        
        {/* Emoji Button */}
        <button
          type="button"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
          title="Add Emoji"
        >
          <BsEmojiSmile className="text-lg" />
        </button>

        {/* Emoji Picker Overlay */}
        {showEmojiPicker && (
          <div
            ref={pickerRef}
            className="absolute bottom-14 left-0 w-64 h-48 bg-slate-900/95 border border-white/10 rounded-xl shadow-2xl p-2 overflow-y-auto z-40 grid grid-cols-6 gap-1 select-none backdrop-blur-md"
          >
            {emojis.map((emoji, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleEmojiSelect(emoji)}
                className="text-lg hover:bg-white/10 p-1 rounded transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* Message Input Box */}
        <div className="flex-1 relative">
          <input
            type="text"
            className="w-full text-sm py-2 pl-4 pr-10 bg-black/25 border border-white/10 rounded-full text-white placeholder-slate-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
            placeholder="Send a message..."
            value={message}
            onChange={handleInputChange}
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute right-3.5 top-2.5 text-purple-400 hover:text-purple-300 disabled:opacity-50 transition-colors"
          >
            {loading ? <span className="loading loading-spinner loading-xs"></span> : <BsSend className="text-sm" />}
          </button>
        </div>
      </div>
    </form>
  );
};

export default MessageInput;
