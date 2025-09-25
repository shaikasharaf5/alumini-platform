import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  alumni: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  duration: { type: Number, required: true }, // in minutes
  maxParticipants: { type: Number, default: 20 },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { 
    type: String, 
    enum: ['scheduled', 'active', 'completed', 'cancelled'], 
    default: 'scheduled' 
  },
  
  // Video call fields
  meetingLink: String,
  meetingId: String,
  meetingPassword: String,
  isVideoEnabled: { type: Boolean, default: true },
  
  // File attachments
  resources: [{
    name: String,
    fileUrl: String,
    fileType: String,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    uploadDate: { type: Date, default: Date.now }
  }],
  
  // Settings
  isPublic: { type: Boolean, default: true },
  tags: [String],
  
}, { timestamps: true });

export default mongoose.model('Session', sessionSchema);