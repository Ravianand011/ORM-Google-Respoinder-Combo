import mongoose, { Document, Schema } from 'mongoose';

export interface IOrganization extends Document {
  name: string;
  ownerId: mongoose.Types.ObjectId;
  autoPost: boolean;
  responseLanguage: string;
  aiModel?: string;
  customMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrganizationSchema = new Schema<IOrganization>({
  name: { type: String, required: true, trim: true },
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  autoPost: { type: Boolean, default: false },
  responseLanguage: { type: String, default: 'auto' },
  aiModel: { type: String, default: 'Claude 3.5 Sonnet (Recommended)' },
  customMessage: { type: String, default: '' }
}, { timestamps: true });

OrganizationSchema.index({ ownerId: 1 });

export const Organization = mongoose.model<IOrganization>('Organization', OrganizationSchema);