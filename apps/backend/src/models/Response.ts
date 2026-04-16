import mongoose, { Document, Schema } from 'mongoose';

export interface IResponse extends Document {
  reviewId: mongoose.Types.ObjectId;
  generatedText: string;
  finalText?: string;
  isAutoPosted: boolean;
  postedAt?: Date;
  approvedByUserId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ResponseSchema = new Schema<IResponse>({
  reviewId: { type: Schema.Types.ObjectId, ref: 'Review', required: true },
  generatedText: { type: String, required: true },
  finalText: { type: String },
  isAutoPosted: { type: Boolean, default: false },
  postedAt: { type: Date },
  approvedByUserId: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

ResponseSchema.index({ reviewId: 1 });

export const Response = mongoose.model<IResponse>('Response', ResponseSchema);