// Import User model
import User from "../models/user.model.js";

// Controller to get all users except the logged-in user (for sidebar display)
export const getUsersForSidebar = async (req, res) => {
  try {
    // Get the ID of the currently logged-in user
    const loggedInUserId = req.user._id;
    // Find all users except the logged-in user, exclude password field
    const filteredUsers = await User.find({
      _id: { $ne: loggedInUserId },
    }).select("-password");
    // Respond with the filtered user list
    res.status(200).json(filteredUsers);
  } catch (error) {
    // Handle errors
    console.error("Error in getUsersForSidebar: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Controller to update the authenticated user's profile info
export const updateUserProfile = async (req, res) => {
  try {
    const { fullName, bio, status, profilePic } = req.body;
    const userId = req.user._id;

    // Validate inputs
    const updates = {};
    if (fullName) {
      if (fullName.trim().length < 2) {
        return res.status(400).json({ error: "Name must be at least 2 characters long" });
      }
      updates.fullName = fullName.trim();
    }
    if (bio !== undefined) updates.bio = bio.trim();
    if (status) {
      if (!["Active", "Away", "Do Not Disturb"].includes(status)) {
        return res.status(400).json({ error: "Invalid status value" });
      }
      updates.status = status;
    }
    if (profilePic) updates.profilePic = profilePic;

    // Update in database
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true }
    ).select("-password");

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Error in updateUserProfile: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
