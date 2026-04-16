import { Router, Response } from 'express';
import { z } from 'zod';
import { Organization, User } from '../models/index.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

const updateSettingsSchema = z.object({
  organizationName: z.string().min(1).optional(),
  autoPost: z.boolean().optional(),
  responseLanguage: z.string().optional(),
  notificationsNewReviews: z.boolean().optional(),
  notificationsSentiment: z.boolean().optional()
});

// Get organization settings
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const organization = await Organization.findById(req.user!.organizationId);
    const user = await User.findById(req.user!.id).select('name email');
    
    res.json({
      organization: {
        name: organization?.name,
        autoPost: organization?.autoPost || false,
        responseLanguage: organization?.responseLanguage || 'auto'
      },
      user: {
        name: user?.name,
        email: user?.email
      },
      notifications: {
        newReviews: true, // Default values
        sentiment: true
      }
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update organization settings
router.patch('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const data = updateSettingsSchema.parse(req.body);
    
    // Update organization
    const orgUpdate: any = {};
    if (data.organizationName) orgUpdate.name = data.organizationName;
    if (data.autoPost !== undefined) orgUpdate.autoPost = data.autoPost;
    if (data.responseLanguage) orgUpdate.responseLanguage = data.responseLanguage;
    
    if (Object.keys(orgUpdate).length > 0) {
      await Organization.findByIdAndUpdate(req.user!.organizationId, orgUpdate);
    }
    
    // Update user name if provided
    if (data.organizationName) {
      // Could update user's organization name here if needed
    }
    
    res.json({ success: true, message: 'Settings updated' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
