import express from 'express';
import Call from '../models/Call.js';
import Session from '../models/Session.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Start a call
router.post('/start', auth, async (req, res) => {
  try {
    const { sessionId, callType } = req.body;
    
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    // Check if user is part of the session
    if (session.alumni.toString() !== req.user.id && 
        !session.participants.includes(req.user.id)) {
      return res.status(403).json({ error: 'Not authorized to start call' });
    }
    
    const call = new Call({
      session: sessionId,
      initiatedBy: req.user.id,
      callType,
      startTime: new Date(),
      status: 'initiated',
      roomId: `room-${sessionId}-${Date.now()}`,
      participants: [{
        user: req.user.id,
        joinedAt: new Date(),
        role: session.alumni.toString() === req.user.id ? 'host' : 'participant'
      }]
    });
    
    await call.save();
    
    // Generate meeting link (integrate with your video service)
    const meetingLink = generateMeetingLink(call.roomId);
    
    res.json({ 
      call: await call.populate('initiatedBy', 'name avatar'),
      meetingLink,
      roomId: call.roomId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Join a call
router.post('/:callId/join', auth, async (req, res) => {
  try {
    const call = await Call.findById(req.params.callId)
      .populate('session')
      .populate('participants.user', 'name avatar');
    
    if (!call) {
      return res.status(404).json({ error: 'Call not found' });
    }
    
    // Check if user can join
    const session = call.session;
    if (session.alumni.toString() !== req.user.id && 
        !session.participants.includes(req.user.id)) {
      return res.status(403).json({ error: 'Not authorized to join call' });
    }
    
    // Add participant if not already joined
    const existingParticipant = call.participants.find(
      p => p.user._id.toString() === req.user.id
    );
    
    if (!existingParticipant) {
      call.participants.push({
        user: req.user.id,
        joinedAt: new Date(),
        role: session.alumni.toString() === req.user.id ? 'host' : 'participant'
      });
    }
    
    call.status = 'ongoing';
    await call.save();
    
    res.json({ 
      call: await call.populate('participants.user', 'name avatar'),
      meetingLink: generateMeetingLink(call.roomId)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// End a call
router.post('/:callId/end', auth, async (req, res) => {
  try {
    const call = await Call.findById(req.params.callId);
    
    if (!call) {
      return res.status(404).json({ error: 'Call not found' });
    }
    
    call.status = 'completed';
    call.endTime = new Date();
    call.duration = Math.floor((call.endTime - call.startTime) / 1000);
    
    await call.save();
    res.json({ message: 'Call ended', call });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get call history for session
router.get('/session/:sessionId', auth, async (req, res) => {
  try {
    const calls = await Call.find({ session: req.params.sessionId })
      .populate('initiatedBy', 'name avatar')
      .populate('participants.user', 'name avatar')
      .sort({ createdAt: -1 });
    
    res.json(calls);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

function generateMeetingLink(roomId) {
  // Integrate with your preferred video service (Zoom, Jitsi, etc.)
  // For now, return a placeholder
  return `https://meet.alumni-platform.com/${roomId}`;
}

export default router;