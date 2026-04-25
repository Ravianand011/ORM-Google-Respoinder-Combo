import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  phone?: string | null;
  passwordHash: string;
  name: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'MEMBER';
  department?: string | null;
  status?: 'ACTIVE' | 'PENDING_APPROVAL' | 'INVITED' | 'DISABLED';
  organizationId: mongoose.Types.ObjectId;
  emailVerified?: boolean;
  inviteToken?: string | null;
  inviteExpiresAt?: Date | null;
  invitedBy?: mongoose.Types.ObjectId | null;
  resetPasswordToken?: string | null;
  resetPasswordExpiresAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, default: null, trim: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  role: { type: String, enum: ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'MEMBER'], default: 'MEMBER' },
  department: { type: String, default: null, trim: true },
  status: { type: String, enum: ['ACTIVE', 'PENDING_APPROVAL', 'INVITED', 'DISABLED'], default: 'ACTIVE' },
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', default: null },
  emailVerified: { type: Boolean, default: false },
  inviteToken: { type: String, default: null },
  inviteExpiresAt: { type: Date, default: null },
  invitedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  resetPasswordToken: { type: String, default: null },
  resetPasswordExpiresAt: { type: Date, default: null }
}, { timestamps: true });

UserSchema.index({ organizationId: 1 });
UserSchema.index({ phone: 1 });

export const User = mongoose.model<IUser>('User', UserSchema);