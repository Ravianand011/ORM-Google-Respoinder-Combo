import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-min-32-chars-long';
const FORCE_SUPER_ADMIN_EMAIL = 'ravi.anand1090@gmail.com';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    organizationId: string;
    role: string;
  };
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const token = authHeader.split(' ')[1];
    
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: string;
      email: string;
      organizationId: string;
      role: string;
    };
    
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    // Ensure super-admin account always has super-admin access.
    if (user.email.toLowerCase() === FORCE_SUPER_ADMIN_EMAIL && user.role !== 'SUPER_ADMIN') {
      user.role = 'SUPER_ADMIN';
      user.status = 'ACTIVE';
      await user.save();
    }
    
    req.user = {
      id: user._id.toString(),
      email: user.email,
      organizationId: user.organizationId.toString(),
      role: user.role
    };
    
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

export const adminOnly = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};