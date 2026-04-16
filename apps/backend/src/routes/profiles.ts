import { Router, Response } from 'express';
import { z } from 'zod';
import { Profile, Credential, Review, Response as ResponseModel, Notification, User, Organization } from '../models/index.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';
import { encryptCredential, decryptCredential } from '../utils/encryption.js';
import { getAdapter } from '../services/portals/index.js';
import { analyzeSentiment, generateResponse } from '../services/ai.js';

const router = Router();

const profileSchema = z.object({
  portalType: z.enum(['GOOGLE_MY_BUSINESS', 'GOOGLE_MAPS', 'YELP', 'ZOMATO', 'CUSTOM']),
  profileName: z.string().min(1),
  profileUrl: z.string().optional(),
  credentials: z.object({
    email: z.string().optional(),
    password: z.string().optional(),
    accessToken: z.string().optional(),
    refreshToken: z.string().optional(),
    accountId: z.string().optional()
  }).optional()
});

// Get all profiles
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const profiles = await Profile.find({ organizationId: req.user!.organizationId })
      .populate('credentialId')
      .sort({ createdAt: -1 });
    
    res.json({ profiles });
  } catch (error) {
    console.error('Get profiles error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add profile
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const data = profileSchema.parse(req.body);
    
    let credentialId;
    if (data.credentials) {
      const encryptedData = encryptCredential(data.credentials);
      const credential = new Credential({
        organizationId: req.user!.organizationId,
        portalType: data.portalType,
        encryptedData
      });
      await credential.save();
      credentialId = credential._id;
    }
    
    const profile = new Profile({
      organizationId: req.user!.organizationId,
      portalType: data.portalType,
      profileName: data.profileName,
      profileUrl: data.profileUrl,
      credentialId
    });
    await profile.save();
    
    res.status(201).json({ profile });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Add profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update profile
router.patch('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await Profile.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId
    });
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    const { isActive, profileName, profileUrl } = req.body;
    if (isActive !== undefined) profile.isActive = isActive;
    if (profileName) profile.profileName = profileName;
    if (profileUrl) profile.profileUrl = profileUrl;
    
    await profile.save();
    
    res.json({ profile });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete profile
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await Profile.findOneAndDelete({
      _id: req.params.id,
      organizationId: req.user!.organizationId
    });
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    // Delete associated credential
    if (profile.credentialId) {
      await Credential.findByIdAndDelete(profile.credentialId);
    }
    
    res.json({ message: 'Profile deleted' });
  } catch (error) {
    console.error('Delete profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Test connection
router.post('/test-connection', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { portalType, credentials } = req.body;
    
    // TODO: Implement actual connection test for each portal
    // For now, return success
    let isValid = false;
    
    switch (portalType) {
      case 'GOOGLE_MY_BUSINESS':
      case 'GOOGLE_MAPS':
        // Validate Google credentials
        isValid = !!(credentials.accessToken || (credentials.email && credentials.password));
        break;
      case 'YELP':
        // Validate Yelp API key
        isValid = !!credentials.accessToken;
        break;
      default:
        isValid = true; // Allow custom/zomato for now
    }
    
    res.json({ isValid, message: isValid ? 'Connection successful' : 'Invalid credentials' });
  } catch (error) {
    console.error('Test connection error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Manual sync trigger for a profile
router.post('/:id/sync', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await Profile.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId
    });
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    // Get credentials
    let credentials: any = null;
    if (profile.credentialId) {
      const credential = await Credential.findById(profile.credentialId);
      if (credential) {
        credentials = decryptCredential(credential.encryptedData);
      }
    }
    
    // Get adapter and fetch reviews
    const adapter = getAdapter(profile.portalType);
    const reviews = await adapter.fetchNewReviews(credentials, profile.profileUrl);
    
    let newCount = 0;
    for (const reviewData of reviews) {
      // Check if already exists
      const existing = await Review.findOne({
        profileId: profile._id,
        externalReviewId: reviewData.externalReviewId
      });
      
      if (existing) continue;
      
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
      newCount++;
      
      // Analyze sentiment
      const sentimentResult = await analyzeSentiment(reviewData.reviewText);
      review.sentiment = sentimentResult.sentiment;
      review.sentimentScore = sentimentResult.score;
      await review.save();
      
      // Generate AI response
      const responseResult = await generateResponse(
        profile.profileName,
        reviewData.reviewerName,
        reviewData.rating,
        reviewData.reviewText,
        sentimentResult.sentiment
      );
      
      const response = new ResponseModel({
        reviewId: review._id,
        generatedText: responseResult.generatedText,
        finalText: responseResult.generatedText
      });
      await response.save();
      
      // Update last synced
      profile.lastSyncedAt = new Date();
      await profile.save();
    }
    
    res.json({ success: true, newReviews: newCount, totalFetched: reviews.length });
  } catch (error) {
    console.error('Sync error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;