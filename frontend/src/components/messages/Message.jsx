import { useAuthContext } from "../../context/AuthContext";
import { extractTime } from "../../utils/extractTime";
import useConversation from "../../zustand/useConversation";
import { FaCheck, FaCheckDouble } from "react-icons/fa";
import Avatar from "../Avatar";

// Message component to display a single chat message
const Message = ({ message }) => {
  // Get authenticated user and selected conversation
  const { authUser } = useAuthContext();
  const { selectedConversation } = useConversation();
  // Determine if the message is sent by the current user
  const fromMe = message.senderId === authUser._id;
  // Format the message timestamp
  const formattedTime = extractTime(message.createdAt);
  // Set chat alignment and profile picture based on sender
  const chatClassName = fromMe ? "chat-end" : "chat-start";
  const senderName = fromMe ? authUser.fullName : selectedConversation?.fullName;
  const profilePic = fromMe
    ? authUser.profilePic
    : selectedConversation?.profilePic;

  // Premium styled background bubble colors
  const bubbleBgColor = fromMe
    ? "bg-purple-600 text-white rounded-tr-none"
    : "bg-black/25 border border-white/5 text-white rounded-tl-none";

  // Add shake animation if needed
  const shakeClass = message.shouldShake ? "shake" : "";

  // Render the message bubble with avatar and timestamp
  return (
    <div className={`chat ${chatClassName} my-1`}>
      <div className="chat-image avatar">
        <div className="w-8 h-8 rounded-full overflow-hidden">
          <Avatar
            src={profilePic}
            name={senderName}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
      <div
        className={`chat-bubble text-sm shadow-md ${bubbleBgColor} ${shakeClass} px-3.5 py-2`}
      >
        {message.message}
      </div>
      <div className="chat-footer opacity-75 text-[9px] flex gap-1 items-center mt-0.5 text-slate-400">
        {formattedTime}
        {fromMe && (
          message.isRead ? (
            <FaCheckDouble className="text-purple-400 text-[8px]" title="Read" />
          ) : (
            <FaCheck className="text-slate-400 text-[7px]" title="Sent" />
          )
        )}
      </div>
    </div>
  );
};

export default Message;
