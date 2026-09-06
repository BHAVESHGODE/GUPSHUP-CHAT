// Import required modules
import bcrypt from "bcryptjs"; // For password hashing
import User from "../models/user.model.js"; // User model
import generateTokenAndSetCookie from "../utils/generateToken.js"; // JWT token utility

// User signup controller
export const signup = async (req, res) => {
  try {
    // Extract user details from request body
    const { fullName, username, password, confirmPassword, gender } = req.body;

    // Validate required fields
    if (!fullName || !username || !password || !confirmPassword || !gender) {
      return res.status(400).json({ error: "Please fill in all required fields" });
    }

    // Check if passwords match
    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords don't match" });
    }

    // Check if username already exists
    const user = await User.findOne({ username });
    if (user) {
      return res.status(400).json({ error: "Username already exists" });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate profile picture URL based on gender using local SVG URIs or Iranian Liara API
    const boyProfilePic = `https://avatar.iran.liara.run/public/boy?username=${username}`;
    const girlProfilePic = `https://avatar.iran.liara.run/public/girl?username=${username}`;

    // Create new user document
    const newUser = new User({
      fullName,
      username,
      password: hashedPassword,
      gender,
      profilePic: gender === "male" ? boyProfilePic : girlProfilePic,
    });

    if (newUser) {
      // Generate JWT token and set as cookie
      generateTokenAndSetCookie(newUser._id, res);
      await newUser.save();

      // Respond with user info (excluding password)
      return res.status(201).json({
        _id: newUser._id,
        fullName: newUser.fullName,
        username: newUser.username,
        profilePic: newUser.profilePic,
        bio: newUser.bio,
        status: newUser.status,
      });
    } else {
      return res.status(400).json({ error: "Invalid user data" });
    }
  } catch (error) {
    // Log error details for server diagnostics
    console.error("Error in signup controller:", error);
    return res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

// User login controller
export const login = async (req, res) => {
  try {
    // Extract credentials from request body
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Please provide username and password" });
    }

    // Find user by username
    const user = await User.findOne({ username });
    // Compare provided password with stored hash
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user?.password || ""
    );

    // If user not found or password incorrect
    if (!user || !isPasswordCorrect) {
      return res.status(400).json({ error: "Invalid username or password" });
    }

    // Generate JWT token and set as cookie
    generateTokenAndSetCookie(user._id, res);

    // Respond with user info (excluding password)
    return res.status(200).json({
      _id: user._id,
      fullName: user.fullName,
      username: user.username,
      profilePic: user.profilePic,
      bio: user.bio,
      status: user.status,
    });
  } catch (error) {
    // Handle errors
    console.error("Error in login controller:", error);
    return res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};

// User logout controller
export const logout = (req, res) => {
  try {
    // Clear the JWT cookie
    res.cookie("jwt", "", { maxAge: 0 });
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    // Handle errors
    console.error("Error in logout controller:", error);
    return res.status(500).json({ error: error.message || "Internal Server Error" });
  }
};