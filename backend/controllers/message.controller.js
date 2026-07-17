// Import models for conversations and messages
import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import { getReceiverSocketId, io } from "../socket/socket.js"; // For real-time messaging

// Controller to send a message from sender to receiver
export const sendMessage = async (req, res) => {
  try {
    // Extract message content and receiver ID
    const { message } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id; // Authenticated sender's ID

    // Find existing conversation between sender and receiver
    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    });

    // If no conversation exists, create a new one
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
      });
    }

    // Create new message document
    const newMessage = new Message({
      senderId,
      receiverId,
      message,
    });
    // Add message to conversation
    if (newMessage) {
      conversation.messages.push(newMessage._id);
    }
    // Save both conversation and message
    await Promise.all([conversation.save(), newMessage.save()]);

    // Real-time: emit new message to receiver if online
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }
    // Respond with the new message
    res.status(201).json(newMessage);
  } catch (error) {
    // Handle errors
    console.log("Error in sendMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Controller to get all messages between authenticated user and another user
export const getMessages = async (req, res) => {
  try {
    // Extract chat partner's user ID
    const { id: userToChatId } = req.params;
    const senderId = req.user._id;

    // Find conversation and populate messages
    const conversation = await Conversation.findOne({
      participants: { $all: [senderId, userToChatId] },
    }).populate("messages"); // Populate with actual message documents

    // If no conversation, return empty array
    if (!conversation) return res.status(200).json([]);

    // Mark messages sent by the other user as read
    await Message.updateMany(
      { senderId: userToChatId, receiverId: senderId, isRead: false },
      { $set: { isRead: true } }
    );

    // Re-fetch or manually map the read status in the returned array to keep it clean
    const messages = conversation.messages.map(msg => {
      if (msg.senderId.toString() === userToChatId.toString() && !msg.isRead) {
        msg.isRead = true;
      }
      return msg;
    });

    // Respond with messages
    res.status(200).json(messages);
  } catch (error) {
    // Handle errors
    console.log("Error in getMessages controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};