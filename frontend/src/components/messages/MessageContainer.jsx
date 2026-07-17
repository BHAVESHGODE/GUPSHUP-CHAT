import { useEffect, useState } from "react";
import useConversation from "../../zustand/useConversation";
import MessageInput from "./MessageInput";
import Messages from "./Messages";
import CallingModal from "./CallingModal";
import { TiMessages } from "react-icons/ti";
import { useAuthContext } from "../../context/AuthContext";
import { useSocketContext } from "../../context/SocketContext";
import { useCall } from "../../context/CallContext";
import { FaPhone, FaVideo, FaSearch, FaTimes } from "react-icons/fa";
import Avatar from "../Avatar";

const MessageContainer = () => {
  const { selectedConversation, setSelectedConversation, messageSearchQuery, setMessageSearchQuery } = useConversation();
  const { socket, onlineUsers } = useSocketContext();
  const { initiateCall } = useCall();
  
  const [isTyping, setIsTyping] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const isOnline = selectedConversation ? onlineUsers.includes(selectedConversation._id) : false;

  // Realtime typing listeners
  useEffect(() => {
    if (!socket || !selectedConversation) return;

    const handleTyping = ({ senderId }) => {
      if (senderId === selectedConversation._id) {
        setIsTyping(true);
      }
    };

    const handleStopTyping = ({ senderId }) => {
      if (senderId === selectedConversation._id) {
        setIsTyping(false);
      }
    };

    socket.on("typing", handleTyping);
    socket.on("stopTyping", handleStopTyping);

    // Reset states on conversation switch
    setIsTyping(false);
    setShowSearch(false);
    setMessageSearchQuery("");

    return () => {
      socket.off("typing", handleTyping);
      socket.off("stopTyping", handleStopTyping);
    };
  }, [socket, selectedConversation, setMessageSearchQuery]);

  // Clean up selection on unmount
  useEffect(() => {
    return () => setSelectedConversation(null);
  }, [setSelectedConversation]);

  const handleCloseSearch = () => {
    setShowSearch(false);
    setMessageSearchQuery("");
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-black/5 overflow-hidden">
      {!selectedConversation ? (
        <NoChatSelected />
      ) : (
        <>
          {/* Header */}
          <div className="bg-black/5 border-b border-[var(--panel-border)] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="relative flex-shrink-0">
                <Avatar
                  src={selectedConversation.profilePic}
                  name={selectedConversation.fullName}
                  className="w-10 h-10"
                />
                <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-black ${isOnline ? "bg-green-500" : "bg-slate-500"}`} />
              </div>
              <div className="flex flex-col truncate">
                <span className="font-semibold text-sm text-[var(--text-main)] truncate">{selectedConversation.fullName}</span>
                {isTyping ? (
                  <span className="text-[10px] text-[var(--accent)] font-semibold animate-pulse">typing...</span>
                ) : (
                  <span className="text-[10px] text-[var(--text-muted)] truncate">
                    {isOnline ? "Online" : "Offline"} • {selectedConversation.bio || "Hey there!"}
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 text-[var(--text-muted)]">
              <button
                onClick={() => setShowSearch(!showSearch)}
                className={`p-2 rounded-full hover:bg-black/5 transition-colors ${showSearch ? "text-[var(--accent)]" : ""}`}
                title="Search Messages"
              >
                <FaSearch className="text-sm" />
              </button>
              <button
                onClick={() => initiateCall(selectedConversation, "audio")}
                className="p-2 rounded-full hover:bg-black/5 text-green-600 transition-colors"
                title="Voice Call"
              >
                <FaPhone className="text-sm" />
              </button>
              <button
                onClick={() => initiateCall(selectedConversation, "video")}
                className="p-2 rounded-full hover:bg-black/5 text-[var(--accent)] transition-colors"
                title="Video Call"
              >
                <FaVideo className="text-sm" />
              </button>
            </div>
          </div>

          {/* Collapsible Local Message Search Input */}
          {showSearch && (
            <div className="bg-black/5 border-b border-[var(--panel-border)] px-4 py-2 flex items-center justify-between animate-slide-down">
              <input
                type="text"
                placeholder="Search words in this chat..."
                className="flex-1 bg-transparent text-xs text-[var(--text-main)] placeholder-slate-400 focus:outline-none"
                value={messageSearchQuery}
                onChange={(e) => setMessageSearchQuery(e.target.value)}
                autoFocus
              />
              <button onClick={handleCloseSearch} className="text-[var(--text-muted)] hover:text-[var(--text-main)]">
                <FaTimes className="text-xs" />
              </button>
            </div>
          )}

          {/* Messages list and input box */}
          <Messages isPartnerTyping={isTyping} />
          <MessageInput />
        </>
      )}
    </div>
  );
};

export default MessageContainer;

const NoChatSelected = () => {
  const { authUser } = useAuthContext();
  return (
    <div className="flex items-center justify-center w-full h-full p-6">
      <div className="text-center flex flex-col items-center gap-4 max-w-md">
        <div className="w-16 h-16 rounded-full bg-[var(--accent)]/10 flex items-center justify-center border border-[var(--panel-border)] shadow-inner">
          <TiMessages className="text-4xl text-[var(--accent)]" />
        </div>
        <div className="space-y-1">
          <p className="serif-heading text-3xl font-normal text-[var(--text-main)]">Welcome, {authUser.fullName} 👋</p>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Select a contact from the sidebar list to view histories and start communicating securely.
          </p>
        </div>
      </div>
    </div>
  );
};