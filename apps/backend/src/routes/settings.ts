import { Router, Response } from 'express';
import { z } from 'zod';
import { Organization, User } from '../models/index.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import { clearDashboardSampleData, seedDashboardSampleData } from '../services/sampleData.js';

const router = Router();

const updateSettingsSchema = z.object({
  organizationName: z.string().min(1).optional(),
  autoPost: z.boolean().optional(),
  responseLanguage: z.string().optional(),
  aiModel: z.string().optional(),
  customMessage: z.string().optional(),
  notificationsNewReviews: z.boolean().optional(),
  notificationsSentiment: z.boolean().optional()
});

const updateMeSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional()
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6)
});

const inviteMemberSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  department: z.string().min(1)
});

const updateMemberSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  department: z.string().min(1).optional(),
  role: z.enum(['ADMIN', 'MANAGER', 'MEMBER']).optional(),
  status: z.enum(['ACTIVE', 'INVITED', 'DISABLED']).optional()
});

const getEmailTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });
};

const createInviteToken = () => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 48); // 48 hours
  return { rawToken, hashedToken, expiresAt };
};
const getSuperAdminNotificationEmail = () => process.env.SUPER_ADMIN_NOTIFICATION_EMAIL || 'ravi.anand1090@gmail.com';
const ensureAdmin = (req: AuthRequest, res: Response) => {
  if (req.user?.role !== 'ADMIN') {
    res.status(403).json({ error: 'Only admins can manage sample data' });
    return false;
  }
  return true;
};

