import mongoose, { Document, Schema } from 'mongoose';

export interface ICredential extends Document {
  organizationId: mongoose.Types.ObjectId;
  portalType: 'GOOGLE_MY_BUSINESS' | 'GOOGLE_MAPS' | 'YELP' | 'ZOMATO' | 'CUSTOM';
  encryptedData: string; // AES-256 encrypted JSON string
  createdAt: Date;
  updatedAt: Date;
}

const CredentialSchema = new Schema<ICredential>({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  portalType: { 
    type: String, 
    enum: ['GOOGLE_MY_BUSINESS', 'GOOGLE_MAPS', 'YELP', 'ZOMATO', 'CUSTOM'], 
    required: true 
  },
  encryptedData: { type: String, required: true }
}, { timestamps: true });

CredentialSchema.index({ organizationId: 1 });

export const Credential = mongoose.model<ICredential>('Credential', CredentialSchema);