import React, { useState, useEffect, useRef } from 'react';
import './VideoCall.css';

const VideoCall = ({ session, currentUser, socket, onEndCall }) => {
  const [callStatus, setCallStatus] = useState('connecting');
  const [participants, setParticipants] = useState([]);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  
  const localVideoRef = useRef();
  const remoteVideoRef = useRef();

  useEffect(() => {
    initializeCall();
    
    return () => {
      endCall();
    };
  }, [session]);

  const initializeCall = async () => {
    try {
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      setLocalStream(stream);
      localVideoRef.current.srcObject = stream;
      
      // Join call room
      socket.emit('joinCall', { sessionId: session.id });
      setCallStatus('connected');
      
      // Listen for other participants
      socket.on('userJoinedCall', handleUserJoined);
      socket.on('userLeftCall', handleUserLeft);
      socket.on('callSignal', handleCallSignal);
      
    } catch (error) {
      console.error('Error accessing media devices:', error);
      setCallStatus('failed');
    }
  };

  const handleUserJoined = (data) => {
    setParticipants(prev => [...prev, data]);
  };

  const handleUserLeft = (data) => {
    setParticipants(prev => prev.filter(p => p.userId !== data.userId));
  };

  const handleCallSignal = (data) => {
    // Handle WebRTC signaling
    console.log('Received signal:', data);
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTracks = localStream.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsAudioMuted(!isAudioMuted);
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTracks = localStream.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsVideoOff(!isVideoOff);
    }
  };

  const endCall = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    
    socket.emit('leaveCall', { sessionId: session.id });
    if (onEndCall) onEndCall();
  };

  const shareScreen = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });
      
      // Replace video track with screen share
      const videoTrack = screenStream.getVideoTracks()[0];
      const sender = peerConnection.getSenders().find(s => 
        s.track.kind === 'video'
      );
      
      if (sender) {
        await sender.replaceTrack(videoTrack);
      }
      
      videoTrack.onended = () => {
        // Switch back to camera when screen sharing stops
        switchToCamera();
      };
      
    } catch (error) {
      console.error('Error sharing screen:', error);
    }
  };

  const switchToCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const videoTrack = stream.getVideoTracks()[0];
      
      const sender = peerConnection.getSenders().find(s => 
        s.track.kind === 'video'
      );
      
      if (sender) {
        await sender.replaceTrack(videoTrack);
      }
      
      stream.getTracks().forEach(track => {
        if (track.kind === 'audio') track.stop();
      });
      
    } catch (error) {
      console.error('Error switching to camera:', error);
    }
  };

  return (
    <div className="video-call">
      <div className="call-header">
        <h3>Video Call - {session.title}</h3>
        <div className="call-status">
          <span className={`status-indicator ${callStatus}`}>
            {callStatus.charAt(0).toUpperCase() + callStatus.slice(1)}
          </span>
          <span>{participants.length + 1} participants</span>
        </div>
      </div>

      <div className="video-container">
        <div className="remote-videos">
          {participants.map(participant => (
            <div key={participant.userId} className="video-item">
              <video 
                ref={remoteVideoRef}
                autoPlay 
                playsInline
                className="video-element"
              />
              <div className="video-overlay">
                <span>{participant.userName}</span>
              </div>
            </div>
          ))}
        </div>
        
        <div className="local-video">
          <video 
            ref={localVideoRef}
            autoPlay 
            playsInline 
            muted
            className={`video-element ${isVideoOff ? 'video-off' : ''}`}
          />
          <div className="video-overlay">
            <span>You {isVideoOff && '(Video Off)'}</span>
          </div>
        </div>
      </div>

      <div className="call-controls">
        <button 
          className={`control-btn ${isAudioMuted ? 'muted' : ''}`}
          onClick={toggleAudio}
          title={isAudioMuted ? 'Unmute' : 'Mute'}
        >
          <i className={`fas fa-microphone${isAudioMuted ? '-slash' : ''}`}></i>
        </button>
        
        <button 
          className={`control-btn ${isVideoOff ? 'video-off' : ''}`}
          onClick={toggleVideo}
          title={isVideoOff ? 'Turn on video' : 'Turn off video'}
        >
          <i className={`fas fa-video${isVideoOff ? '-slash' : ''}`}></i>
        </button>
        
        <button 
          className="control-btn share-btn"
          onClick={shareScreen}
          title="Share screen"
        >
          <i className="fas fa-desktop"></i>
        </button>
        
        <button 
          className="control-btn end-call-btn"
          onClick={endCall}
          title="End call"
        >
          <i className="fas fa-phone-slash"></i>
        </button>
      </div>

      <div className="participants-list">
        <h4>Participants</h4>
        <div className="participants">
          <div className="participant">
            <span className="avatar">{currentUser.avatar}</span>
            <span>{currentUser.name} (You)</span>
            {isAudioMuted && <i className="fas fa-microphone-slash muted-icon"></i>}
          </div>
          {participants.map(participant => (
            <div key={participant.userId} className="participant">
              <span className="avatar">{participant.avatar}</span>
              <span>{participant.userName}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VideoCall;