// Import mongoose for schema definition
import mongoose from "mongoose";

// Define schema for a conversation between users
const conversationSchema = new mongoose.Schema(
  {
    // Array of user IDs participating in the conversation
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    // Array of message IDs belonging to the conversation
    messages: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Message",
        default: [],
      },
    ],
  },
  { timestamps: true } // Automatically add createdAt and updatedAt fields
);

// Create Conversation model from schema
const Conversation = mongoose.model("Conversation", conversationSchema);
export default Conversation;
