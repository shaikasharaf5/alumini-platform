import React, { useState, useRef } from 'react';
import FileUpload from './FileUpload';
import './EnhancedChat.css';

const EnhancedChat = ({ currentUser, activeSession, socket, onBack }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [activeCall, setActiveCall] = useState(null);

  const fileInputRef = useRef();

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message = {
      sessionId: activeSession.id,
      senderId: currentUser.id,
      content: newMessage,
      type: 'text'
    };

    socket.emit('sendMessage', message);
    setNewMessage('');
  };

  const handleFileUpload = (file) => {
    const message = {
      sessionId: activeSession.id,
      senderId: currentUser.id,
      content: `Shared a file: ${file.name}`,
      type: 'file',
      fileUrl: file.url,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type
    };

    socket.emit('sendMessage', message);
    socket.emit('fileUploaded', {
      sessionId: activeSession.id,
      fileName: file.name,
      uploadedBy: currentUser.name,
      fileUrl: file.url
    });

    setShowFileUpload(false);
  };

  const startVideoCall = () => {
    setActiveCall({
      type: 'video',
      initiatedBy: currentUser.id,
      startTime: new Date()
    });
    
    // Emit call start event
    socket.emit('startCall', {
      sessionId: activeSession.id,
      callType: 'video'
    });
  };

  const startAudioCall = () => {
    setActiveCall({
      type: 'audio',
      initiatedBy: currentUser.id,
      startTime: new Date()
    });
    
    socket.emit('startCall', {
      sessionId: activeSession.id,
      callType: 'audio'
    });
  };

  const endCall = () => {
    socket.emit('endCall', { sessionId: activeSession.id });
    setActiveCall(null);
  };

  return (
    <div className="enhanced-chat">
      <div className="chat-header">
        <button className="back-btn" onClick={onBack}>
          <i className="fas fa-arrow-left"></i>
        </button>
        
        <div className="session-info">
          <h3>{activeSession.title}</h3>
          <p>With {activeSession.alumni?.name}</p>
        </div>

        <div className="call-buttons">
          <button className="call-btn audio-call" onClick={startAudioCall}>
            <i className="fas fa-phone"></i>
          </button>
          <button className="call-btn video-call" onClick={startVideoCall}>
            <i className="fas fa-video"></i>
          </button>
        </div>
      </div>

      {activeCall ? (
        <VideoCall 
          session={activeSession}
          currentUser={currentUser}
          socket={socket}
          onEndCall={endCall}
        />
      ) : (
        <>
          <div className="messages-container">
            {/* Messages list */}
            <div className="messages-list">
              {messages.map(message => (
                <div key={message.id} className={`message ${message.senderId === currentUser.id ? 'own' : 'other'}`}>
                  {message.type === 'file' ? (
                    <div className="file-message">
                      <i className={`fas ${getFileIcon(message.fileType)}`}></i>
                      <div className="file-info">
                        <a href={message.fileUrl} download={message.fileName}>
                          {message.fileName}
                        </a>
                        <span>{formatFileSize(message.fileSize)}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-message">{message.content}</div>
                  )}
                  <div className="message-time">
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {showFileUpload && (
            <div className="file-upload-overlay">
              <FileUpload 
                onFileUpload={handleFileUpload}
                allowedTypes={[
                  'image/jpeg',
                  'image/png',
                  'application/pdf',
                  'application/msword'
                ]}
                maxSize={25}
              />
              <button 
                className="close-upload"
                onClick={() => setShowFileUpload(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
          )}

          <div className="message-input-container">
            <div className="message-input">
              <button 
                className="attach-btn"
                onClick={() => setShowFileUpload(!showFileUpload)}
                title="Attach file"
              >
                <i className="fas fa-paperclip"></i>
              </button>
              
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type your message..."
              />
              
              <button 
                className="send-btn"
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
              >
                <i className="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Helper functions
const getFileIcon = (fileType) => {
  if (fileType.startsWith('image/')) return 'fa-image';
  if (fileType === 'application/pdf') return 'fa-file-pdf';
  if (fileType.includes('word')) return 'fa-file-word';
  if (fileType.includes('excel')) return 'fa-file-excel';
  if (fileType.includes('powerpoint')) return 'fa-file-powerpoint';
  return 'fa-file';
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default EnhancedChat;