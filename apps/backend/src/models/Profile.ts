import mongoose, { Document, Schema } from 'mongoose';

export interface IProfile extends Document {
  organizationId: mongoose.Types.ObjectId;
  portalType: 'GOOGLE_MY_BUSINESS' | 'GOOGLE_MAPS' | 'YELP' | 'ZOMATO' | 'CUSTOM';
  profileName: string;
  profileUrl?: string;
  credentialId?: mongoose.Types.ObjectId;
  isActive: boolean;
  lastSyncedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProfileSchema = new Schema<IProfile>({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  portalType: { 
    type: String, 
    enum: ['GOOGLE_MY_BUSINESS', 'GOOGLE_MAPS', 'YELP', 'ZOMATO', 'CUSTOM'], 
    required: true 
  },
  profileName: { type: String, required: true, trim: true },
  profileUrl: { type: String, trim: true },
  credentialId: { type: Schema.Types.ObjectId, ref: 'Credential' },
  isActive: { type: Boolean, default: true },
  lastSyncedAt: { type: Date }
}, { timestamps: true });

ProfileSchema.index({ organizationId: 1, portalType: 1 });

export const Profile = mongoose.model<IProfile>('Profile', ProfileSchema);