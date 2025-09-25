import mongoose from 'mongoose';

const callSchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true },
  initiatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  participants: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    joinedAt: Date,
    leftAt: Date,
    role: { type: String, enum: ['host', 'participant'] }
  }],
  startTime: { type: Date, required: true },
  endTime: Date,
  duration: Number, // in seconds
  status: { 
    type: String, 
    enum: ['initiated', 'ongoing', 'completed', 'missed', 'rejected'],
    default: 'initiated'
  },
  callType: { 
    type: String, 
    enum: ['audio', 'video'], 
    required: true 
  },
  
  // WebRTC details (for custom implementation)
  roomId: String,
  iceServers: [String],
  
  // Recording info
  isRecorded: { type: Boolean, default: false },
  recordingUrl: String,
  
}, { timestamps: true });

export default mongoose.model('Call', callSchema);