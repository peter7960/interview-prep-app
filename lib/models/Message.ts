import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  role: {
    type: String,
    required: true,
    enum: ['user', 'assistant', 'system'] // Strict rules: only these 3 allowed
  },
  content: { // Changed from 'text' to 'content' to match OpenAI standard
    type: String,
    required: true
  },
  persona: {
    type: String,
    required: true
  },
  threadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Thread',
    required: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Prevent "OverwriteModelError"
export default mongoose.models.Message || mongoose.model('Message', MessageSchema);