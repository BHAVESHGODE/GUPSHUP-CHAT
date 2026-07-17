// Import mongoose for schema definition
import mongoose from "mongoose";

// Define schema for a user
const userSchema = new mongoose.Schema(
  {
    // User's full name
    fullName: {
      type: String,
      required: true,
    },
    // Unique username for login
    username: {
      type: String,
      required: true,
      unique: true,
    },
    // Hashed password
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    // Gender (male or female)
    gender: {
      type: String,
      required: true,
      enum: ["male", "female"],
    },
    // URL to profile picture
    profilePic: {
      type: String,
      default: "",
    },
    // User's biography
    bio: {
      type: String,
      default: "Hey there! I am using ChitChat.",
    },
    // User's active status
    status: {
      type: String,
      default: "Active",
      enum: ["Active", "Away", "Do Not Disturb"],
    },
  },
  { timestamps: true } // Automatically add createdAt and updatedAt fields
);

// Create User model from schema
const User = mongoose.model("User", userSchema);

export default User;
