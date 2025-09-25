import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['alumni', 'student'], required: true },
  avatar: { type: String, default: '👤' },
  
  // Alumni specific fields
  position: String,
  company: String,
  expertise: [String],
  graduationYear: Number,
  linkedin: String,
  
  // Student specific fields
  year: String,
  major: String,
  expectedGraduation: Number,
  
  // Common fields
  bio: String,
  phone: String,
  isVerified: { type: Boolean, default: false },
  lastActive: Date,
  
  // Video call settings
  videoEnabled: { type: Boolean, default: true },
  audioEnabled: { type: Boolean, default: true },
  
}, { timestamps: true });

export default mongoose.model('User', userSchema);