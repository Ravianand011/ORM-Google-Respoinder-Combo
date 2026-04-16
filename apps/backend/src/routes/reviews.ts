import { Router, Response } from 'express';
import { Review, Response as ReviewResponse, Profile } from '../models/index.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';
import { analyzeSentiment, generateResponse } from '../services/ai.js';

const router = Router();

// Get reviews with pagination
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const status = req.query.status as string;
    const profileId = req.query.profileId as string;
    
    // Get profiles for org
    const profiles = await Profile.find({ organizationId: req.user!.organizationId });
    const profileIds = profiles.map(p => p._id);
    
    const query: any = { profileId: { $in: profileIds } };
    if (status) query.status = status;
    if (profileId) query.profileId = profileId;
    
    const skip = (page - 1) * limit;
    
    const [reviews, total] = await Promise.all([
      Review.find(query)
        .populate('profileId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments(query)
    ]);
    
    res.json({
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single review
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const review = await Review.findById(req.params.id).populate('profileId');
    
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    
    // Check access
    const profile = await Profile.findById(review.profileId);
    if (profile?.organizationId.toString() !== req.user!.organizationId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Get response
    const response = await ReviewResponse.findOne({ reviewId: review._id });
    
    res.json({ review, response });
  } catch (error) {
    console.error('Get review error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update review status (respond)
router.patch('/:id/respond', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { finalText } = req.body;
    
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    
    // Check access
    const profile = await Profile.findById(review.profileId);
    if (profile?.organizationId.toString() !== req.user!.organizationId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Update or create response
    let response = await ReviewResponse.findOne({ reviewId: review._id });
    if (response) {
      response.finalText = finalText;
      response.approvedByUserId = req.user!.id as any;
      await response.save();
    } else {
      response = new ReviewResponse({
        reviewId: review._id,
        generatedText: '',
        finalText,
        approvedByUserId: req.user!.id as any
      });
      await response.save();
    }
    
    // Update review status
    review.status = 'RESPONDED';
    await review.save();
    
    res.json({ review, response });
  } catch (error) {
    console.error('Respond error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Ignore review
router.patch('/:id/ignore', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    
    // Check access
    const profile = await Profile.findById(review.profileId);
    if (profile?.organizationId.toString() !== req.user!.organizationId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    review.status = 'IGNORED';
    await review.save();
    
    res.json({ review });
  } catch (error) {
    console.error('Ignore error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a review (for demo/testing)
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { profileId, externalReviewId, reviewerName, reviewText, rating, postedAt } = req.body;
    
    const profile = await Profile.findOne({
      _id: profileId,
      organizationId: req.user!.organizationId
    });
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    const review = new Review({
      profileId: profile._id,
      externalReviewId: externalReviewId || `manual-${Date.now()}`,
      reviewerName,
      reviewText,
      rating,
      postedAt: postedAt ? new Date(postedAt) : new Date(),
      status: 'PENDING'
    });
    await review.save();
    
    // Analyze sentiment
    const sentimentResult = await analyzeSentiment(reviewText);
    review.sentiment = sentimentResult.sentiment;
    review.sentimentScore = sentimentResult.score;
    await review.save();
    
    // Generate AI response
    const responseResult = await generateResponse(
      profile.profileName,
      reviewerName,
      rating,
      reviewText,
      sentimentResult.sentiment
    );
    
    const response = new ReviewResponse({
      reviewId: review._id,
      generatedText: responseResult.generatedText,
      finalText: responseResult.generatedText
    });
    await response.save();
    
    res.json({ review, response });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;