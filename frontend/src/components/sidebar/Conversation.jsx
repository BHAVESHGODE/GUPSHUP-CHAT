import { useSocketContext } from "../../context/SocketContext";
import useConversation from "../../zustand/useConversation";
import { FaCircle } from "react-icons/fa";
import Avatar from "../Avatar";

const Conversation = ({ conversation, lastIdx }) => {
  const { selectedConversation, setSelectedConversation } = useConversation();

  const isSelected = selectedConversation?._id === conversation._id;
  const { onlineUsers } = useSocketContext();
  const isOnline = onlineUsers.includes(conversation._id);

  // Status mapping
  const getStatusColorClass = () => {
    if (!isOnline) return "bg-slate-500 shadow-none";
    switch (conversation.status) {
      case "Active": return "status-active";
      case "Away": return "status-away";
      case "Do Not Disturb": return "status-dnd";
      default: return "status-active";
    }
  };

  return (
    <>
      <div
        tabIndex={0}
        className={`flex gap-3 items-center hover:bg-white/10 rounded-lg p-2.5 cursor-pointer focus:outline-none transition-all duration-200 border-l-4 hover:scale-[1.01]
          ${isSelected ? "bg-purple-500/20 border-purple-500" : "border-transparent"}
        `}
        onClick={() => setSelectedConversation(conversation)}
      >
        {/* Avatar with Status Badge */}
        <div className="relative flex-shrink-0">
          <Avatar
            src={conversation.profilePic}
            name={conversation.fullName}
            className="w-11 h-11"
          />
          <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-black ${getStatusColorClass()}`} />
        </div>

        {/* User Details */}
        <div className="flex flex-col flex-1 min-w-0">
          <div className="flex justify-between items-baseline">
            <p className="font-semibold text-sm text-[var(--text-main)] truncate">{conversation.fullName}</p>
            {isOnline && (
              <span className="text-[10px] text-[var(--accent)] font-semibold px-1.5 py-0.5 rounded bg-[var(--accent)]/10">
                online
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
            {conversation.bio || "Hey there! I am using ChitChat."}
          </p>
        </div>
      </div>

      {!lastIdx && <div className="border-b border-white/5 my-1.5 mx-2" />}
    </>
  );
};

export default Conversation;
