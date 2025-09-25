import React, { useState, useEffect, useRef } from 'react';
import './Chat.css';

const Chat = ({ currentUser, activeSession, users, socket, onBack }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!activeSession) return;

    // Fetch session messages
    const fetchMessages = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/sessions/${activeSession.id}/messages`);
        const messagesData = await response.json();
        setMessages(messagesData);
      } catch (error) {
        console.error('Error fetching messages:', error);
      }
    };

    fetchMessages();

    // Join session room
    socket.emit('joinSession', activeSession.id);

    // Set up message listeners
    socket.on('newMessage', ({ sessionId, message }) => {
      if (sessionId === activeSession.id) {
        setMessages(prev => [...prev, message]);
      }
    });

    socket.on('userTyping', ({ userId, userName }) => {
      setTypingUsers(prev => {
        if (!prev.find(u => u.userId === userId)) {
          return [...prev, { userId, userName }];
        }
        return prev;
      });
    });

    socket.on('userStopTyping', ({ userId }) => {
      setTypingUsers(prev => prev.filter(u => u.userId !== userId));
    });

    return () => {
      socket.emit('leaveSession', activeSession.id);
      socket.off('newMessage');
      socket.off('userTyping');
      socket.off('userStopTyping');
    };
  }, [activeSession, socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message = {
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: newMessage,
      type: 'text'
    };

    socket.emit('sendMessage', {
      sessionId: activeSession.id,
      message
    });

    setNewMessage('');
    socket.emit('stopTyping', { sessionId: activeSession.id, userId: currentUser.id });
  };

  const handleTyping = () => {
    socket.emit('typing', { 
      sessionId: activeSession.id, 
      userId: currentUser.id, 
      userName: currentUser.name 
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getParticipantNames = () => {
    const alumni = users.find(u => u.id === activeSession.alumniId);
    const participantNames = activeSession.participants
      .map(id => users.find(u => u.id === id)?.name)
      .filter(name => name);
    
    return `${alumni?.name} with ${participantNames.join(', ')}`;
  };

  if (!activeSession) {
    return (
      <div className="chat-container">
        <div className="no-session-selected">
          <i className="fas fa-comments"></i>
          <p>Select a session to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <button className="back-btn" onClick={onBack}>
          <i className="fas fa-arrow-left"></i>
        </button>
        <div className="session-info">
          <h3>{activeSession.title}</h3>
          <p>{getParticipantNames()}</p>
        </div>
        {activeSession.meetingLink && (
          <a 
            href={activeSession.meetingLink} 
            target="_blank" 
            rel="noopener noreferrer"
            className="meeting-link"
          >
            <i className="fas fa-video"></i> Join Meeting
          </a>
        )}
      </div>

      <div className="messages-container">
        {messages.map(message => {
          const isOwnMessage = message.senderId === currentUser.id;
          const sender = users.find(u => u.id === message.senderId);
          
          return (
            <div key={message.id} className={`message ${isOwnMessage ? 'own-message' : 'other-message'}`}>
              <div className="message-avatar">{sender?.avatar}</div>
              <div className="message-content">
                <div className="message-sender">{isOwnMessage ? 'You' : sender?.name}</div>
                <div className="message-text">{message.text}</div>
                <div className="message-time">
                  {new Date(message.timestamp).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </div>
              </div>
            </div>
          );
        })}
        
        {typingUsers.length > 0 && (
          <div className="typing-indicator">
            <div className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <span>
              {typingUsers.map(u => u.userName).join(', ')} 
              {typingUsers.length === 1 ? ' is' : ' are'} typing...
            </span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div className="message-input-container">
        <div className="message-input">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              handleTyping();
            }}
            onKeyPress={handleKeyPress}
            onBlur={() => socket.emit('stopTyping', { 
              sessionId: activeSession.id, 
              userId: currentUser.id 
            })}
            placeholder="Type your message..."
          />
          <button onClick={handleSendMessage} disabled={!newMessage.trim()}>
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;