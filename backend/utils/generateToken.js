// Import JWT for token generation
import jwt from "jsonwebtoken";

// Generate JWT token and set it as an HTTP-only cookie in the response
const generateTokenAndSetCookie = (userId, res) => {
  // Use environment JWT_SECRET or fallback key to prevent crashes
  const secret = process.env.JWT_SECRET || "gupshup_jwt_fallback_secret_key_998877";

  // Create a JWT token with userId as payload, expires in 15 days
  const token = jwt.sign({ userId }, secret, {
    expiresIn: "15d",
  });

  const isProduction = process.env.NODE_ENV === "production";

  // Set the token as a cookie named 'jwt' with security options
  res.cookie("jwt", token, {
    maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days in milliseconds
    httpOnly: true, // Prevent client-side JS access
    sameSite: isProduction ? "none" : "lax", // Support cross-site cookies in production
    secure: isProduction, // Require HTTPS in production
  });
};

// Export the function for use in authentication controllers
export default generateTokenAndSetCookie;
