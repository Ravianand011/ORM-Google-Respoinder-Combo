import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import https from 'https';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { User, Organization } from '../models/index.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-min-32-chars-long';

// Validation schemas
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  organizationName: z.string().min(1)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

const forgotPasswordSchema = z.object({
  email: z.string().email()
});

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(6)
});

const inviteVerifySchema = z.object({
  token: z.string().min(1),
  password: z.string().min(6),
  name: z.string().min(1).optional()
});

const mobileOtpStartSchema = z.object({
  phone: z.string().min(8).max(20),
  mode: z.enum(['login', 'register']).default('login'),
  name: z.string().min(1).optional(),
  organizationName: z.string().min(1).optional()
});

const mobileOtpVerifySchema = z.object({
  phone: z.string().min(8).max(20),
  otp: z.string().length(6),
  mode: z.enum(['login', 'register']).default('login'),
  name: z.string().min(1).optional(),
  organizationName: z.string().min(1).optional()
});

const randomPassword = () => crypto.randomBytes(12).toString('hex');
const normalizePhone = (value: string) => value.replace(/[^\d+]/g, '');
const toPhoneEmail = (phone: string) => `phone_${phone.replace(/[^\d]/g, '')}@replyiq.local`;

type OtpEntry = {
  code: string;
  expiresAt: number;
  mode: 'login' | 'register';
  name?: string;
  organizationName?: string;
};
const mobileOtpStore = new Map<string, OtpEntry>();

const getPublicBaseUrl = () => process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
const getFrontendBaseUrl = () => process.env.FRONTEND_BASE_URL || 'http://localhost:5173';
const getSuperAdminNotificationEmail = () => process.env.SUPER_ADMIN_NOTIFICATION_EMAIL || 'ravi.anand1090@gmail.com';

const createTokenForUser = (user: any) => {
  return jwt.sign(
    { id: user._id, email: user.email, organizationId: user.organizationId, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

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

const postFormUrlEncoded = async (url: string, data: Record<string, string>) => {
  const body = new URLSearchParams(data).toString();
  return new Promise<any>((resolve, reject) => {
    const req = https.request(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(body)
        }
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(raw || '{}'));
          } catch (err) {
            reject(new Error(`Invalid JSON response from ${url}`));
          }
        });
      }
    );
    req.on('error', reject);
    req.write(body);
    req.end();
  });
};

