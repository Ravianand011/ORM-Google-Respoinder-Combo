import mongoose, { Document, Schema } from 'mongoose';

export interface IDeviceToken extends Document {
  userId: mongoose.Types.ObjectId;
  platform: 'android' | 'ios';
  token: string;
  createdAt: Date;
}

const DeviceTokenSchema = new Schema<IDeviceToken>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  platform: { type: String, enum: ['android', 'ios'], required: true },
  token: { type: String, required: true, unique: true }
}, { timestamps: true });

DeviceTokenSchema.index({ userId: 1 });

export const DeviceToken = mongoose.model<IDeviceToken>('DeviceToken', DeviceTokenSchema);