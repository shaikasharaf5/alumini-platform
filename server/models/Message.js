import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: String,
  type: { 
    type: String, 
    enum: ['text', 'file', 'image', 'system'], 
    default: 'text' 
  },
  
  // File message fields
  fileUrl: String,
  fileName: String,
  fileSize: Number,
  fileType: String,
  
  // System message fields
  systemType: String,
  
  // Read receipts
  readBy: [{ 
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    readAt: { type: Date, default: Date.now }
  }],
  
}, { timestamps: true });

export default mongoose.model('Message', messageSchema);