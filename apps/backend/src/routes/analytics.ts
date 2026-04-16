import { Router, Response } from 'express';
import { Review, Profile, Organization } from '../models/index.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const range = (req.query.range as string) || '7d';
    let days = 7;
    if (range === '30d') days = 30;
    if (range === '90d') days = 90;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    // Get profiles for org
    const profiles = await Profile.find({ organizationId: req.user!.organizationId });
    const profileIds = profiles.map(p => p._id);
    const profileMap = new Map(profiles.map(p => [p._id.toString(), p]));
    
    // Base query
    const baseQuery: any = {
      profileId: { $in: profileIds },
      createdAt: { $gte: startDate }
    };
    
    // Get reviews
    const reviews = await Review.find(baseQuery);
    
    // Calculate stats
    const totalReviews = reviews.length;
    const avgRating = totalReviews > 0 
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews 
      : 0;
    
    // Sentiment breakdown
    const sentimentBreakdown = {
      positive: reviews.filter(r => r.sentiment === 'POSITIVE').length,
      neutral: reviews.filter(r => r.sentiment === 'NEUTRAL').length,
      negative: reviews.filter(r => r.sentiment === 'NEGATIVE').length
    };
    
    // Response rate
    const responded = reviews.filter(r => r.status === 'RESPONDED').length;
    const responseRate = totalReviews > 0 ? (responded / totalReviews) * 100 : 0;
    
    // Reviews by day
    const reviewsByDay: { [key: string]: number } = {};
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const key = date.toISOString().split('T')[0];
      reviewsByDay[key] = 0;
    }
    reviews.forEach(r => {
      const key = r.createdAt.toISOString().split('T')[0];
      if (reviewsByDay[key] !== undefined) {
        reviewsByDay[key]++;
      }
    });
    
    const reviewsByDayArray = Object.entries(reviewsByDay).map(([date, count]) => ({
      date,
      count
    }));
    
    // Top profiles
    const profileStats: { [key: string]: { total: number; ratingSum: number } } = {};
    reviews.forEach(r => {
      const pid = r.profileId.toString();
      if (!profileStats[pid]) {
        profileStats[pid] = { total: 0, ratingSum: 0 };
      }
      profileStats[pid].total++;
      profileStats[pid].ratingSum += r.rating;
    });
    
    const topProfiles = Object.entries(profileStats).map(([profileId, stats]) => {
      const profile = profileMap.get(profileId);
      return {
        profileName: profile?.profileName || 'Unknown',
        avgRating: stats.ratingSum / stats.total,
        reviewCount: stats.total
      };
    }).sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 5);
    
    res.json({
      totalReviews,
      avgRating: Math.round(avgRating * 10) / 10,
      sentimentBreakdown,
      responseRate: Math.round(responseRate),
      reviewsByDay: reviewsByDayArray,
      topProfiles
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;