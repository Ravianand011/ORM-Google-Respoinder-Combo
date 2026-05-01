import crypto from 'crypto';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import sampleData from '../scripts/sample-dashboard-data.json';
import { Notification, Organization, Profile, Response, Review, User } from '../models/index.js';

type SampleData = typeof sampleData;

const SAMPLE_PROFILE_PREFIX = '[Sample]';
const SAMPLE_NOTIFICATION_PREFIX = '[Sample]';
const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const dateFromDaysAgo = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d;
};

const emailWithSuffix = (email: string, suffix: string) => {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  return `${local}+${suffix}@${domain}`;
};

const clearSeededProfilesAndChildren = async (orgId: string) => {
  const existingSampleProfiles = await Profile.find({
    organizationId: orgId,
    profileName: new RegExp(`^${escapeRegex(SAMPLE_PROFILE_PREFIX)}`)
  }).select('_id');
  const existingSampleProfileIds = existingSampleProfiles.map((p) => p._id);
  if (!existingSampleProfileIds.length) {
    return { profiles: 0, reviews: 0, responses: 0 };
  }

  const existingSampleReviews = await Review.find({ profileId: { $in: existingSampleProfileIds } }).select('_id');
  const existingReviewIds = existingSampleReviews.map((r) => r._id);

  let deletedResponses = 0;
  if (existingReviewIds.length) {
    const responseDelete = await Response.deleteMany({ reviewId: { $in: existingReviewIds } });
    deletedResponses = responseDelete.deletedCount || 0;
  }

  const reviewDelete = await Review.deleteMany({ profileId: { $in: existingSampleProfileIds } });
  const profileDelete = await Profile.deleteMany({ _id: { $in: existingSampleProfileIds } });

  return {
    profiles: profileDelete.deletedCount || 0,
    reviews: reviewDelete.deletedCount || 0,
    responses: deletedResponses
  };
};

const seedSampleMembers = async (orgId: mongoose.Types.ObjectId, inviterId: string, baseEmail: string) => {
  const managerEmail = emailWithSuffix(baseEmail, 'manager-sample');
  const invitedEmail = emailWithSuffix(baseEmail, 'invited-sample');

  const managerPasswordHash = await bcrypt.hash('Sample@123', 10);
  await User.findOneAndUpdate(
    { email: managerEmail },
    {
      name: 'Sample Manager',
      email: managerEmail,
      passwordHash: managerPasswordHash,
      role: 'MANAGER',
      department: 'Operations',
      status: 'ACTIVE',
      organizationId: orgId,
      emailVerified: true
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  const inviteTokenRaw = crypto.randomBytes(32).toString('hex');
  const inviteToken = crypto.createHash('sha256').update(inviteTokenRaw).digest('hex');
  const inviteExpiresAt = new Date(Date.now() + 1000 * 60 * 60 * 48);
  const invitedPasswordHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
  await User.findOneAndUpdate(
    { email: invitedEmail },
    {
      name: 'Sample Invited Member',
      email: invitedEmail,
      passwordHash: invitedPasswordHash,
      role: 'MEMBER',
      department: 'Support',
      status: 'INVITED',
      organizationId: orgId,
      emailVerified: false,
      inviteToken,
      inviteExpiresAt,
      invitedBy: new mongoose.Types.ObjectId(inviterId)
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
};

export const seedDashboardSampleData = async ({
  organizationId,
  userId,
  userName,
  userEmail
}: {
  organizationId: string;
  userId: string;
  userName: string;
  userEmail: string;
}) => {
  const data = sampleData as SampleData;
  const orgObjectId = new mongoose.Types.ObjectId(organizationId);

  await Organization.findByIdAndUpdate(orgObjectId, {
    name: `${userName.split(' ')[0] || 'ReplyIQ'} ${data.organization.nameSuffix}`,
    autoPost: data.organization.autoPost,
    responseLanguage: data.organization.responseLanguage,
    aiModel: data.organization.aiModel,
    customMessage: data.organization.customMessage
  });

  await clearSeededProfilesAndChildren(organizationId);
  await Notification.deleteMany({
    userId: userId,
    message: new RegExp(`^${escapeRegex(SAMPLE_NOTIFICATION_PREFIX)}`)
  });

  const createdProfiles = await Profile.insertMany(
    data.profiles.map((profile) => ({
      organizationId: orgObjectId,
      portalType: profile.portalType,
      profileName: profile.profileName,
      profileUrl: profile.profileUrl,
      isActive: profile.isActive,
      lastSyncedAt: new Date()
    }))
  );

  const profileMap = new Map<string, mongoose.Types.ObjectId>();
  data.profiles.forEach((p, index) => {
    profileMap.set(p.key, createdProfiles[index]._id as mongoose.Types.ObjectId);
  });

  const createdReviews = await Review.insertMany(
    data.reviews.map((review, idx) => ({
      profileId: profileMap.get(review.profileKey),
      externalReviewId: `sample-${Date.now()}-${idx}`,
      reviewerName: review.reviewerName,
      reviewText: review.reviewText,
      rating: review.rating,
      postedAt: dateFromDaysAgo(review.daysAgo),
      sentiment: review.sentiment,
      sentimentScore: review.sentimentScore,
      status: review.status
    }))
  );

  const responseDocs = data.reviews
    .map((review, idx) => ({ review, idx }))
    .filter(({ review }) => !!review.response)
    .map(({ review, idx }) => {
      const postedAt = new Date(
        dateFromDaysAgo(review.daysAgo).getTime() + (review.response?.postedAfterMinutes || 0) * 60 * 1000
      );
      return {
        reviewId: createdReviews[idx]._id,
        generatedText: review.response!.generatedText,
        finalText: review.response!.finalText,
        isAutoPosted: review.response!.isAutoPosted,
        postedAt,
        approvedByUserId: new mongoose.Types.ObjectId(userId)
      };
    });

  if (responseDocs.length) {
    await Response.insertMany(responseDocs);
  }

  const notificationDocs = data.notifications.map((n) => {
    const reviewId = typeof n.reviewIndex === 'number' ? createdReviews[n.reviewIndex]?._id : undefined;
    return {
      userId: new mongoose.Types.ObjectId(userId),
      reviewId,
      message: n.message,
      isRead: n.isRead
    };
  });
  await Notification.insertMany(notificationDocs);

  await seedSampleMembers(orgObjectId, userId, userEmail);

  return {
    profiles: createdProfiles.length,
    reviews: createdReviews.length,
    responses: responseDocs.length,
    notifications: notificationDocs.length,
    sampleMembers: 2
  };
};

export const clearDashboardSampleData = async ({
  organizationId,
  userId
}: {
  organizationId: string;
  userId: string;
}) => {
  const cleared = await clearSeededProfilesAndChildren(organizationId);
  const notificationsDelete = await Notification.deleteMany({
    userId: userId,
    message: new RegExp(`^${escapeRegex(SAMPLE_NOTIFICATION_PREFIX)}`)
  });
  const sampleUserDelete = await User.deleteMany({
    organizationId: organizationId,
    email: {
      $regex: /(\+manager-sample@|\+invited-sample@)/i
    }
  });

  return {
    ...cleared,
    notifications: notificationsDelete.deletedCount || 0,
    sampleMembers: sampleUserDelete.deletedCount || 0
  };
};
