import mongoose, { Schema, Document } from 'mongoose';

export interface IThread extends Document {
  persona: string;
  title: string;
  userId?: string;
  createdAt: Date;
}

const ThreadSchema: Schema = new Schema({
  persona: { type: String, required: true },
  title: { type: String, default: 'New Conversation' },
  userId: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Thread || mongoose.model<IThread>('Thread', ThreadSchema);
