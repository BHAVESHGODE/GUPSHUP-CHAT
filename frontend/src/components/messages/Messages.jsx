import { useEffect, useRef } from "react";
import useGetMessages from "../../hooks/useGetMessages";
import MessageSkeleton from "../skeletons/MessageSkeleton";
import Message from "./Message";
import useListenMessages from "../../hooks/useListenMessages";
import useConversation from "../../zustand/useConversation";
import Avatar from "../Avatar";

const Messages = ({ isPartnerTyping }) => {
  const { messages, messageSearchQuery, selectedConversation } = useConversation();
  const { loading } = useGetMessages(); // Fetches messages on selectedConversation change and returns loading state
  useListenMessages(); // Listens for real-time messages

  const lastMessageRef = useRef();

  // Scroll to bottom when messages or typing changes
  useEffect(() => {
    setTimeout(() => {
      lastMessageRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  }, [messages, isPartnerTyping]);

  const filteredMessages = (messages || []).filter((msg) =>
    msg.message.toLowerCase().includes((messageSearchQuery || "").toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto relative py-4 px-4 min-h-0">
      {/* Pinterest-style dotted grid wallpaper */}
      <div className="chat-wallpaper" />

      {/* Messages Feed Content */}
      <div className="relative z-10 space-y-2">
        {loading && [...Array(3)].map((_, idx) => <MessageSkeleton key={idx} />)}

        {!loading && filteredMessages.length > 0 &&
          filteredMessages.map((message, idx) => {
            const isLast = idx === filteredMessages.length - 1;
            return (
              <div key={message._id} ref={isLast ? lastMessageRef : null}>
                <Message message={message} />
              </div>
            );
          })}

        {/* Typing Bubble */}
        {!loading && isPartnerTyping && (
          <div className="chat chat-start my-2" ref={lastMessageRef}>
            <div className="chat-image avatar">
              <Avatar
                src={selectedConversation?.profilePic}
                name={selectedConversation?.fullName}
                className="w-8 h-8"
              />
            </div>
            <div className="chat-bubble bg-black/20 border border-white/5 px-4 py-2.5 text-white flex items-center gap-1.5 rounded-2xl">
              <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></span>
            </div>
          </div>
        )}

        {!loading && filteredMessages.length === 0 && (
          <p className="text-center text-xs text-slate-400 py-8">
            {messageSearchQuery ? "No matching messages found" : "Send a message to start the conversation"}
          </p>
        )}
      </div>
    </div>
  );
};
export default Messages;

// STARTER CODE SNIPPET
// import Message from "./Message";

// const Messages = () => {
// 	return (
// 		<div className='px-4 flex-1 overflow-auto'>
// 			<Message />
// 			<Message />
// 			<Message />
// 			<Message />
// 			<Message />
// 			<Message />
// 			<Message />
// 			<Message />
// 			<Message />
// 			<Message />
// 			<Message />
// 			<Message />
// 		</div>
// 	);
// };
// export default Messages;
