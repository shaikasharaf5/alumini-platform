import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  fileUrl: { type: String, required: true },
  fileName: String,
  fileSize: Number,
  fileType: String,
  category: { 
    type: String, 
    enum: ['career', 'technical', 'interview', 'resume', 'networking', 'other'],
    default: 'other'
  },
  type: { 
    type: String, 
    enum: ['document', 'video', 'audio', 'link', 'presentation'],
    required: true 
  },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tags: [String],
  downloadCount: { type: Number, default: 0 },
  isPublic: { type: Boolean, default: true },
  
}, { timestamps: true });

export default mongoose.model('Resource', resourceSchema);