// Get organization settings
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const organization = await Organization.findById(req.user!.organizationId);
    const user = await User.findById(req.user!.id).select('name email role');
    
    res.json({
      organization: {
        name: organization?.name,
        autoPost: organization?.autoPost || false,
        responseLanguage: organization?.responseLanguage || 'auto',
        aiModel: (organization as any)?.aiModel || 'Claude 3.5 Sonnet (Recommended)',
        customMessage: (organization as any)?.customMessage || ''
      },
      user: {
        name: user?.name,
        email: user?.email,
        role: (user as any)?.role || 'MEMBER'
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
    if (data.aiModel) orgUpdate.aiModel = data.aiModel;
    if (data.customMessage !== undefined) orgUpdate.customMessage = data.customMessage;
    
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

// Update current user profile (name/email)
router.patch('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const data = updateMeSchema.parse(req.body);
    const user = await User.findById(req.user!.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (data.email) {
      const email = data.email.toLowerCase();
      const existing = await User.findOne({ email, _id: { $ne: user._id } });
      if (existing) {
        return res.status(400).json({ error: 'Email already in use' });
      }
      user.email = email;
    }
    if (data.name) user.name = data.name;
    await user.save();
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Change current user password
router.post('/change-password', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const data = changePasswordSchema.parse(req.body);
    const user = await User.findById(req.user!.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const isValid = await bcrypt.compare(data.currentPassword, user.passwordHash);
    if (!isValid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }
    user.passwordHash = await bcrypt.hash(data.newPassword, 10);
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Team members list
router.get('/team-members', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const members = await User.find({ organizationId: req.user!.organizationId })
      .select('name email role department status emailVerified inviteExpiresAt createdAt')
      .sort({ createdAt: 1 });
    res.json({ members });
  } catch (error) {
    console.error('Get team members error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Invite team member
router.post('/team-members', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const data = inviteMemberSchema.parse(req.body);
    const email = data.email.toLowerCase();
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'A user with this email already exists' });
    }

    const { rawToken, hashedToken, expiresAt } = createInviteToken();
    const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
    const member = new User({
      name: data.name,
      email,
      passwordHash,
      role: 'MEMBER',
      department: data.department,
      status: 'INVITED',
      organizationId: req.user!.organizationId,
      emailVerified: false,
      inviteToken: hashedToken,
      inviteExpiresAt: expiresAt,
      invitedBy: req.user!.id
    });
    await member.save();

    let invitationEmailSent = false;
    const transporter = getEmailTransporter();
    if (transporter) {
      const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@replyiq.click';
      const frontendUrl = process.env.FRONTEND_BASE_URL || 'http://localhost:5173';
      const superAdminEmail = getSuperAdminNotificationEmail();
      const verifyLink = `${frontendUrl}/accept-invite?token=${encodeURIComponent(rawToken)}`;
      try {
        await transporter.sendMail({
          from: fromAddress,
          to: member.email,
          bcc: superAdminEmail,
          subject: 'Verify and Join ReplyIQ',
          html: `
            <p>Hello ${member.name},</p>
            <p>You have been invited to join ReplyIQ as <strong>MEMBER</strong> in <strong>${data.department}</strong>.</p>
            <p>Please verify your invitation and set your password to activate your account.</p>
            <p><a href="${verifyLink}" style="display:inline-block;background:#4f80ff;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:6px;font-weight:600;">Verify & Join</a></p>
            <p>If the button does not work, use this link: <a href="${verifyLink}">${verifyLink}</a></p>
            <p>This invite expires in 48 hours.</p>
          `
        });
        invitationEmailSent = true;
      } catch (mailError) {
        console.warn('Invite email send failed:', mailError);
      }
    }

    res.status(201).json({
      invitationEmailSent,
      member: {
        _id: member._id,
        name: member.name,
        email: member.email,
        role: member.role,
        department: member.department,
        status: member.status,
        emailVerified: (member as any).emailVerified,
        inviteExpiresAt: (member as any).inviteExpiresAt,
        createdAt: member.createdAt
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Invite team member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Resend invite email (rotates token and expiry)
router.post('/team-members/:id/resend-invite', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const requester = await User.findById(req.user!.id);
    if (!requester) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const member = await User.findOne({ _id: req.params.id, organizationId: req.user!.organizationId });
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }
    if (member.status !== 'INVITED') {
      return res.status(400).json({ error: 'Only invited members can be re-invited' });
    }

    const { rawToken, hashedToken, expiresAt } = createInviteToken();
    (member as any).inviteToken = hashedToken;
    (member as any).inviteExpiresAt = expiresAt;
    await member.save();

    let invitationEmailSent = false;
    const transporter = getEmailTransporter();
    if (transporter) {
      const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@replyiq.click';
      const frontendUrl = process.env.FRONTEND_BASE_URL || 'http://localhost:5173';
      const superAdminEmail = getSuperAdminNotificationEmail();
      const verifyLink = `${frontendUrl}/accept-invite?token=${encodeURIComponent(rawToken)}`;
      try {
        await transporter.sendMail({
          from: fromAddress,
          to: member.email,
          bcc: superAdminEmail,
          subject: 'Verify and Join ReplyIQ',
          html: `
            <p>Hello ${member.name},</p>
            <p>Your invitation has been re-sent. Please verify your invitation to activate your account.</p>
            <p><a href="${verifyLink}" style="display:inline-block;background:#4f80ff;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:6px;font-weight:600;">Verify & Join</a></p>
            <p>If the button does not work, use this link: <a href="${verifyLink}">${verifyLink}</a></p>
            <p>This invite expires in 48 hours.</p>
          `
        });
        invitationEmailSent = true;
      } catch (mailError) {
        console.warn('Invite resend email failed:', mailError);
      }
    }

    res.json({ success: true, invitationEmailSent });
  } catch (error) {
    console.error('Resend invite error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update team member
router.patch('/team-members/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const requester = await User.findById(req.user!.id);
    if (!requester) {
      return res.status(403).json({ error: 'Access denied' });
    }
    const data = updateMemberSchema.parse(req.body);
    const member = await User.findOne({ _id: req.params.id, organizationId: req.user!.organizationId });
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    if (data.role && requester.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can change member role' });
    }
    if (data.role === 'ADMIN') {
      member.role = 'ADMIN';
    } else if (data.role) {
      member.role = data.role;
    }
    if (data.name) member.name = data.name;
    if (data.email) member.email = data.email.toLowerCase();
    if (data.department) member.department = data.department;
    if (data.status) member.status = data.status;
    await member.save();
    res.json({ member });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Update team member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete team member
router.delete('/team-members/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const requester = await User.findById(req.user!.id);
    if (!requester || requester.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can delete members' });
    }
    const member = await User.findOne({ _id: req.params.id, organizationId: req.user!.organizationId });
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }
    if (member.role === 'ADMIN') {
      const adminCount = await User.countDocuments({ organizationId: req.user!.organizationId, role: 'ADMIN' });
      if (adminCount <= 1) {
        return res.status(400).json({ error: 'At least one admin must remain' });
      }
    }
    await User.deleteOne({ _id: member._id });
    res.json({ success: true });
  } catch (error) {
    console.error('Delete team member error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Seed sample data for dashboard preview
router.post('/sample-data/seed', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!ensureAdmin(req, res)) return;
    const currentUser = await User.findById(req.user!.id).select('name email organizationId');
    if (!currentUser || !currentUser.organizationId) {
      return res.status(404).json({ error: 'User or organization not found' });
    }

    const inserted = await seedDashboardSampleData({
      organizationId: String(currentUser.organizationId),
      userId: String(currentUser._id),
      userName: currentUser.name,
      userEmail: currentUser.email
    });

    res.json({
      success: true,
      message: 'Sample data added successfully',
      inserted
    });
  } catch (error) {
    console.error('Seed sample data error:', error);
    res.status(500).json({ error: 'Unable to seed sample data' });
  }
});

// Clear previously seeded sample data
router.delete('/sample-data', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    if (!ensureAdmin(req, res)) return;
    const currentUser = await User.findById(req.user!.id).select('_id organizationId');
    if (!currentUser || !currentUser.organizationId) {
      return res.status(404).json({ error: 'User or organization not found' });
    }

    const deleted = await clearDashboardSampleData({
      organizationId: String(currentUser.organizationId),
      userId: String(currentUser._id)
    });

    res.json({
      success: true,
      message: 'Sample data cleared successfully',
      deleted
    });
  } catch (error) {
    console.error('Clear sample data error:', error);
    res.status(500).json({ error: 'Unable to clear sample data' });
  }
});

export default router;
