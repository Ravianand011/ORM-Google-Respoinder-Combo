import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import sampleData from './sample-dashboard-data.json';
import { Notification, Organization, Profile, Response, Review, User } from '../models/index.js';

dotenv.config();

type SampleData = typeof sampleData;

const mongoUri = process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/replyiq';

const getArgValue = (flag: string) => {
  const idx = process.argv.findIndex((arg) => arg === flag);
  if (idx === -1) return '';
  return process.argv[idx + 1] || '';
};

const userEmail = (getArgValue('--email') || process.env.SEED_USER_EMAIL || '').toLowerCase().trim();

if (!userEmail) {
  console.error('Usage: npm run seed:dashboard -- --email you@example.com');
  process.exit(1);
}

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

async function seedSampleMembers(orgId: mongoose.Types.ObjectId, inviterId: string, baseEmail: string) {
  const managerEmail = emailWithSuffix(baseEmail, 'manager-sample');
  const invitedEmail = emailWithSuffix(baseEmail, 'invited-sample');

  const managerPasswordHash = await bcrypt.hash('Sample@123', 10);
  const manager = await User.findOneAndUpdate(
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
  const invited = await User.findOneAndUpdate(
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

  return {
    managerEmail: manager.email,
    invitedEmail: invited.email,
    invitedAcceptLink: `${process.env.FRONTEND_BASE_URL || 'http://localhost:5173'}/accept-invite?token=${inviteTokenRaw}`
  };
}

async function run(data: SampleData) {
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  const seedUser = await User.findOne({ email: userEmail });
  if (!seedUser) {
    throw new Error(`Seed user not found for email: ${userEmail}`);
  }
  if (!seedUser.organizationId) {
    throw new Error(`Seed user ${userEmail} does not have organizationId`);
  }

  const orgId = new mongoose.Types.ObjectId(seedUser.organizationId as any);
  await Organization.findByIdAndUpdate(orgId, {
    name: `${seedUser.name.split(' ')[0] || 'ReplyIQ'} ${data.organization.nameSuffix}`,
    autoPost: data.organization.autoPost,
    responseLanguage: data.organization.responseLanguage,
    aiModel: data.organization.aiModel,
    customMessage: data.organization.customMessage
  });

  const existingSampleProfiles = await Profile.find({
    organizationId: orgId,
    profileName: /^\[Sample\]/
  }).select('_id');
  const existingSampleProfileIds = existingSampleProfiles.map((p) => p._id);
  if (existingSampleProfileIds.length) {
    const existingSampleReviews = await Review.find({ profileId: { $in: existingSampleProfileIds } }).select('_id');
    const existingReviewIds = existingSampleReviews.map((r) => r._id);
    if (existingReviewIds.length) {
      await Response.deleteMany({ reviewId: { $in: existingReviewIds } });
    }
    await Review.deleteMany({ profileId: { $in: existingSampleProfileIds } });
    await Profile.deleteMany({ _id: { $in: existingSampleProfileIds } });
  }

  await Notification.deleteMany({
    userId: seedUser._id,
    message: /^\[Sample\]/
  });

  const createdProfiles = await Profile.insertMany(
    data.profiles.map((profile) => ({
      organizationId: orgId,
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
      const postedAt = new Date(dateFromDaysAgo(review.daysAgo).getTime() + (review.response?.postedAfterMinutes || 0) * 60 * 1000);
      return {
        reviewId: createdReviews[idx]._id,
        generatedText: review.response!.generatedText,
        finalText: review.response!.finalText,
        isAutoPosted: review.response!.isAutoPosted,
        postedAt,
        approvedByUserId: seedUser._id
      };
    });
  if (responseDocs.length) {
    await Response.insertMany(responseDocs);
  }

  const notificationDocs = data.notifications.map((n) => {
    const reviewId = typeof n.reviewIndex === 'number' ? createdReviews[n.reviewIndex]?._id : undefined;
    return {
      userId: seedUser._id,
      reviewId,
      message: n.message,
      isRead: n.isRead
    };
  });
  await Notification.insertMany(notificationDocs);

  const memberSummary = await seedSampleMembers(orgId, String(seedUser._id), seedUser.email);

  const analyticsWindowStart = new Date();
  analyticsWindowStart.setDate(analyticsWindowStart.getDate() - 30);
  const reviewCount = await Review.countDocuments({
    profileId: { $in: createdProfiles.map((p) => p._id) },
    createdAt: { $gte: analyticsWindowStart }
  });

  console.log('Sample dashboard data seeded successfully.');
  console.log(
    JSON.stringify(
      {
        organizationId: String(orgId),
        seededForUser: seedUser.email,
        inserted: {
          profiles: createdProfiles.length,
          reviews: createdReviews.length,
          responses: responseDocs.length,
          notifications: notificationDocs.length,
          sampleMembers: 2
        },
        notes: {
          sampleProfilesPrefix: '[Sample]',
          sampleManagerLoginHint: `${memberSummary.managerEmail} / Sample@123`,
          invitedMemberEmail: memberSummary.invitedEmail,
          invitedMemberAcceptLink: memberSummary.invitedAcceptLink,
          analyticsReviewCountLast30Days: reviewCount
        }
      },
      null,
      2
    )
  );
}

run(sampleData as SampleData)
  .catch((error) => {
    console.error('Failed to seed sample dashboard data');
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