const getJsonWithBearer = async (url: string, token: string) => {
  return new Promise<any>((resolve, reject) => {
    const req = https.request(
      url,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(raw || '{}'));
          } catch (err) {
            reject(new Error(`Invalid JSON response from ${url}`));
          }
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
};

// Register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const data = registerSchema.parse(req.body);
    
    // Check if user exists
    const existingUser = await User.findOne({ email: data.email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    
    // Create organization first (without ownerId initially)
    const organization = new Organization({
      name: data.organizationName,
      ownerId: null
    });
    await organization.save();
    
    // Create user with organizationId
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = new User({
      email: data.email.toLowerCase(),
      passwordHash,
      name: data.name,
      role: 'ADMIN',
      organizationId: organization._id,
      emailVerified: true
    });
    await user.save();
    
    // Update organization with ownerId
    organization.ownerId = user._id;
    await organization.save();
    
    // Generate token
    const token = createTokenForUser(user);

    // Best-effort signup notifications: to new admin and super admin.
    const transporter = getEmailTransporter();
    if (transporter) {
      const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@replyiq.click';
      const superAdminEmail = getSuperAdminNotificationEmail();
      try {
        await transporter.sendMail({
          from: fromAddress,
          to: user.email,
          bcc: superAdminEmail,
          subject: 'ReplyIQ account created successfully',
          html: `
            <p>Hello ${user.name},</p>
            <p>Your ReplyIQ account has been created successfully.</p>
            <p>Organization: <strong>${organization.name}</strong></p>
            <p>Role assigned: <strong>${user.role}</strong></p>
          `
        });
      } catch (mailError) {
        console.warn('Signup confirmation email send failed:', mailError);
      }
    }
    
    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: user.organizationId
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Register error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const data = loginSchema.parse(req.body);
    
    const user = await User.findOne({ email: data.email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const isValid = await bcrypt.compare(data.password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = createTokenForUser(user);
    
    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: user.organizationId
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start mobile OTP flow
router.post('/mobile-otp/start', async (req: Request, res: Response) => {
  try {
    const data = mobileOtpStartSchema.parse(req.body);
    const phone = normalizePhone(data.phone);
    if (!/^\+?\d{8,15}$/.test(phone)) {
      return res.status(400).json({ error: 'Invalid phone number format' });
    }

    if (data.mode === 'login') {
      const user = await User.findOne({ phone });
      if (!user) {
        return res.status(404).json({ error: 'No account found with this mobile number' });
      }
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    mobileOtpStore.set(phone, {
      code,
      expiresAt: Date.now() + 1000 * 60 * 5,
      mode: data.mode,
      name: data.name,
      organizationName: data.organizationName
    });

    // Placeholder until SMS provider is integrated.
    console.log(`OTP for ${phone}: ${code}`);

    const payload: Record<string, any> = {
      message: 'OTP sent successfully',
      expiresInSeconds: 300
    };
    if (process.env.MOBILE_OTP_DEV_MODE === 'true') {
      payload.devOtp = code;
    }
    res.json(payload);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Mobile OTP start error:', error);
    res.status(500).json({ error: 'Unable to start mobile OTP flow' });
  }
});

// Verify mobile OTP and login/register
router.post('/mobile-otp/verify', async (req: Request, res: Response) => {
  try {
    const data = mobileOtpVerifySchema.parse(req.body);
    const phone = normalizePhone(data.phone);
    const entry = mobileOtpStore.get(phone);
    if (!entry || entry.mode !== data.mode || entry.expiresAt < Date.now() || entry.code !== data.otp) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }
    mobileOtpStore.delete(phone);

    let user = await User.findOne({ phone });
    if (!user && data.mode === 'register') {
      const name = data.name || entry.name || `User ${phone.slice(-4)}`;
      const organizationName = data.organizationName || entry.organizationName || `${name}'s Business`;

      const organization = new Organization({
        name: organizationName,
        ownerId: null
      });
      await organization.save();

      const passwordHash = await bcrypt.hash(randomPassword(), 10);
      user = new User({
        email: toPhoneEmail(phone),
        phone,
        passwordHash,
        name,
        role: 'ADMIN',
        organizationId: organization._id,
        emailVerified: true
      });
      await user.save();
      organization.ownerId = user._id;
      await organization.save();
    }

    if (!user) {
      return res.status(404).json({ error: 'No account found with this mobile number' });
    }

    const token = createTokenForUser(user);
    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        organizationId: user.organizationId
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Mobile OTP verify error:', error);
    res.status(500).json({ error: 'Unable to verify OTP' });
  }
});

// Get current user
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user!.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ user });
  } catch (error) {
    console.error('Me error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start Google OAuth flow
router.get('/google/start', async (req: Request, res: Response) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const redirectUri = `${getPublicBaseUrl()}/api/auth/google/callback`;
    if (!clientId) {
      return res.status(400).json({ error: 'Google OAuth is not configured' });
    }

    const state = typeof req.query.mode === 'string' ? req.query.mode : 'login';
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', clientId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile');
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    authUrl.searchParams.set('state', state);

    res.redirect(authUrl.toString());
  } catch (error) {
    console.error('Google start error:', error);
    res.status(500).json({ error: 'Unable to start Google login' });
  }
});

// Google OAuth callback
router.get('/google/callback', async (req: Request, res: Response) => {
  try {
    const code = req.query.code as string | undefined;
    const state = typeof req.query.state === 'string' ? req.query.state : 'login';
    if (!code) return res.status(400).send('Missing code');

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = `${getPublicBaseUrl()}/api/auth/google/callback`;
    if (!clientId || !clientSecret) {
      return res.status(400).send('Google OAuth not configured');
    }

    const tokenResponse = await postFormUrlEncoded(
      'https://oauth2.googleapis.com/token',
      {
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      }
    );

    const idToken = tokenResponse?.id_token as string | undefined;
    if (!idToken) return res.status(400).send('Google token exchange failed');

    const userInfo = await getJsonWithBearer('https://www.googleapis.com/oauth2/v3/userinfo', tokenResponse.access_token);
    const googleEmail = String(userInfo?.email || '').toLowerCase();
    const googleName = String(userInfo?.name || 'ReplyIQ User');
    if (!googleEmail) return res.status(400).send('Google email unavailable');

    let user = await User.findOne({ email: googleEmail });
    if (!user) {
      const organization = new Organization({
        name: `${googleName}'s Business`,
        ownerId: null
      });
      await organization.save();

      const passwordHash = await bcrypt.hash(randomPassword(), 10);
      user = new User({
        email: googleEmail,
        passwordHash,
        name: googleName,
        role: 'ADMIN',
        organizationId: organization._id,
        emailVerified: true
      });
      await user.save();

      organization.ownerId = user._id;
      await organization.save();
    }

    const token = createTokenForUser(user);
    const safeUser = encodeURIComponent(
      JSON.stringify({
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: user.organizationId
      })
    );
    const redirectTo = `${getFrontendBaseUrl()}/login?googleAuth=success&token=${encodeURIComponent(token)}&user=${safeUser}&mode=${encodeURIComponent(state)}`;
    res.redirect(redirectTo);
  } catch (error) {
    console.error('Google callback error:', error);
    res.status(500).send('Google login failed');
  }
});

// Forgot password (send reset email)
router.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const data = forgotPasswordSchema.parse(req.body);
    const user = await User.findOne({ email: data.email.toLowerCase() });

    if (!user) {
      return res.json({ message: 'If this email exists, a reset link has been sent.' });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpiresAt = new Date(Date.now() + 1000 * 60 * 30);
    await user.save();

    const resetLink = `${getFrontendBaseUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
    const transporter = getEmailTransporter();

    if (transporter) {
      const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@replyiq.click';
      try {
        await transporter.sendMail({
          from: fromAddress,
          to: user.email,
          subject: 'ReplyIQ Password Reset',
          html: `<p>Hello ${user.name},</p><p>Click the link below to reset your password:</p><p><a href="${resetLink}">${resetLink}</a></p><p>This link expires in 30 minutes.</p>`
        });
      } catch (mailError) {
        console.warn('Password reset email send failed:', mailError);
      }
    } else {
      console.warn(`⚠️ SMTP not configured. Reset link for ${user.email}: ${resetLink}`);
    }

    res.json({ message: 'If this email exists, a reset link has been sent.' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Unable to process forgot password request' });
  }
});

// Reset password
router.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const data = resetPasswordSchema.parse(req.body);
    const hashedToken = crypto.createHash('sha256').update(data.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpiresAt: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    user.passwordHash = await bcrypt.hash(data.password, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpiresAt = null;
    await user.save();

    // Send best-effort confirmation email after successful password reset.
    const transporter = getEmailTransporter();
    if (transporter) {
      const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@replyiq.click';
      try {
        await transporter.sendMail({
          from: fromAddress,
          to: user.email,
          subject: 'ReplyIQ Password Reset Successful',
          html: `
            <p>Hello ${user.name},</p>
            <p>Your ReplyIQ account password has been reset successfully.</p>
            <p>If you did not perform this action, please contact support immediately.</p>
          `
        });
      } catch (mailError) {
        console.warn('Password reset confirmation email send failed:', mailError);
      }
    }

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Unable to reset password' });
  }
});

// Validate invite token before showing accept-invite form
router.get('/invite/validate', async (req: Request, res: Response) => {
  try {
    const token = typeof req.query.token === 'string' ? req.query.token : '';
    if (!token) {
      return res.status(400).json({ valid: false, error: 'Invite token is required' });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      inviteToken: hashedToken,
      inviteExpiresAt: { $gt: new Date() },
      status: 'INVITED'
    }).select('email name role inviteExpiresAt organizationId');

    if (!user) {
      return res.status(400).json({ valid: false, error: 'Invalid or expired invite token' });
    }

    const organization = await Organization.findById((user as any).organizationId).select('name');
    res.json({
      valid: true,
      invite: {
        email: user.email,
        name: user.name,
        role: user.role,
        organizationName: organization?.name || 'ReplyIQ',
        expiresAt: (user as any).inviteExpiresAt
      }
    });
  } catch (error) {
    console.error('Invite validate error:', error);
    res.status(500).json({ valid: false, error: 'Unable to validate invite token' });
  }
});

// Verify invite and activate invited team member account
router.post('/invite/verify', async (req: Request, res: Response) => {
  try {
    const data = inviteVerifySchema.parse(req.body);
    const hashedToken = crypto.createHash('sha256').update(data.token).digest('hex');
    const user = await User.findOne({
      inviteToken: hashedToken,
      inviteExpiresAt: { $gt: new Date() },
      status: 'INVITED'
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired invite token' });
    }

    user.passwordHash = await bcrypt.hash(data.password, 10);
    if (data.name) user.name = data.name.trim();
    user.status = 'ACTIVE';
    (user as any).emailVerified = true;
    (user as any).inviteToken = null;
    (user as any).inviteExpiresAt = null;
    await user.save();

    const token = createTokenForUser(user);
    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: user.organizationId
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error('Invite verify error:', error);
    res.status(500).json({ error: 'Unable to verify invite' });
  }
});

export default router;