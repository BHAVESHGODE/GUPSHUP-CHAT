import { createContext, useContext, useState, useEffect, useRef } from "react";
import { useSocketContext } from "./SocketContext";
import { useAuthContext } from "./AuthContext";
import toast from "react-hot-toast";

const CallContext = createContext();

export const useCall = () => useContext(CallContext);

export const CallProvider = ({ children }) => {
  const { socket } = useSocketContext();
  const { authUser } = useAuthContext();

  const [callStatus, setCallStatus] = useState("idle"); // idle, calling, receiving, connected
  const [callerInfo, setCallerInfo] = useState(null);
  const [receiverInfo, setReceiverInfo] = useState(null);
  const [callType, setCallType] = useState("audio"); // audio, video

  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const peerConnection = useRef(null);
  const localStreamRef = useRef(null);
  const pendingCandidates = useRef([]);
  const pendingSignal = useRef(null);

  const iceServers = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ]
  };

  useEffect(() => {
    if (!socket) return;

    // Listen for incoming call
    socket.on("callUser", ({ signal, from }) => {
      console.log(`[WebRTC] Received callUser event from ${from.username}. Signal type: ${signal.type}`);
      if (callStatus !== "idle") {
        console.log(`[WebRTC] Busy, auto-declining call from ${from.username}`);
        socket.emit("declineCall", { to: from._id });
        return;
      }
      setCallStatus("receiving");
      setCallerInfo(from);
      setCallType(signal.type);
      pendingSignal.current = signal.sdp;
    });

    // Listen for accepted call
    socket.on("callAccepted", async ({ signal }) => {
      console.log("[WebRTC] Received callAccepted event, setting remote session description");
      try {
        setCallStatus("connected");
        if (peerConnection.current) {
          await peerConnection.current.setRemoteDescription(new RTCSessionDescription(signal));
          console.log("[WebRTC] Remote session description set successfully");
          // Apply any buffered ICE candidates
          while (pendingCandidates.current.length > 0) {
            const cand = pendingCandidates.current.shift();
            await peerConnection.current.addIceCandidate(new RTCIceCandidate(cand));
          }
        }
      } catch (err) {
        console.error("[WebRTC] Error setting remote description on callAccepted:", err);
      }
    });

    // Listen for ICE candidates
    socket.on("iceCandidate", async ({ candidate }) => {
      try {
        if (peerConnection.current && peerConnection.current.remoteDescription) {
          await peerConnection.current.addIceCandidate(new RTCIceCandidate(candidate));
        } else {
          pendingCandidates.current.push(candidate);
        }
      } catch (err) {
        console.error("Error adding ice candidate:", err);
      }
    });

    // Listen for call ended
    socket.on("callEnded", () => {
      console.log("[WebRTC] Call ended by partner");
      cleanupCallState();
      toast.success("Call ended by partner");
    });

    socket.on("callDeclined", () => {
      console.log("[WebRTC] Call declined by partner");
      cleanupCallState();
      toast.error("User is busy or declined the call");
    });

    return () => {
      socket.off("callUser");
      socket.off("callAccepted");
      socket.off("iceCandidate");
      socket.off("callEnded");
      socket.off("callDeclined");
    };
  }, [socket, callStatus]);

  const initiateCall = async (targetUser, type = "audio") => {
    try {
      console.log(`[WebRTC] Initiating call to ${targetUser.fullName} (${targetUser._id}) of type ${type}`);
      setCallStatus("calling");
      setReceiverInfo(targetUser);
      setCallType(type);

      const constraints = {
        audio: true,
        video: type === "video",
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setLocalStream(stream);
      localStreamRef.current = stream;

      const pc = new RTCPeerConnection(iceServers);
      peerConnection.current = pc;

      // Add local stream tracks to WebRTC
      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream);
      });

      // Handle remote stream tracks
      pc.ontrack = (event) => {
        if (event.streams && event.streams[0]) {
          setRemoteStream(event.streams[0]);
        }
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate && socket) {
          socket.emit("iceCandidate", { to: targetUser._id, candidate: event.candidate });
        }
      };

      // Create Offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      socket.emit("callUser", {
        userToCall: targetUser._id,
        signalData: { sdp: offer, type },
        from: authUser,
      });

    } catch (err) {
      console.error("Failed to start WebRTC media stream:", err);
      cleanupCallState();
      toast.error("Could not access camera or microphone");
    }
  };

  const acceptCall = async () => {
    try {
      if (!callerInfo || !pendingSignal.current) return;
      setCallStatus("connected");

      const constraints = {
        audio: true,
        video: callType === "video",
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setLocalStream(stream);
      localStreamRef.current = stream;

      const pc = new RTCPeerConnection(iceServers);
      peerConnection.current = pc;

      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream);
      });

      pc.ontrack = (event) => {
        if (event.streams && event.streams[0]) {
          setRemoteStream(event.streams[0]);
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate && socket) {
          socket.emit("iceCandidate", { to: callerInfo._id, candidate: event.candidate });
        }
      };

      // Set Remote Description (offer)
      await pc.setRemoteDescription(new RTCSessionDescription(pendingSignal.current));

      // Create Answer
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      socket.emit("answerCall", {
        to: callerInfo._id,
        signal: answer,
      });

      // Apply any buffered ICE candidates
      while (pendingCandidates.current.length > 0) {
        const cand = pendingCandidates.current.shift();
        await pc.addIceCandidate(new RTCIceCandidate(cand));
      }

    } catch (err) {
      console.error("Failed to accept call:", err);
      cleanupCallState();
      toast.error("Could not capture audio/video components");
    }
  };

  const endCall = () => {
    const targetId = callerInfo?._id || receiverInfo?._id;
    if (socket && targetId) {
      socket.emit("endCall", { to: targetId });
    }
    cleanupCallState();
  };

  const declineCall = () => {
    if (socket && callerInfo) {
      socket.emit("declineCall", { to: callerInfo._id });
    }
    cleanupCallState();
  };

  const cleanupCallState = () => {
    setCallStatus("idle");
    setCallerInfo(null);
    setReceiverInfo(null);
    setRemoteStream(null);
    pendingSignal.current = null;
    pendingCandidates.current = [];

    // Stop all media tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    setLocalStream(null);

    // Close RTCPeerConnection
    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }
  };

  return (
    <CallContext.Provider
      value={{
        callStatus,
        callerInfo,
        receiverInfo,
        callType,
        localStream,
        remoteStream,
        initiateCall,
        acceptCall,
        declineCall,
        endCall,
      }}
    >
      {children}
    </CallContext.Provider>
  );
};
