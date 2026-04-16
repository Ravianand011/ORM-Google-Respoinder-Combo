import mongoose, { Document, Schema } from 'mongoose';

export interface IReview extends Document {
  profileId: mongoose.Types.ObjectId;
  externalReviewId: string;
  reviewerName: string;
  reviewText: string;
  rating: number;
  postedAt: Date;
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | 'UNKNOWN';
  sentimentScore?: number;
  status: 'PENDING' | 'RESPONDED' | 'IGNORED';
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>({
  profileId: { type: Schema.Types.ObjectId, ref: 'Profile', required: true },
  externalReviewId: { type: String, required: true },
  reviewerName: { type: String, required: true, trim: true },
  reviewText: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  postedAt: { type: Date, required: true },
  sentiment: { 
    type: String, 
    enum: ['POSITIVE', 'NEUTRAL', 'NEGATIVE', 'UNKNOWN'], 
    default: 'UNKNOWN' 
  },
  sentimentScore: { type: Number, min: 0, max: 1 },
  status: { 
    type: String, 
    enum: ['PENDING', 'RESPONDED', 'IGNORED'], 
    default: 'PENDING' 
  }
}, { timestamps: true });

ReviewSchema.index({ profileId: 1, externalReviewId: 1 }, { unique: true });
ReviewSchema.index({ profileId: 1, status: 1 });
ReviewSchema.index({ createdAt: -1 });

export const Review = mongoose.model<IReview>('Review', ReviewSchema);