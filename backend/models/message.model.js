// Import mongoose for schema definition
import mongoose from "mongoose";

// Define schema for a message between users
const messageSchema = new mongoose.Schema(
  {
    // Sender's user ID
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Receiver's user ID
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Message content
    message: {
      type: String,
      required: true,
    },
    // Message read status
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true } // Automatically add createdAt and updatedAt fields
);

// Create Message model from schema
const Message = mongoose.model("Message", messageSchema);

export default Message;