// Import React context and hooks
import { createContext, useState, useEffect, useContext } from "react";
import { useAuthContext } from "./AuthContext"; // Custom auth context hook
import io from "socket.io-client"; // Socket.IO client for real-time communication

// Create socket context
const SocketContext = createContext();

// Custom hook to access SocketContext
export const useSocketContext = () => {
  return useContext(SocketContext);
};

// Provider component to manage socket connection and online users
export const SocketContextProvider = ({ children }) => {
  // State for socket instance
  const [socket, setSocket] = useState(null);
  // State for list of online users
  const [onlineUsers, setOnlineUsers] = useState([]);
  // Get authenticated user from auth context
  const { authUser } = useAuthContext();

  // Effect to connect/disconnect socket based on authentication
  useEffect(() => {
    if (authUser) {
      const socketURL = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
        ? "http://localhost:5000"
        : window.location.origin;
      // Connect to backend socket server with userId as query
      const socket = io(socketURL, {
        query: {
          userId: authUser._id,
        },
      });

      setSocket(socket);

      // Listen for online users list from server
      socket.on("getOnlineUsers", (users) => {
        setOnlineUsers(users);
      });

      // Cleanup: close socket on unmount or logout
      return () => socket.close();
    } else {
      // If not authenticated, close socket if open
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [authUser]);

  // Provide socket and onlineUsers to all child components
  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};
