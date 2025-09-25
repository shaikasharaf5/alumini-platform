import Message from '../models/Message.js';
import Call from '../models/Call.js';

export const setupSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join session room
    socket.on('joinSession', async (sessionId) => {
      socket.join(sessionId);
      console.log(`User ${socket.id} joined session ${sessionId}`);
      
      // Notify others in the session
      socket.to(sessionId).emit('userJoined', {
        userId: socket.userId,
        userName: socket.userName,
        timestamp: new Date()
      });
    });

    // Leave session room
    socket.on('leaveSession', (sessionId) => {
      socket.leave(sessionId);
      console.log(`User ${socket.id} left session ${sessionId}`);
      
      socket.to(sessionId).emit('userLeft', {
        userId: socket.userId,
        userName: socket.userName,
        timestamp: new Date()
      });
    });

    // Handle messages
    socket.on('sendMessage', async (data) => {
      try {
        const message = new Message({
          session: data.sessionId,
          sender: data.senderId,
          content: data.content,
          type: data.type || 'text',
          fileUrl: data.fileUrl,
          fileName: data.fileName,
          fileSize: data.fileSize,
          fileType: data.fileType
        });

        await message.save();
        await message.populate('sender', 'name avatar');

        io.to(data.sessionId).emit('newMessage', {
          message: message
        });
      } catch (error) {
        console.error('Error saving message:', error);
        socket.emit('messageError', { error: 'Failed to send message' });
      }
    });

    // Handle file upload notifications
    socket.on('fileUploaded', (data) => {
      socket.to(data.sessionId).emit('fileAvailable', {
        fileName: data.fileName,
        uploadedBy: data.uploadedBy,
        fileUrl: data.fileUrl,
        timestamp: new Date()
      });
    });

    // Video call signaling
    socket.on('callSignal', (data) => {
      socket.to(data.sessionId).emit('callSignal', {
        signal: data.signal,
        from: socket.userId,
        callType: data.callType
      });
    });

    socket.on('joinCall', (data) => {
      socket.to(data.sessionId).emit('userJoinedCall', {
        userId: socket.userId,
        userName: socket.userName
      });
    });

    socket.on('leaveCall', (data) => {
      socket.to(data.sessionId).emit('userLeftCall', {
        userId: socket.userId,
        userName: socket.userName
      });
    });

    // Typing indicators
    socket.on('typing', (data) => {
      socket.to(data.sessionId).emit('userTyping', {
        userId: socket.userId,
        userName: socket.userName
      });
    });

    socket.on('stopTyping', (data) => {
      socket.to(data.sessionId).emit('userStopTyping', {
        userId: socket.userId
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
};