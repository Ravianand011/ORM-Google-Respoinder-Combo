import { Queue, Worker, Job } from 'bullmq';
import { Review, Profile, Credential, Response, Notification, User, Organization } from '../models/index.js';
import { redis } from '../server.js';
import { getAdapter } from '../services/portals/index.js';
import { analyzeSentiment, generateResponse } from '../services/ai.js';
import { decryptCredential } from '../utils/encryption.js';

// Create queue only if Redis is available
let reviewSyncQueue: Queue | null = null;
if (redis) {
  reviewSyncQueue = new Queue('review-sync', { connection: redis });
}

// Process review sync job
export const processReviewSync = async (job: Job) => {
  const { profileId } = job.data;
  
  console.log(`Processing review sync for profile: ${profileId}`);
  
  // Get profile
  const profile = await Profile.findById(profileId);
  if (!profile) {
    console.log('Profile not found');
    return;
  }
  
  if (!profile.isActive) {
    console.log('Profile is inactive');
    return;
  }
  
  // Get credentials
  let credentials: any = null;
  if (profile.credentialId) {
    const credential = await Credential.findById(profile.credentialId);
    if (credential) {
      credentials = credential.encryptedData;
    }
  }
  
  // Get adapter
  const adapter = getAdapter(profile.portalType);
  
  // Fetch reviews
  const reviews = await adapter.fetchNewReviews(credentials, profile.profileUrl);
  
  console.log(`Found ${reviews.length} reviews`);
  
  // Process each review
  for (const reviewData of reviews) {
    // Check if already exists
    const existing = await Review.findOne({
      profileId: profile._id,
      externalReviewId: reviewData.externalReviewId
    });
    
    if (existing) {
      console.log(`Review ${reviewData.externalReviewId} already exists, skipping`);
      continue;
    }
    
    // Create review
    const review = new Review({
      profileId: profile._id,
      externalReviewId: reviewData.externalReviewId,
      reviewerName: reviewData.reviewerName,
      reviewText: reviewData.reviewText,
      rating: reviewData.rating,
      postedAt: reviewData.postedAt,
      status: 'PENDING'
    });
    await review.save();
    
    console.log(`Created new review: ${review._id}`);
    
    // Analyze sentiment
    const sentimentResult = await analyzeSentiment(reviewData.reviewText);
    review.sentiment = sentimentResult.sentiment;
    review.sentimentScore = sentimentResult.score;
    await review.save();
    
    // Generate response
    const responseResult = await generateResponse(
      profile.profileName,
      reviewData.reviewerName,
      reviewData.rating,
      reviewData.reviewText,
      sentimentResult.sentiment
    );
    
    // Save response
    const response = new Response({
      reviewId: review._id,
      generatedText: responseResult.generatedText,
      finalText: responseResult.generatedText
    });
    await response.save();
    
    // Check auto-post
    const org = await Organization.findById(profile.organizationId);
    if (org?.autoPost && sentimentResult.sentiment === 'POSITIVE') {
      response.isAutoPosted = true;
      response.postedAt = new Date();
      await response.save();
      review.status = 'RESPONDED';
      await review.save();
    }
    
    // Create notifications for org users
    const users = await User.find({ organizationId: profile.organizationId });
    for (const user of users) {
      const notification = new Notification({
        userId: user._id,
        reviewId: review._id,
        message: `New ${reviewData.rating}-star review from ${reviewData.reviewerName}`
      });
      await notification.save();
    }
    
    // Update last synced
    profile.lastSyncedAt = new Date();
    await profile.save();
  }
};

// Create worker
export const createReviewSyncWorker = () => {
  if (!redis) {
    console.warn('⚠️ Cannot create worker: Redis not available');
    return null;
  }
  const worker = new Worker('review-sync', async (job) => {
    await processReviewSync(job);
  }, { connection: redis });
  
  worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed`);
  });
  
  worker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} failed:`, err);
  });
  
  return worker;
};

// Add sync job for a profile
export const addReviewSyncJob = async (profileId: string) => {
  if (!reviewSyncQueue) {
    console.warn('⚠️ Cannot add job: Redis/Queue not available');
    return;
  }
  await reviewSyncQueue.add('sync', { profileId }, {
    repeat: {
      every: 15 * 60 * 1000 // 15 minutes
    }
  });
};

// Schedule sync for all active profiles
export const scheduleAllSyncs = async () => {
  const profiles = await Profile.find({ isActive: true });
  for (const profile of profiles) {
    await addReviewSyncJob(profile._id.toString());
  }
};