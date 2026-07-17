import useGetConversations from "../../hooks/useGetConversations";
import useConversation from "../../zustand/useConversation";
import Conversation from "./Conversation";

const Conversations = () => {
  const { loading, conversations } = useGetConversations();
  const { searchQuery } = useConversation();

  const filteredConversations = conversations.filter((c) =>
    c.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="py-2 flex flex-col overflow-y-auto flex-1 gap-1">
      {filteredConversations.map((conversation, idx) => (
        <Conversation
          key={conversation._id}
          conversation={conversation}
          lastIdx={idx === filteredConversations.length - 1}
        />
      ))}

      {loading ? <span className="loading loading-spinner mx-auto text-purple-400 mt-4"></span> : null}
      {!loading && filteredConversations.length === 0 && (
        <div className="text-center text-xs text-slate-400 mt-8">No users found</div>
      )}
    </div>
  );
};
export default Conversations;

// STARTER CODE SNIPPET
// import Conversation from "./Conversation";

// const Conversations = () => {
// 	return (
// 		<div className='py-2 flex flex-col overflow-auto'>
// 			<Conversation />
// 			<Conversation />
// 			<Conversation />
// 			<Conversation />
// 			<Conversation />
// 			<Conversation />
// 		</div>
// 	);
// };
// export default Conversations;