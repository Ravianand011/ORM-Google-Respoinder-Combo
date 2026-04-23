import { useState, useEffect, useMemo, useRef } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { FiBell, FiStar } from 'react-icons/fi';
import {
  Eye,
  EyeOff,
  Phone,
  RefreshCw,
  CreditCard,
  User,
  Building2,
  Bell,
  Moon,
  LogOut
} from 'lucide-react';
import AIChatbot from './components/ai-chatbot';

// ==================== API ====================
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('replyiq-auth');
  if (token) {
    const parsed = JSON.parse(token);
    if (parsed.state?.token) {
      config.headers.Authorization = `Bearer ${parsed.state.token}`;
    }
  }
  return config;
});

// Auth API
const login = async (data: { email: string; password: string }) => {
  const res = await api.post('/auth/login', data);
  return res.data;
};

const forgotPassword = async (data: { email: string }) => {
  const res = await api.post('/auth/forgot-password', data);
  return res.data;
};

const resetPassword = async (data: { token: string; password: string }) => {
  const res = await api.post('/auth/reset-password', data);
  return res.data;
};

const register = async (data: { email: string; password: string; name: string; organizationName: string }) => {
  const res = await api.post('/auth/register', data);
  return res.data;
};

// Profiles API
const getProfiles = async () => {
  const res = await api.get('/profiles');
  return res.data;
};

const addProfile = async (data: any) => {
  const res = await api.post('/profiles', data);
  return res.data;
};

const updateProfile = async ({ id, data }: { id: string; data: any }) => {
  const res = await api.patch(`/profiles/${id}`, data);
  return res.data;
};

const deleteProfile = async (id: string) => {
  const res = await api.delete(`/profiles/${id}`);
  return res.data;
};

// Reviews API
const getReviews = async (params?: { page?: number; limit?: number; status?: string; profileId?: string }) => {
  const res = await api.get('/reviews', { params });
  return res.data;
};

const respondReview = async ({ id, finalText }: { id: string; finalText: string }) => {
  const res = await api.patch(`/reviews/${id}/respond`, { finalText });
  return res.data;
};

const ignoreReview = async (id: string) => {
  const res = await api.patch(`/reviews/${id}/ignore`);
  return res.data;
};

// Analytics API
const getAnalytics = async (range: string = '7d') => {
  const res = await api.get('/analytics', { params: { range } });
  return res.data;
};

// Notifications API
const getNotifications = async () => {
  const res = await api.get('/notifications');
  return res.data;
};

const markAsRead = async (id: string) => {
  const res = await api.patch(`/notifications/${id}/read`);
  return res.data;
};

const markAllAsRead = async () => {
  const res = await api.patch('/notifications/read-all');
  return res.data;
};

// Settings API
const getSettings = async () => {
  const res = await api.get('/settings');
  return res.data;
};

const updateSettings = async (data: any) => {
  const res = await api.patch('/settings', data);
  return res.data;
};

// ==================== AUTH ====================
// useAuth is defined inline in App component for direct access

// ==================== COMPONENTS ====================

// Icons as SVG
const Icons = {
  Dashboard: () => <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18"><path d="M2 11h7V2H2v9zm0 7h7v-5H2v5zm9 0h7v-9h-7v9zm0-16v5h7V2h-7z"/></svg>,
  Reviews: () => <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18"><path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v7a2 2 0 01-2 2H6l-4 4V5z"/></svg>,
  Profiles: () => <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18"><path d="M10 2a8 8 0 100 16A8 8 0 0010 2zm0 14a6 6 0 110-12 6 6 0 010 12zm-1-5h2v2H9v-2zm0-6h2v4H9V5z"/></svg>,
  Analytics: () => <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18"><path d="M2 16l4-8 4 4 3-6 5 10H2z"/></svg>,
  Notifications: () => <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zm0 16a2 2 0 01-2-2h4a2 2 0 01-2 2z"/></svg>,
  Settings: () => <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18"><path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.532 1.532 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"/></svg>,
  Search: () => <svg viewBox="0 0 16 16" fill="none" width="14" height="14"><circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5"/><path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  Chevron: () => <svg viewBox="0 0 12 12" fill="none" width="12" height="12"><path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>,
  Dots: () => <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15"><path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"/></svg>,
};

// Star Rating
const StarRating = ({ rating, size = 11 }: { rating: number; size?: number }) => (
  <div style={{ display: 'flex', gap: '1px' }}>
    {[1, 2, 3, 4, 5].map((star) => (
      <FiStar
        key={star}
        size={size}
        style={{ color: star <= rating ? '#f5bb3a' : '#4d5f82', fill: star <= rating ? '#f5bb3a' : 'none' }}
      />
    ))}
  </div>
);

// Portal Icon
const PortalIcon = ({ portal, size = 36 }: { portal: string; size?: number }) => {
  const icons: Record<string, string> = {
    'GOOGLE_MY_BUSINESS': '🔵',
    'GOOGLE_MAPS': '🗺️',
    'YELP': '⭐',
    'ZOMATO': '🍽️',
  };
  const colors: Record<string, string> = {
    'GOOGLE_MY_BUSINESS': 'rgba(66,133,244,0.15)',
    'GOOGLE_MAPS': 'rgba(66,133,244,0.15)',
    'YELP': 'rgba(255,45,85,0.12)',
    'ZOMATO': 'rgba(224,58,46,0.12)',
  };
  return (
    <div style={{
      width: size, height: size, borderRadius: '9px',
      background: colors[portal] || 'rgba(66,133,244,0.15)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.44
    }}>
      {icons[portal] || '🔵'}
    </div>
  );
};

// Badge
const Badge = ({ type, children }: { type: string; children: React.ReactNode }) => {
  const styles: Record<string, any> = {
    'positive': { bg: 'rgba(32,217,160,0.10)', color: '#20d9a0' },
    'negative': { bg: 'rgba(244,102,92,0.10)', color: '#f4665c' },
    'neutral': { bg: 'rgba(245,187,58,0.10)', color: '#f5bb3a' },
    'pending': { bg: 'rgba(79,128,255,0.12)', color: '#4f80ff' },
    'responded': { bg: 'rgba(32,217,160,0.08)', color: '#20d9a0' },
    'ignored': { bg: 'rgba(255,255,255,0.05)', color: '#8394b8' },
    'auto': { bg: 'rgba(155,111,255,0.12)', color: '#b48fff' },
  };
  const s = styles[type] || styles.pending;
  return (
    <span style={{
      fontSize: '10.5px', fontWeight: 600, padding: '2px 8px', borderRadius: '6px',
      background: s.bg, color: s.color
    }}>
      {children}
    </span>
  );
};

// Toggle
const Toggle = ({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) => (
  <div 
    className={`toggle ${on ? 'on' : ''}`} 
    onClick={() => onChange(!on)}
    style={{
      width: 38, height: 22, background: '#18213f', borderRadius: 11,
      position: 'relative', cursor: 'pointer', transition: 'background .2s',
      flexShrink: 0
    }}
  >
    <div style={{
      content: '""', position: 'absolute', top: 3, left: 3,
      width: 16, height: 16, background: '#fff', borderRadius: '50%',
      transition: 'transform .2s', transform: on ? 'translateX(16px)' : 'translateX(0)'
    }} />
  </div>
);

const GoogleGIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
    <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
    <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-2.048.86-3.252 0-6.018-2.195-7.001-5.143H0v2.332C1.482 15.983 5.002 18 9 18z"/>
    <path fill="#FBBC05" d="M1.999 10.274A5.405 5.405 0 0 1 1.645 9c0-.449.076-.88.354-1.274V5.394H-.001A8.96 8.96 0 0 0 0 9c0 1.448.348 2.816.999 4z"/>
    <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.002 0 1.482 2.017 0 5.394l2.999 2.332C3.982 5.775 6.748 3.58 9 3.58z"/>
  </svg>
);

function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  required = true,
  minLength,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  required?: boolean;
  minLength?: number;
}) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8394b8', marginBottom: 6 }}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          style={{ width: '100%', padding: '12px 42px 12px 16px', borderRadius: 8, background: '#121935', border: '1px solid rgba(255,255,255,0.07)', color: '#dde6f8', fontSize: 14, outline: 'none' }}
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#8394b8', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          aria-label="Toggle password visibility"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

type OtpStep = 'phone' | 'otp';

function PhoneOtpModal({
  isOpen,
  onClose,
  onVerified,
}: {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (phone: string) => void;
}) {
  const [step, setStep] = useState<OtpStep>('phone');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(30);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (!isOpen) return;
    setStep('phone');
    setPhone('');
    setOtp(['', '', '', '', '', '']);
    setCountdown(30);
  }, [isOpen]);

  useEffect(() => {
    if (step !== 'otp' || countdown <= 0) return;
    const timer = window.setInterval(() => setCountdown((prev) => prev - 1), 1000);
    return () => window.clearInterval(timer);
  }, [step, countdown]);

  if (!isOpen) return null;

  const maskedPhone = `${countryCode} XXXXXX${phone.slice(-4)}`;

  const handleSendOtp = () => {
    if (!/^\d{10,15}$/.test(phone)) {
      toast.error('Enter a valid phone number');
      return;
    }
    // TODO: integrate Firebase/Supabase phone auth send OTP here.
    setStep('otp');
    setCountdown(30);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['','','','','',''];
    pasted.split('').forEach((digit, idx) => { next[idx] = digit; });
    setOtp(next);
    otpRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = () => {
    if (otp.join('').length !== 6) {
      toast.error('Please enter the 6-digit OTP');
      return;
    }
    // TODO: integrate Firebase/Supabase OTP verify here.
    onVerified(`${countryCode} ${phone}`);
    onClose();
  };

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={{ ...modalStyle, width: 420, maxWidth: '95vw' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 600, color: '#dde6f8' }}>
            {step === 'phone' ? 'Enter Your Mobile Number' : 'Enter Verification Code'}
          </div>
          <button onClick={onClose} style={modalCloseStyle} aria-label="Close OTP modal">✕</button>
        </div>
        {step === 'phone' ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: 8, marginBottom: 14 }}>
              <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)} style={inputStyle}>
                <option value="+91">+91</option>
                <option value="+1">+1</option>
                <option value="+44">+44</option>
                <option value="+971">+971</option>
                <option value="+65">+65</option>
              </select>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                type="tel"
                placeholder="9876543210"
                style={inputStyle}
              />
            </div>
            <button onClick={handleSendOtp} style={{ ...primaryBtnStyle, width: '100%' }}>Send OTP</button>
            <div style={{ marginTop: 8, fontSize: 12, color: '#4d5f82' }}>We'll send a 6-digit OTP to this number</div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 12, color: '#8394b8', marginBottom: 12 }}>
              OTP sent to {maskedPhone} · <button onClick={() => setStep('phone')} style={{ background: 'none', border: 'none', color: '#4f80ff', cursor: 'pointer' }}>Edit</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => { otpRefs.current[idx] = el; }}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  maxLength={1}
                  style={{ width: 42, height: 48, textAlign: 'center', fontSize: 20, borderRadius: 8, background: '#121935', border: '1px solid rgba(255,255,255,0.12)', color: '#dde6f8', outline: 'none' }}
                />
              ))}
            </div>
            <button onClick={handleVerify} style={{ ...primaryBtnStyle, width: '100%' }}>Verify & Continue</button>
            <div style={{ marginTop: 10, fontSize: 12, color: '#8394b8' }}>
              {countdown > 0 ? `Didn't receive it? Resend in ${countdown}s` : (
                <button onClick={handleSendOtp} style={{ background: 'none', border: 'none', color: '#4f80ff', cursor: 'pointer' }}>Didn't receive it? Resend OTP</button>
              )}
            </div>
            <button onClick={() => setStep('phone')} style={{ marginTop: 8, background: 'none', border: 'none', color: '#8394b8', cursor: 'pointer', padding: 0 }}>← Change Number</button>
          </>
        )}
      </div>
    </div>
  );
}

// ==================== SCREENS ====================

// Login Screen
function LoginScreen({ onLogin }: { onLogin: (token: string, user: any) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const googleAuth = params.get('googleAuth');
    const token = params.get('token');
    const userRaw = params.get('user');
    if (googleAuth === 'success' && token && userRaw) {
      try {
        const parsedUser = JSON.parse(decodeURIComponent(userRaw));
        onLogin(token, parsedUser);
        toast.success('Signed in with Google');
        navigate('/');
      } catch (err) {
        toast.error('Google login response was invalid');
      }
    }
  }, [navigate, onLogin]);

  const handleGoogleSignIn = async () => {
    window.location.href = `${API_BASE_URL}/auth/google/start?mode=login`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await login({ email, password });
      onLogin(result.token, result.user);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerified = (phoneValue: string) => {
    toast.success('Mobile verification successful');
    onLogin('otp-demo-token', { name: 'OTP User', email: phoneValue, organizationName: 'Your Business' });
    navigate('/');
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#07091a', padding: 20
    }}>
      <div style={{
        width: '100%', maxWidth: 420, background: '#0d1228', borderRadius: 16,
        padding: 40, border: '1px solid rgba(255,255,255,0.07)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48, background: 'linear-gradient(135deg, #4f80ff, #7c6fff)',
            borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Sora', sans-serif", fontSize: 20, fontWeight: 700, color: '#fff', margin: '0 auto 16px'
          }}>R</div>
          <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: 24, fontWeight: 700, color: '#dde6f8', marginBottom: 8 }}>
            Reply<span style={{ color: '#4f80ff' }}>IQ</span>
          </h1>
          <p style={{ color: '#8394b8', fontSize: 14 }}>Sign in to your account</p>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          aria-label="Continue with Google"
          style={{ width: '100%', height: 44, borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)', background: '#f8f9fb', color: '#141a2d', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontWeight: 600, cursor: 'pointer', marginBottom: 10 }}
        >
          <GoogleGIcon />
          Continue with Google
        </button>
        <button
          type="button"
          onClick={() => setOtpOpen(true)}
          aria-label="Continue with Mobile OTP"
          style={{ width: '100%', height: 44, borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#dde6f8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontWeight: 600, cursor: 'pointer', marginBottom: 14 }}
        >
          <Phone size={18} />
          Continue with Mobile OTP
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.10)' }} />
          <span style={{ fontSize: 12, color: '#8394b8' }}>or continue with email</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.10)' }} />
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8394b8', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.5px' }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
              style={{
                width: '100%', padding: '12px 16px', borderRadius: 8, background: '#121935',
                border: '1px solid rgba(255,255,255,0.07)', color: '#dde6f8', fontSize: 14,
                outline: 'none'
              }}
            />
          </div>
          <div style={{ marginBottom: 8 }}>
            <PasswordField
              label="Password"
              value={password}
              onChange={setPassword}
              placeholder="••••••••"
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 18 }}>
            <button
              type="button"
              onClick={() => navigate('/forgot-password')}
              style={{ fontSize: 12, color: '#4f80ff', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              Forgot Password?
            </button>
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '12px', borderRadius: 8, background: '#4f80ff',
              border: 'none', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, color: '#8394b8', fontSize: 13 }}>
          Don't have an account?{' '}
          <span 
            onClick={() => navigate('/register')} 
            style={{ color: '#4f80ff', cursor: 'pointer' }}
          >
            Sign up
          </span>
        </p>
      </div>
      <PhoneOtpModal isOpen={otpOpen} onClose={() => setOtpOpen(false)} onVerified={handleOtpVerified} />
    </div>
  );
}

// Register Screen
function RegisterScreen({ onLogin }: { onLogin: (token: string, user: any) => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    window.location.href = `${API_BASE_URL}/auth/google/start?mode=register`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const result = await register({ name, email, password, organizationName: orgName });
      onLogin(result.token, result.user);
      toast.success('Account created!');
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerified = (phoneValue: string) => {
    toast.success('Mobile verification successful');
    onLogin('otp-demo-token', { name: 'OTP User', email: phoneValue, organizationName: orgName || 'Your Business' });
    navigate('/');
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#07091a', padding: 20
    }}>
      <div style={{
        width: '100%', maxWidth: 420, background: '#0d1228', borderRadius: 16,
        padding: 40, border: '1px solid rgba(255,255,255,0.07)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48, background: 'linear-gradient(135deg, #4f80ff, #7c6fff)',
            borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Sora', sans-serif", fontSize: 20, fontWeight: 700, color: '#fff', margin: '0 auto 16px'
          }}>R</div>
          <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: 24, fontWeight: 700, color: '#dde6f8', marginBottom: 8 }}>
            Create Account
          </h1>
          <p style={{ color: '#8394b8', fontSize: 14 }}>Start automating your reviews</p>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          aria-label="Continue with Google"
          style={{ width: '100%', height: 44, borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)', background: '#f8f9fb', color: '#141a2d', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontWeight: 600, cursor: 'pointer', marginBottom: 10 }}
        >
          <GoogleGIcon />
          Continue with Google
        </button>
        <button
          type="button"
          onClick={() => setOtpOpen(true)}
          aria-label="Continue with Mobile OTP"
          style={{ width: '100%', height: 44, borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)', background: 'transparent', color: '#dde6f8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontWeight: 600, cursor: 'pointer', marginBottom: 14 }}
        >
          <Phone size={18} />
          Continue with Mobile OTP
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.10)' }} />
          <span style={{ fontSize: 12, color: '#8394b8' }}>or continue with email</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.10)' }} />
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8394b8', marginBottom: 6 }}>Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
              style={{ width: '100%', padding: '12px 16px', borderRadius: 8, background: '#121935', border: '1px solid rgba(255,255,255,0.07)', color: '#dde6f8', fontSize: 14, outline: 'none' }}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8394b8', marginBottom: 6 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
              style={{ width: '100%', padding: '12px 16px', borderRadius: 8, background: '#121935', border: '1px solid rgba(255,255,255,0.07)', color: '#dde6f8', fontSize: 14, outline: 'none' }}
            />
          </div>
          <PasswordField
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="Min 6 characters"
            minLength={6}
          />
          <PasswordField
            label="Confirm Password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="Confirm password"
            minLength={6}
          />
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8394b8', marginBottom: 6 }}>Company Name</label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Your Business Name"
              required
              style={{ width: '100%', padding: '12px 16px', borderRadius: 8, background: '#121935', border: '1px solid rgba(255,255,255,0.07)', color: '#dde6f8', fontSize: 14, outline: 'none' }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: '12px', borderRadius: 8, background: '#4f80ff', border: 'none', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, color: '#8394b8', fontSize: 13 }}>
          Already have an account?{' '}
          <span onClick={() => navigate('/login')} style={{ color: '#4f80ff', cursor: 'pointer' }}>Sign in</span>
        </p>
      </div>
      <PhoneOtpModal isOpen={otpOpen} onClose={() => setOtpOpen(false)} onVerified={handleOtpVerified} />
    </div>
  );
}

function ForgotPasswordScreen() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleForgotPassword = async () => {
    await forgotPassword({ email: email.trim() });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const emailTrim = email.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim);
    if (!emailTrim || !valid) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      await handleForgotPassword();
      setSuccess(true);
    } catch {
      setError('Could not send reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#07091a', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420, background: '#0d1228', borderRadius: 16, padding: 32, border: '1px solid rgba(255,255,255,0.07)' }}>
        <button type="button" onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: '#8394b8', cursor: 'pointer', marginBottom: 16 }}>
          ← Back to Login
        </button>
        <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: 24, fontWeight: 700, color: '#dde6f8', marginBottom: 8 }}>Reset Your Password</h1>
        <p style={{ color: '#8394b8', fontSize: 14, marginBottom: 20 }}>
          Enter your registered email address and we'll send you a reset link.
        </p>
        {success ? (
          <div style={{ background: 'rgba(32,217,160,0.10)', border: '1px solid rgba(32,217,160,0.3)', borderRadius: 10, padding: 14, color: '#20d9a0', fontSize: 14 }}>
            ✅ Reset link sent! Check your inbox at {email}.
          </div>
        ) : (
          <form onSubmit={onSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8394b8', marginBottom: 6 }}>Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                style={{ width: '100%', padding: '12px 16px', borderRadius: 8, background: '#121935', border: '1px solid rgba(255,255,255,0.07)', color: '#dde6f8', fontSize: 14, outline: 'none' }}
              />
              {error && <div style={{ color: '#f4665c', fontSize: 12, marginTop: 8 }}>{error}</div>}
            </div>
            <button type="submit" disabled={loading} style={{ ...primaryBtnStyle, width: '100%' }}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function ResetPasswordScreen() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const params = new URLSearchParams(window.location.search);
  const token = params.get('token') || '';

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!token) {
      setError('Reset token is missing.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await resetPassword({ token, password });
      setSuccess(true);
      toast.success('Password reset successful');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#07091a', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420, background: '#0d1228', borderRadius: 16, padding: 32, border: '1px solid rgba(255,255,255,0.07)' }}>
        <button type="button" onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: '#8394b8', cursor: 'pointer', marginBottom: 16 }}>
          ← Back to Login
        </button>
        <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: 24, fontWeight: 700, color: '#dde6f8', marginBottom: 8 }}>Set New Password</h1>
        {success ? (
          <>
            <div style={{ color: '#20d9a0', marginBottom: 14 }}>✅ Password updated successfully.</div>
            <button type="button" onClick={() => navigate('/login')} style={{ ...primaryBtnStyle, width: '100%' }}>Go to Login</button>
          </>
        ) : (
          <form onSubmit={onSubmit}>
            <PasswordField label="New Password" value={password} onChange={setPassword} placeholder="Enter new password" minLength={6} />
            <PasswordField label="Confirm Password" value={confirmPassword} onChange={setConfirmPassword} placeholder="Confirm new password" minLength={6} />
            {error && <div style={{ color: '#f4665c', fontSize: 12, marginBottom: 12 }}>{error}</div>}
            <button type="submit" disabled={loading} style={{ ...primaryBtnStyle, width: '100%' }}>
              {loading ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// Dashboard Screen
function DashboardScreen({ 
  onNavigate, onOpenReview, onOpenProfile 
}: { 
  onNavigate: (screen: string) => void;
  onOpenReview: (review: any) => void;
  onOpenProfile: () => void;
}) {
  const { data: reviewsData } = useQuery({ queryKey: ['reviews', { limit: 50 }], queryFn: () => getReviews({ limit: 50 }) });
  const { data: analyticsData } = useQuery({ queryKey: ['analytics', '7d'], queryFn: () => getAnalytics('7d') });
  // profilesData and settingsData kept for future use
  const { data: _profilesData } = useQuery({ queryKey: ['profiles'], queryFn: getProfiles });
  const { data: _settingsData } = useQuery({ queryKey: ['settings'], queryFn: getSettings });

  // orgName available for display
  const reviews = reviewsData?.reviews || [];
  const pendingCount = reviews.filter((r: any) => r.status === 'PENDING').length;
  const totalReviews = analyticsData?.totalReviews || 0;
  const avgRating = analyticsData?.avgRating || 0;
  const responseRate = analyticsData?.responseRate || 0;

  // Sample data for demo when no real data
  const sampleReviews = [
    { _id: '1', reviewerName: 'Rahul Sharma', rating: 5, reviewText: 'Absolutely love the ambiance and the food quality here. The staff is very polite and professional. Will definitely visit again!', portalType: 'GOOGLE_MY_BUSINESS', status: 'PENDING', sentiment: 'POSITIVE', createdAt: new Date() },
    { _id: '2', reviewerName: 'Priya Mehta', rating: 2, reviewText: 'Waited over 45 minutes for our order. The food was cold when it arrived and no one apologized. Very disappointing.', portalType: 'GOOGLE_MAPS', status: 'PENDING', sentiment: 'NEGATIVE', createdAt: new Date(Date.now() - 18*60000) },
    { _id: '3', reviewerName: 'Dev Kapoor', rating: 4, reviewText: 'Nice place overall. Good food. Service can be a bit faster but not bad. Biryani was excellent!', portalType: 'ZOMATO', status: 'RESPONDED', sentiment: 'POSITIVE', createdAt: new Date(Date.now() - 60*60000) },
    { _id: '4', reviewerName: 'Aisha Siddiqui', rating: 3, reviewText: 'Decent experience. Food quality was okay but nothing special.', portalType: 'GOOGLE_MY_BUSINESS', status: 'RESPONDED', sentiment: 'NEUTRAL', createdAt: new Date(Date.now() - 120*60000) },
  ];

  const displayReviews = reviews.length > 0 ? reviews : sampleReviews;

  return (
    <div>
      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, marginBottom: 24 }}>
        <div style={cardStyle('blue')}>
          <div style={labelStyle}>Total Reviews</div>
          <div style={valueStyle}>{totalReviews.toLocaleString() || '1,284'}</div>
          <div style={{ fontSize: 12, color: '#20d9a0', marginBottom: 6 }}>↑ 12% this month</div>
          <Sparkline />
        </div>
        <div style={cardStyle('red')}>
          <div style={labelStyle}>Pending Reply</div>
          <div style={valueStyle}>{pendingCount || 14}</div>
          <div style={{ fontSize: 12, color: '#f4665c', marginBottom: 6 }}>↑ 3 new today</div>
          <Sparkline color="#f4665c" />
        </div>
        <div style={cardStyle('yellow')}>
          <div style={labelStyle}>Avg. Rating</div>
          <div style={valueStyle}>{avgRating.toFixed(1) || '4.3'} ★</div>
          <div style={{ fontSize: 12, color: '#20d9a0', marginBottom: 6 }}>↑ 0.2 vs last month</div>
          <Sparkline color="#f5bb3a" />
        </div>
        <div style={cardStyle('green')}>
          <div style={labelStyle}>Response Rate</div>
          <div style={valueStyle}>{responseRate || 89}%</div>
          <div style={{ fontSize: 12, color: '#20d9a0', marginBottom: 6 }}>↑ 5% improvement</div>
          <Sparkline color="#20d9a0" />
        </div>
        <div style={cardStyle('purple')}>
          <div style={labelStyle}>Auto-posted Today</div>
          <div style={valueStyle}>31</div>
          <div style={{ fontSize: 12, color: '#8394b8', marginBottom: 6 }}>of 34 reviews</div>
          <Sparkline color="#9b6fff" />
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 18, marginBottom: 18 }}>
        {/* Recent Reviews */}
        <div style={cardStyle()}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
            <span style={titleStyle}>Recent Reviews</span>
            <span style={{ fontSize: 12, color: '#4f80ff', cursor: 'pointer' }} onClick={() => onNavigate('reviews')}>View all →</span>
          </div>
          {displayReviews.slice(0, 4).map((review: any) => (
            <div 
              key={review._id} 
              style={reviewItemStyle}
              onClick={() => onOpenReview(review)}
            >
              <PortalIcon portal={review.portalType} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{review.reviewerName}</span>
                  <StarRating rating={review.rating} />
                </div>
                <div style={{ fontSize: 12.5, color: '#8394b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: 6 }}>
                  {review.reviewText}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: '#4d5f82' }}>
                    {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
                  </span>
                  <Badge type={review.sentiment?.toLowerCase() || 'positive'}>
                    {review.sentiment || 'Positive'}
                  </Badge>
                  <Badge type={review.status?.toLowerCase() || 'pending'}>
                    {review.status === 'PENDING' ? 'Pending' : review.status === 'RESPONDED' ? 'Responded' : 'Ignored'}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Sentiment */}
          <div style={cardStyle()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
              <span style={titleStyle}>Sentiment Breakdown</span>
              <span style={{ fontSize: 11, color: '#4d5f82' }}>Last 30 days</span>
            </div>
            {[
              { label: 'Positive', pct: 65, color: '#20d9a0' },
              { label: 'Neutral', pct: 23, color: '#f5bb3a' },
              { label: 'Negative', pct: 12, color: '#f4665c' },
            ].map((item) => (
              <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <span style={{ fontSize: 12, color: '#8394b8', width: 70 }}>{item.label}</span>
                <div style={{ flex: 1, height: 7, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${item.pct}%`, background: `linear-gradient(90deg, ${item.color}, ${item.color}88)`, borderRadius: 4 }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, width: 36, textAlign: 'right', color: item.color }}>{item.pct}%</span>
              </div>
            ))}
          </div>

          {/* Activity */}
          <div style={{ ...cardStyle(), flex: 1 }}>
            <div style={{ marginBottom: 18 }}><span style={titleStyle}>Activity</span></div>
            {[
              { dot: '#20d9a0', text: 'Auto-replied to <strong>Rahul Sharma\'s</strong> 5★ review on Google', time: '2 min ago' },
              { dot: '#f4665c', text: '<strong>Negative review</strong> flagged from Priya Mehta — awaiting approval', time: '18 min ago' },
              { dot: '#4f80ff', text: 'Profile <strong>Zestful Kitchen — CP</strong> synced successfully', time: '35 min ago' },
              { dot: '#f5bb3a', text: 'New review from <strong>Dev Kapoor</strong> (4★) on Zomato', time: '1 hr ago' },
              { dot: '#20d9a0', text: '12 reviews auto-responded in <strong>morning batch</strong>', time: '3 hr ago' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: i < 4 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.dot, marginTop: 5, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12.5, color: '#8394b8', lineHeight: 1.5 }} dangerouslySetInnerHTML={{ __html: item.text }} />
                  <div style={{ fontSize: 11, color: '#4d5f82', marginTop: 2 }}>{item.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Profile Health */}
      <div style={cardStyle()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
          <span style={titleStyle}>Profile Health Overview</span>
          <span style={{ fontSize: 12, color: '#4f80ff', cursor: 'pointer' }} onClick={onOpenProfile}>Manage profiles →</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
          {[
            { icon: '🔵', name: 'GMB — CP', portal: 'Google My Business', rating: 4.5, reviews: 342 },
            { icon: '🗺️', name: 'Maps — CP', portal: 'Google Maps', rating: 4.3, reviews: 218 },
            { icon: '🍽️', name: 'Zomato — CP', portal: 'Zomato', rating: 4.0, reviews: 187 },
            { icon: '🔵', name: 'GMB — Saket', portal: 'Google My Business', rating: 4.6, reviews: 301 },
            { icon: '⭐', name: 'Yelp — CP', portal: 'Yelp', rating: 3.8, reviews: 236 },
          ].map((profile, i) => (
            <div key={i} style={{ background: '#121935', borderRadius: 10, padding: 14, textAlign: 'center', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ fontSize: 20, marginBottom: 6 }}>{profile.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#dde6f8', marginBottom: 4 }}>{profile.name}</div>
              <div style={{ fontSize: 11, color: '#4d5f82', marginBottom: 8 }}>{profile.portal}</div>
              <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 18, fontWeight: 700, color: profile.rating >= 4 ? '#20d9a0' : profile.rating >= 3.5 ? '#f5bb3a' : '#f4665c' }}>
                {profile.rating}★
              </div>
              <div style={{ fontSize: 10.5, color: '#4d5f82', marginTop: 3 }}>{profile.reviews} reviews</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Reviews Screen
function ReviewsScreen({ onOpenReview }: { onOpenReview: (review: any) => void }) {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const { data: reviewsData } = useQuery({ queryKey: ['reviews', { limit: 100 }], queryFn: () => getReviews({ limit: 100 }) });
  
  const ignoreMutation = useMutation({
    mutationFn: ignoreReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Review ignored');
    }
  });

  const sampleReviews = [
    { _id: '1', reviewerName: 'Rahul Sharma', rating: 5, reviewText: 'Absolutely love the ambiance and the food quality here. The staff is very polite and professional. Will definitely visit again! The butter chicken was out of this world.', portalType: 'GOOGLE_MY_BUSINESS', status: 'PENDING', sentiment: 'POSITIVE', createdAt: new Date() },
    { _id: '2', reviewerName: 'Priya Mehta', rating: 2, reviewText: 'Waited over 45 minutes for our order. The food was cold when it arrived and no one apologized. Very disappointing experience.', portalType: 'GOOGLE_MAPS', status: 'PENDING', sentiment: 'NEGATIVE', createdAt: new Date(Date.now() - 18*60000) },
    { _id: '3', reviewerName: 'Dev Kapoor', rating: 4, reviewText: 'Nice place overall. Good food. Service can be a bit faster but not bad. Biryani was excellent! Would come back.', portalType: 'ZOMATO', status: 'RESPONDED', sentiment: 'POSITIVE', createdAt: new Date(Date.now() - 60*60000) },
    { _id: '4', reviewerName: 'Monica W.', rating: 3, reviewText: 'Not sure how I feel about this place. The starters were great but the main course was average.', portalType: 'YELP', status: 'IGNORED', sentiment: 'NEUTRAL', createdAt: new Date(Date.now() - 180*60000) },
  ];

  const reviews = reviewsData?.reviews || sampleReviews;
  const filtered = statusFilter === 'all' ? reviews : reviews.filter((r: any) => r.status === statusFilter.toUpperCase());
  const pendingCount = reviews.filter((r: any) => r.status === 'PENDING').length;

  return (
    <div>
      {/* Filter Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', background: '#0d1228', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, overflow: 'hidden' }}>
          {['all', 'pending', 'responded', 'ignored'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              style={{
                padding: '7px 14px', fontSize: 12.5, fontWeight: 500, color: statusFilter === status ? '#fff' : '#8394b8',
                background: statusFilter === status ? '#4f80ff' : 'none', border: 'none', cursor: 'pointer',
                fontFamily: "'Outfit', sans-serif"
              }}
            >
              {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
              {status === 'pending' && ` ${pendingCount}`}
            </button>
          ))}
        </div>
        <select style={selectStyle}>
          <option>All Portals</option>
          <option>Google My Business</option>
          <option>Google Maps</option>
          <option>Zomato</option>
          <option>Yelp</option>
        </select>
        <select style={selectStyle}>
          <option>All Sentiments</option>
          <option>Positive</option>
          <option>Neutral</option>
          <option>Negative</option>
        </select>
        <select style={selectStyle}>
          <option>Last 7 days</option>
          <option>Last 30 days</option>
          <option>Last 90 days</option>
        </select>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button style={ghostBtnStyle}>↓ Export CSV</button>
          <button style={primaryBtnStyle}>+ Bulk Respond</button>
        </div>
      </div>

      {/* Review Cards */}
      {filtered.map((review: any) => (
        <div key={review._id} style={reviewCardStyle} onClick={() => onOpenReview(review)}>
          <PortalIcon portal={review.portalType} size={40} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{review.reviewerName}</span>
              <StarRating rating={review.rating} size={11} />
              <Badge type={review.sentiment?.toLowerCase() || 'positive'}>{review.sentiment || 'Positive'}</Badge>
              <Badge type={review.status?.toLowerCase() || 'pending'}>
                {review.status === 'PENDING' ? 'Pending' : review.status === 'RESPONDED' ? 'Responded' : 'Ignored'}
              </Badge>
              <span style={{ marginLeft: 'auto', fontSize: 11.5, color: '#4d5f82' }}>
                {review.portalType?.replace('_', ' ')} · {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
              </span>
            </div>
            <div style={{ fontSize: 13, color: '#8394b8', lineHeight: 1.6, marginBottom: 10 }}>
              {review.reviewText}
            </div>
            {review.status === 'PENDING' && (
              <div style={{ background: '#121935', borderLeft: '2px solid #4f80ff', padding: '8px 12px', borderRadius: '0 6px 6px 0', fontSize: 12.5, color: '#8394b8', marginBottom: 10 }}>
                <div style={{ fontSize: 10.5, fontWeight: 600, color: '#4f80ff', marginBottom: 3, display: 'flex', alignItems: 'center', gap: 5 }}>✦ AI Generated Response</div>
                Thank you so much for your wonderful feedback! We're thrilled to hear you loved your experience...
              </div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              {review.status === 'PENDING' ? (
                <>
                  <button style={primaryBtnStyle} onClick={(e) => { e.stopPropagation(); onOpenReview(review); }}>✓ Post Response</button>
                  <button style={ghostBtnStyle} onClick={(e) => e.stopPropagation()}>✏️ Edit</button>
                  <button style={ghostBtnStyle} onClick={(e) => { e.stopPropagation(); ignoreMutation.mutate(review._id); }}>Ignore</button>
                </>
              ) : (
                <button style={ghostBtnStyle} onClick={(e) => e.stopPropagation()}>View History</button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Profiles Screen
function ProfilesScreen({ onOpenAddModal }: { onOpenAddModal: () => void }) {
  const queryClient = useQueryClient();
  const { data: profilesData } = useQuery({ queryKey: ['profiles'], queryFn: getProfiles });
  const [syncingProfileId, setSyncingProfileId] = useState<string | null>(null);
  
  const updateMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      toast.success('Profile updated!');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      toast.success('Profile deleted');
    }
  });

  // Sample profiles
  const sampleProfiles = [
    { _id: '1', portalType: 'GOOGLE_MY_BUSINESS', profileName: 'Zestful Kitchen — CP', profileUrl: 'maps.google.com/...connaught-place', isActive: true, reviewCount: 342, avgRating: 4.5, responseRate: 91, lastSyncedAt: new Date() },
    { _id: '2', portalType: 'GOOGLE_MAPS', profileName: 'Zestful Kitchen — Maps', profileUrl: 'google.com/maps/place/zestful-kitchen', isActive: true, reviewCount: 218, avgRating: 4.3, responseRate: 88, lastSyncedAt: new Date() },
    { _id: '3', portalType: 'ZOMATO', profileName: 'Zestful Kitchen — Zomato', profileUrl: 'zomato.com/delhi/zestful-kitchen-cp', isActive: true, reviewCount: 187, avgRating: 4.0, responseRate: 84, lastSyncedAt: new Date() },
    { _id: '4', portalType: 'YELP', profileName: 'Zestful Kitchen — Yelp', profileUrl: 'yelp.com/biz/zestful-kitchen-delhi', isActive: true, reviewCount: 236, avgRating: 3.8, responseRate: 79, lastSyncedAt: new Date() },
    { _id: '5', portalType: 'GOOGLE_MY_BUSINESS', profileName: 'Zestful Kitchen — Saket', profileUrl: 'maps.google.com/...saket-branch', isActive: true, reviewCount: 301, avgRating: 4.6, responseRate: 93, lastSyncedAt: new Date() },
  ];

  const profiles = profilesData?.profiles || sampleProfiles;

  const handleSyncProfile = async (profileId: string) => {
    setSyncingProfileId(profileId);
    try {
      // TODO: wire to actual sync profile API endpoint.
      await new Promise((resolve) => setTimeout(resolve, 1500));
      toast.success('Profile synced successfully');
    } catch {
      toast.error('Profile sync failed');
    } finally {
      setSyncingProfileId(null);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
        <div>
          <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 15, fontWeight: 600, color: '#dde6f8' }}>Connected Profiles</div>
          <div style={{ fontSize: 12.5, color: '#4d5f82', marginTop: 3 }}>{profiles.length} profiles linked · {profiles.filter((p: any) => p.isActive).length} active</div>
        </div>
        <button style={primaryBtnStyle} onClick={onOpenAddModal}>+ Add Profile</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {profiles.map((profile: any) => (
          <div key={profile._id} style={{ ...cardStyle(), position: 'relative', transition: 'border-color .2s' }}>
            <div style={{ position: 'absolute', top: 18, right: 18, width: 8, height: 8, borderRadius: '50%', background: profile.isActive ? '#20d9a0' : '#4d5f82', boxShadow: profile.isActive ? '0 0 8px #20d9a0' : 'none' }} />
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <PortalIcon portal={profile.portalType} size={42} />
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#dde6f8' }}>{profile.profileName}</div>
                <div style={{ fontSize: 11.5, color: '#4d5f82', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 180 }}>
                  {profile.profileUrl}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
              <div style={{ background: '#121935', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 700, color: '#dde6f8' }}>{profile.reviewCount}</div>
                <div style={{ fontSize: 10, color: '#4d5f82', marginTop: 1 }}>Reviews</div>
              </div>
              <div style={{ background: '#121935', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 700, color: profile.avgRating >= 4 ? '#20d9a0' : '#f5bb3a' }}>{profile.avgRating}★</div>
                <div style={{ fontSize: 10, color: '#4d5f82', marginTop: 1 }}>Rating</div>
              </div>
              <div style={{ background: '#121935', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 700, color: '#dde6f8' }}>{profile.responseRate}%</div>
                <div style={{ fontSize: 10, color: '#4d5f82', marginTop: 1 }}>Resp. rate</div>
              </div>
            </div>

            <div style={{ fontSize: 11.5, color: '#4d5f82', marginBottom: 12 }}>
              Platform: {profile.portalType?.replace('_', ' ')} · Last sync: {profile.lastSyncedAt ? formatDistanceToNow(new Date(profile.lastSyncedAt), { addSuffix: true }) : 'Never'}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button style={ghostBtnStyle} onClick={() => updateMutation.mutate({ id: profile._id, data: { isActive: !profile.isActive } })}>
                {profile.isActive ? '⚙ Settings' : '⚙ Settings'}
              </button>
              <button
                style={{ ...ghostBtnStyle, width: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 0' }}
                onClick={() => handleSyncProfile(profile._id)}
                title="Sync this profile"
                aria-label="Sync this profile"
                disabled={syncingProfileId === profile._id}
              >
                <RefreshCw size={14} className={syncingProfileId === profile._id ? 'animate-spin' : ''} />
              </button>
              <button style={{ ...ghostBtnStyle, background: 'rgba(244,102,92,0.12)', color: '#f4665c', border: '1px solid rgba(244,102,92,0.2)' }} onClick={() => { if(confirm('Delete this profile?')) deleteMutation.mutate(profile._id); }}>Remove</button>
            </div>
          </div>
        ))}

        {/* Add Profile Button */}
        <div 
          style={{ 
            background: '#0d1228', border: '1.5px dashed rgba(255,255,255,0.12)', 
            borderRadius: 12, padding: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', 
            justifyContent: 'center', gap: 10, cursor: 'pointer', transition: 'all .2s' 
          }}
          onClick={onOpenAddModal}
        >
          <div style={{ fontSize: 26, lineHeight: 1 }}>+</div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#8394b8' }}>Add New Profile</div>
          <div style={{ fontSize: 12, textAlign: 'center', color: '#4d5f82' }}>Connect a portal to start monitoring and auto-responding to reviews</div>
        </div>
      </div>
    </div>
  );
}

// Analytics Screen
function AnalyticsScreen() {
  const [range, setRange] = useState('7d');
  const { data: analyticsData } = useQuery({ queryKey: ['analytics', range], queryFn: () => getAnalytics(range) });

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
        <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 15, fontWeight: 600, color: '#dde6f8' }}>Analytics & Reports</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', background: '#0d1228', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, overflow: 'hidden' }}>
            {['7D', '30D', '90D'].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r.toLowerCase())}
                style={{
                  padding: '6px 14px', fontSize: 12.5, fontWeight: 500, color: range === r.toLowerCase() ? '#fff' : '#8394b8',
                  background: range === r.toLowerCase() ? '#4f80ff' : 'none', border: 'none', cursor: 'pointer'
                }}
              >
                {r}
              </button>
            ))}
          </div>
          <button style={ghostBtnStyle}>↓ Download Report</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        <div style={cardStyle('blue')}>
          <div style={labelStyle}>Total Reviews (30d)</div>
          <div style={valueStyle}>{analyticsData?.totalReviews || 284}</div>
          <div style={{ fontSize: 12, color: '#20d9a0' }}>↑ 18% vs prev</div>
        </div>
        <div style={cardStyle('green')}>
          <div style={labelStyle}>Avg Response Time</div>
          <div style={valueStyle}>4.2m</div>
          <div style={{ fontSize: 12, color: '#20d9a0' }}>↓ 1.8m faster</div>
        </div>
        <div style={cardStyle('yellow')}>
          <div style={labelStyle}>Positive Rate</div>
          <div style={valueStyle}>65%</div>
          <div style={{ fontSize: 12, color: '#20d9a0' }}>↑ 4% vs prev</div>
        </div>
        <div style={cardStyle('purple')}>
          <div style={labelStyle}>AI Auto-replied</div>
          <div style={valueStyle}>91%</div>
          <div style={{ fontSize: 12, color: '#8394b8' }}>of all responses</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 18, marginBottom: 18 }}>
        <div style={cardStyle()}>
          <div style={{ marginBottom: 18 }}><span style={titleStyle}>Review Volume — Last 7 Days</span></div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>
            {[
              { day: 'Mon', height: 60 }, { day: 'Tue', height: 90 }, { day: 'Wed', height: 50 },
              { day: 'Thu', height: 110 }, { day: 'Fri', height: 95 }, { day: 'Sat', height: 118 }, { day: 'Sun', height: 80 }
            ].map((d, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                <div style={{ width: '100%', background: '#4f80ff', borderRadius: '4px 4px 0 0', height: d.height, opacity: 0.8, minHeight: 4 }} />
                <div style={{ fontSize: 10.5, color: '#4d5f82' }}>{d.day}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={cardStyle()}>
          <div style={{ marginBottom: 18 }}><span style={titleStyle}>Sentiment Split</span></div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '14px 0' }}>
            <div style={{ position: 'relative', width: 120, height: 120 }}>
              <svg width="120" height="120" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="60" cy="60" r="44" fill="none" stroke="#18213f" strokeWidth="16"/>
                <circle cx="60" cy="60" r="44" fill="none" stroke="#20d9a0" strokeWidth="16" strokeDasharray="179.6 275.9" strokeDashoffset="0"/>
                <circle cx="60" cy="60" r="44" fill="none" stroke="#f5bb3a" strokeWidth="16" strokeDasharray="63.3 275.9" strokeDashoffset="-179.6"/>
                <circle cx="60" cy="60" r="44" fill="none" stroke="#f4665c" strokeWidth="16" strokeDasharray="33 275.9" strokeDashoffset="-243"/>
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 22, fontWeight: 700, color: '#dde6f8', lineHeight: 1 }}>65%</div>
                <div style={{ fontSize: 10, color: '#4d5f82', marginTop: 2 }}>Positive</div>
              </div>
            </div>
          </div>
          {[
            { label: 'Positive', pct: 65, color: '#20d9a0' },
            { label: 'Neutral', pct: 23, color: '#f5bb3a' },
            { label: 'Negative', pct: 12, color: '#f4665c' },
          ].map((item) => (
            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, marginTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div style={{ width: 9, height: 9, borderRadius: '50%', background: item.color }} />
                <span style={{ color: '#8394b8' }}>{item.label}</span>
              </div>
              <span style={{ fontWeight: 600, color: item.color }}>{item.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      <div style={cardStyle()}>
        <div style={{ marginBottom: 18 }}><span style={titleStyle}>Profile Performance</span></div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Profile', 'Portal', 'Reviews (30d)', 'Avg Rating', 'Resp. Rate', 'Auto-post', 'Sentiment'].map((h) => (
                <th key={h} style={{ fontSize: 11, fontWeight: 600, color: '#4d5f82', textTransform: 'uppercase', letterSpacing: '.6px', padding: '6px 10px', textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { name: 'Zestful Kitchen — CP', portal: 'Google My Business', reviews: 89, rating: 4.5, rate: 91, auto: true, sentiment: 70 },
              { name: 'Zestful Kitchen — Maps', portal: 'Google Maps', reviews: 64, rating: 4.3, rate: 88, auto: true, sentiment: 62 },
              { name: 'Zestful Kitchen — Zomato', portal: 'Zomato', reviews: 54, rating: 4.0, rate: 84, auto: false, sentiment: 55 },
              { name: 'Zestful Kitchen — Saket', portal: 'Google My Business', reviews: 76, rating: 4.6, rate: 93, auto: true, sentiment: 78 },
              { name: 'Zestful Kitchen — Yelp', portal: 'Yelp', reviews: 41, rating: 3.8, rate: 79, auto: false, sentiment: 40 },
            ].map((p, i) => (
              <tr key={i}>
                <td style={{ padding: 10, fontSize: 12.5, color: '#dde6f8', borderBottom: '1px solid rgba(255,255,255,0.07)' }}><strong>{p.name}</strong></td>
                <td style={{ padding: 10, fontSize: 12.5, color: '#8394b8', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{p.portal}</td>
                <td style={{ padding: 10, fontSize: 12.5, color: '#8394b8', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{p.reviews}</td>
                <td style={{ padding: 10, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600, background: p.rating >= 4 ? 'rgba(32,217,160,0.10)' : p.rating >= 3.5 ? 'rgba(245,187,58,0.10)' : 'rgba(244,102,92,0.10)', color: p.rating >= 4 ? '#20d9a0' : p.rating >= 3.5 ? '#f5bb3a' : '#f4665c' }}>
                    {p.rating} ★
                  </span>
                </td>
                <td style={{ padding: 10, fontSize: 12.5, color: '#8394b8', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{p.rate}%</td>
                <td style={{ padding: 10, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 10.5, fontWeight: 600, background: p.auto ? 'rgba(155,111,255,0.12)' : 'rgba(32,217,160,0.08)', color: p.auto ? '#b48fff' : '#20d9a0' }}>
                    {p.auto ? 'On' : 'Off'}
                  </span>
                </td>
                <td style={{ padding: 10, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  <div style={{ width: 100, height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${p.sentiment}%`, background: p.sentiment >= 60 ? '#20d9a0' : p.sentiment >= 40 ? '#f5bb3a' : '#f4665c', borderRadius: 4 }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Notifications Screen
function NotificationsScreen() {
  const queryClient = useQueryClient();
  const { data: notificationsData } = useQuery({ queryKey: ['notifications'], queryFn: getNotifications });
  const markReadMutation = useMutation({
    mutationFn: markAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] })
  });
  const markAllReadMutation = useMutation({
    mutationFn: markAllAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] })
  });

  const sampleNotifications = [
    { _id: '1', type: 'NEGATIVE_REVIEW', message: 'Priya Mehta left a 2-star review on Google Maps', portal: 'Google Maps', time: '18 min ago', isRead: false },
    { _id: '2', type: 'NEW_REVIEW', message: 'Rahul Sharma left a 5-star review on Google My Business', portal: 'GMB', time: '5 min ago', isRead: false },
    { _id: '3', type: 'RESPONSE_POSTED', message: 'AI auto-posted response to Dev Kapoor\'s review on Zomato', portal: 'Zomato', time: '1 hr ago', isRead: false },
    { _id: '4', type: 'CREDENTIAL_EXPIRY', message: 'Profile Zestful Kitchen — Yelp credentials may have expired', portal: 'System', time: '2 hr ago', isRead: false },
    { _id: '5', type: 'BATCH_COMPLETE', message: 'Morning batch complete — 12 reviews auto-responded', portal: 'System', time: '3 hr ago', isRead: true },
    { _id: '6', type: 'WEEKLY_REPORT', message: 'Weekly report ready: Rating improved from 4.1 → 4.3', portal: 'Analytics', time: 'Yesterday', isRead: true },
  ];

  const notifications = notificationsData?.notifications || sampleNotifications;
  const unreadCount = notifications.filter((n: any) => !n.isRead).length;

  const getIcon = (type: string) => {
    if (type === 'NEGATIVE_REVIEW') return { icon: '🔴', bg: 'rgba(244,102,92,0.10)' };
    if (type === 'NEW_REVIEW') return { icon: '🟢', bg: 'rgba(32,217,160,0.10)' };
    if (type === 'RESPONSE_POSTED') return { icon: '✅', bg: 'rgba(32,217,160,0.10)' };
    if (type === 'CREDENTIAL_EXPIRY') return { icon: '⚠️', bg: 'rgba(245,187,58,0.10)' };
    return { icon: '🔔', bg: 'rgba(79,128,255,0.12)' };
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 15, fontWeight: 600, color: '#dde6f8' }}>
          Notifications 
          {unreadCount > 0 && (
            <span style={{ fontSize: 12, background: '#f4665c', color: '#fff', padding: '2px 8px', borderRadius: 10, marginLeft: 6, verticalAlign: 'middle' }}>{unreadCount} new</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button style={ghostBtnStyle} onClick={() => markAllReadMutation.mutate()}>Mark all as read</button>
        )}
      </div>

      <div style={cardStyle()}>
        {notifications.map((notification: any) => {
          const { icon, bg } = getIcon(notification.type);
          return (
            <div 
              key={notification._id}
              style={{ 
                display: 'flex', gap: 12, padding: 14, borderBottom: '1px solid rgba(255,255,255,0.07)', 
                cursor: 'pointer', borderRadius: 8, background: notification.isRead ? 'transparent' : 'rgba(79,128,255,0.04)',
                transition: 'background .15s'
              }}
              onClick={() => !notification.isRead && markReadMutation.mutate(notification._id)}
            >
              <div style={{ width: 36, height: 36, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                {icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: '#8394b8', lineHeight: 1.5 }}>
                  <strong style={{ color: '#dde6f8' }}>{notification.message.split(' ')[0]}</strong> {notification.message.split(' ').slice(1).join(' ')}
                </div>
                <div style={{ fontSize: 11, color: '#4d5f82', marginTop: 3 }}>{notification.time} · {notification.portal}</div>
              </div>
              {!notification.isRead && <div style={{ width: 7, height: 7, background: '#4f80ff', borderRadius: '50%', marginTop: 5, flexShrink: 0 }} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Settings Screen
function SettingsScreen({ onLogout: _onLogout, initialTab = 'gen' }: { onLogout: () => void; initialTab?: string }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [orgName, setOrgName] = useState('');
  const [industry, setIndustry] = useState('Restaurant / Food & Beverage');
  const [language, setLanguage] = useState('Auto-detect');
  const [syncFreq, setSyncFreq] = useState('Every 15 minutes');
  const [autoSync, setAutoSync] = useState(true);
  const [autoPostPositive, setAutoPostPositive] = useState(true);
  const [autoPostNeutral, setAutoPostNeutral] = useState(false);
  const [requireApprovalNegative, setRequireApprovalNegative] = useState(true);
  const [notifyNewReview, setNotifyNewReview] = useState(true);
  const [notifyNegative, setNotifyNegative] = useState(true);
  const [notifyResponse, setNotifyResponse] = useState(true);
  const [notifyWeekly, setNotifyWeekly] = useState(true);

  const { data: settingsData } = useQuery({ queryKey: ['settings'], queryFn: getSettings });

  useEffect(() => {
    if (settingsData?.organization?.name) {
      setOrgName(settingsData.organization.name);
    }
  }, [settingsData]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const updateMutation = useMutation({
    mutationFn: updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Settings saved!');
    },
    onError: () => toast.error('Failed to save settings')
  });

  const handleSave = () => {
    updateMutation.mutate({ organizationName: orgName });
  };

  const tabs = [
    { id: 'gen', label: 'General' },
    { id: 'ai', label: 'AI & Responses' },
    { id: 'notifs', label: 'Notifications' },
    { id: 'team', label: 'Team Members' },
    { id: 'security', label: 'Security' },
    { id: 'billing', label: 'Billing & Plan' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20 }}>
      {/* Settings Nav */}
      <div style={{ background: '#0d1228', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: 12, display: 'flex', flexDirection: 'column', gap: 2, height: 'fit-content' }}>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '9px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
              color: activeTab === tab.id ? '#4f80ff' : '#8394b8',
              background: activeTab === tab.id ? 'rgba(79,128,255,0.18)' : 'transparent',
              cursor: 'pointer', transition: 'all .15s'
            }}
          >
            {tab.label}
          </div>
        ))}
      </div>

      {/* Settings Content */}
      <div>
        {/* General */}
        {activeTab === 'gen' && (
          <>
            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>Organization Details</div>
              <div style={sectionDescStyle}>Update your organization's name and branding displayed in auto-responses.</div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle2}>Organization Name</label>
                <input value={orgName} onChange={(e) => setOrgName(e.target.value)} style={inputStyle} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle2}>Industry</label>
                  <select value={industry} onChange={(e) => setIndustry(e.target.value)} style={inputStyle}>
                    <option>Restaurant / Food & Beverage</option>
                    <option>Retail</option>
                    <option>Healthcare</option>
                    <option>Hospitality</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle2}>Default Language</label>
                  <select value={language} onChange={(e) => setLanguage(e.target.value)} style={inputStyle}>
                    <option>Auto-detect</option>
                    <option>English</option>
                    <option>Hindi</option>
                    <option>Hindi + English</option>
                  </select>
                </div>
              </div>
              <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '20px 0' }} />
              <button onClick={handleSave} style={primaryBtnStyle}>Save Changes</button>
            </div>

            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>Sync Settings</div>
              <div style={sectionDescStyle}>Configure how often ReplyIQ checks portals for new reviews.</div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle2}>Sync Frequency</label>
                <select value={syncFreq} onChange={(e) => setSyncFreq(e.target.value)} style={inputStyle}>
                  <option>Every 15 minutes</option>
                  <option>Every 30 minutes</option>
                  <option>Every hour</option>
                  <option>Every 6 hours</option>
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 500, color: '#dde6f8' }}>Enable background sync</div>
                  <div style={{ fontSize: 12, color: '#4d5f82', marginTop: 2 }}>Continuously monitor portals even when dashboard is closed</div>
                </div>
                <Toggle on={autoSync} onChange={setAutoSync} />
              </div>
              <button onClick={handleSave} style={{ ...primaryBtnStyle, marginTop: 16 }}>Save Changes</button>
            </div>
          </>
        )}

        {/* AI Settings */}
        {activeTab === 'ai' && (
          <div style={sectionStyle}>
            <div style={sectionTitleStyle}>AI Response Configuration</div>
            <div style={sectionDescStyle}>Customize how the AI generates responses to customer reviews.</div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle2}>AI Model</label>
              <select style={inputStyle}>
                <option>Claude 3.5 Sonnet (Recommended)</option>
                <option>Claude 3 Haiku (Faster)</option>
                <option>GPT-4o</option>
              </select>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle2}>Business Persona</label>
              <input style={inputStyle} defaultValue="We are a warm, welcoming restaurant known for authentic Indian cuisine in the heart of Delhi." />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle2}>Response Tone</label>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                {['Warm & Friendly', 'Professional', 'Concise'].map((tone, i) => (
                  <button key={tone} style={i === 0 ? { ...ghostBtnStyle, background: '#4f80ff', color: '#fff' } : ghostBtnStyle}>{tone}</button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle2}>Max Response Length</label>
              <select style={inputStyle}>
                <option>Short (1-2 sentences)</option>
                <option>Medium (2-4 sentences)</option>
                <option>Long (4-6 sentences)</option>
              </select>
            </div>
            <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '20px 0' }} />
            <div style={{ ...sectionTitleStyle, marginBottom: 4 }}>Auto-post Rules</div>
            <div style={sectionDescStyle}>Control which responses are posted automatically vs. require approval.</div>
            {[
              { title: 'Auto-post for positive reviews (4-5★)', desc: 'Instantly post AI responses for positive reviews without approval', state: autoPostPositive, setState: setAutoPostPositive },
              { title: 'Auto-post for neutral reviews (3★)', desc: 'Auto-post balanced responses for 3-star reviews', state: autoPostNeutral, setState: setAutoPostNeutral },
              { title: 'Require approval for negative reviews (1-2★)', desc: 'Always review AI-generated responses before posting for negative reviews', state: requireApprovalNegative, setState: setRequireApprovalNegative },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 500, color: '#dde6f8' }}>{item.title}</div>
                  <div style={{ fontSize: 12, color: '#4d5f82', marginTop: 2 }}>{item.desc}</div>
                </div>
                <Toggle on={item.state} onChange={item.setState} />
              </div>
            ))}
            <button onClick={handleSave} style={{ ...primaryBtnStyle, marginTop: 18 }}>Save AI Settings</button>
          </div>
        )}

        {/* Notifications */}
        {activeTab === 'notifs' && (
          <div style={sectionStyle}>
            <div style={sectionTitleStyle}>Notification Preferences</div>
            <div style={sectionDescStyle}>Choose when and how you receive alerts about review activity.</div>
            {[
              { title: 'New review received', desc: 'Alert when any new review comes in across all profiles', state: notifyNewReview, setState: setNotifyNewReview },
              { title: 'Negative review alert', desc: 'Immediate push notification for 1-2 star reviews', state: notifyNegative, setState: setNotifyNegative },
              { title: 'Response posted confirmation', desc: 'Notify when AI successfully posts a response', state: notifyResponse, setState: setNotifyResponse },
              { title: 'Weekly analytics digest', desc: 'Summary email every Monday morning', state: notifyWeekly, setState: setNotifyWeekly },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 500, color: '#dde6f8' }}>{item.title}</div>
                  <div style={{ fontSize: 12, color: '#4d5f82', marginTop: 2 }}>{item.desc}</div>
                </div>
                <Toggle on={item.state} onChange={item.setState} />
              </div>
            ))}
            <button onClick={handleSave} style={{ ...primaryBtnStyle, marginTop: 18 }}>Save Preferences</button>
          </div>
        )}

        {/* Team */}
        {activeTab === 'team' && (
          <div style={sectionStyle}>
            <div style={sectionTitleStyle}>Team Members</div>
            <div style={sectionDescStyle}>Manage who can access and respond to reviews in your organization.</div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
              <button style={primaryBtnStyle}>+ Invite Member</button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Member', 'Role', 'Joined', 'Status', 'Actions'].map((h) => (
                    <th key={h} style={{ fontSize: 11, fontWeight: 600, color: '#4d5f82', textTransform: 'uppercase', letterSpacing: '.6px', padding: '8px 12px', textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Arjun Kapoor', email: 'arjun@zestfulkitchen.com', role: 'Admin', initials: 'AK', color: 'linear-gradient(135deg, #4f80ff, #9b6fff)' },
                  { name: 'Riya Sharma', email: 'riya@zestfulkitchen.com', role: 'Manager', initials: 'RS', color: 'linear-gradient(135deg, #20d9a0, #0ef0b8)' },
                  { name: 'Mihir Patel', email: 'mihir@zestfulkitchen.com', role: 'Member', initials: 'MP', color: 'linear-gradient(135deg, #f5bb3a, #ffd97a)' },
                ].map((member, i) => (
                  <tr key={i}>
                    <td style={{ padding: 12, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 30, height: 30, borderRadius: '50%', background: member.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff' }}>{member.initials}</div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500, color: '#dde6f8' }}>{member.name}</div>
                          <div style={{ fontSize: 11.5, color: '#4d5f82' }}>{member.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: 12, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 10.5, fontWeight: 600, background: member.role === 'Admin' ? 'rgba(79,128,255,0.12)' : member.role === 'Manager' ? 'rgba(32,217,160,0.10)' : 'rgba(245,187,58,0.10)', color: member.role === 'Admin' ? '#4f80ff' : member.role === 'Manager' ? '#20d9a0' : '#f5bb3a' }}>{member.role}</span>
                    </td>
                    <td style={{ padding: 12, fontSize: 13, color: '#8394b8', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>Jan 2024</td>
                    <td style={{ padding: 12, borderBottom: '1px solid rgba(255,255,255,0.07)' }}><span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 10.5, fontWeight: 600, background: 'rgba(32,217,160,0.10)', color: '#20d9a0' }}>Active</span></td>
                    <td style={{ padding: 12, borderBottom: '1px solid rgba(255,255,255,0.07)' }}><button style={ghostBtnStyle}>Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Security */}
        {activeTab === 'security' && (
          <>
            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>Change Password</div>
              <div style={sectionDescStyle}>Update your account password. You'll be logged out of other sessions.</div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle2}>Current Password</label>
                <input type="password" style={inputStyle} placeholder="Enter current password" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle2}>New Password</label>
                  <input type="password" style={inputStyle} placeholder="Min 8 characters" />
                </div>
                <div>
                  <label style={labelStyle2}>Confirm Password</label>
                  <input type="password" style={inputStyle} placeholder="Repeat new password" />
                </div>
              </div>
              <button style={primaryBtnStyle}>Update Password</button>
            </div>
            <div style={sectionStyle}>
              <div style={{ ...sectionTitleStyle, color: '#f4665c' }}>Danger Zone</div>
              <div style={sectionDescStyle}>These actions are permanent and cannot be undone.</div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button style={{ ...ghostBtnStyle, background: 'rgba(244,102,92,0.12)', color: '#f4665c', border: '1px solid rgba(244,102,92,0.2)' }}>Delete Organization</button>
                <button style={{ ...ghostBtnStyle, background: 'rgba(244,102,92,0.12)', color: '#f4665c', border: '1px solid rgba(244,102,92,0.2)' }}>Revoke All API Keys</button>
              </div>
            </div>
          </>
        )}

        {/* Billing */}
        {activeTab === 'billing' && (
          <div style={sectionStyle}>
            <div style={sectionTitleStyle}>Current Plan</div>
            <div style={{ 
              background: 'linear-gradient(135deg, rgba(79,128,255,0.12), rgba(155,111,255,0.08))', 
              border: '1px solid rgba(79,128,255,0.2)', borderRadius: 12, padding: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 
            }}>
              <div>
                <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 18, fontWeight: 700, color: '#dde6f8' }}>Pro Plan</div>
                <div style={{ fontSize: 12.5, color: '#8394b8', marginTop: 4 }}>5 profiles · Unlimited reviews · AI responses · Team members</div>
                <div style={{ fontSize: 13, color: '#4d5f82', marginTop: 8 }}>Next billing: <strong style={{ color: '#dde6f8' }}>₹2,499 / month</strong> on July 15, 2026</div>
              </div>
              <button style={primaryBtnStyle}>Upgrade to Business</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              {[
                { label: 'Profiles Used', value: '5/5' },
                { label: 'API Calls (Month)', value: '1.2k' },
                { label: 'Team Members', value: '3/5' },
              ].map((stat, i) => (
                <div key={i} style={{ background: '#121935', borderRadius: 10, padding: 14, textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#4d5f82', marginBottom: 6 }}>{stat.label}</div>
                  <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 20, fontWeight: 700, color: '#dde6f8' }}>{stat.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== MODALS ====================

// Add Profile Modal
function AddProfileModal({ isOpen, onClose, onSubmit }: { isOpen: boolean; onClose: () => void; onSubmit: (data: any) => void }) {
  const [portal, setPortal] = useState('GOOGLE_MY_BUSINESS');
  const [profileName, setProfileName] = useState('');
  const [profileUrl, setProfileUrl] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [manualOpen, setManualOpen] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [authorizationComplete, setAuthorizationComplete] = useState(false);
  const [connectedAccount, setConnectedAccount] = useState('');
  const [otpOpen, setOtpOpen] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);

  if (!isOpen) return null;

  const portalOptions = [
    { value: 'GOOGLE_MY_BUSINESS', label: 'Google Business Profile', apiType: 'GOOGLE_MY_BUSINESS' },
    { value: 'GOOGLE_MAPS', label: 'Google Maps', apiType: 'GOOGLE_MAPS' },
    { value: 'YELP', label: 'Yelp', apiType: 'YELP' },
    { value: 'ZOMATO', label: 'Zomato', apiType: 'ZOMATO' },
    { value: 'JUSTDIAL', label: 'Justdial', apiType: 'CUSTOM' },
    { value: 'SULEKHA', label: 'Sulekha', apiType: 'CUSTOM' },
    { value: 'REDDIT', label: 'Reddit', apiType: 'CUSTOM' },
    { value: 'QUORA', label: 'Quora', apiType: 'CUSTOM' },
  ];

  const selectedPortal = portalOptions.find((p) => p.value === portal) || portalOptions[0];

  const detectPortalFromUrl = (url: string) => {
    const lower = url.toLowerCase();
    if (lower.includes('google.com/maps')) return 'GOOGLE_MAPS';
    if (lower.includes('google.com')) return 'GOOGLE_MY_BUSINESS';
    if (lower.includes('yelp.com')) return 'YELP';
    if (lower.includes('zomato.com')) return 'ZOMATO';
    if (lower.includes('justdial.com')) return 'JUSTDIAL';
    if (lower.includes('sulekha.com')) return 'SULEKHA';
    if (lower.includes('reddit.com')) return 'REDDIT';
    if (lower.includes('quora.com')) return 'QUORA';
    return null;
  };

  const detectBusinessNameFromUrl = (url: string) => {
    try {
      const parsed = new URL(url);
      const slug = parsed.pathname
        .split('/')
        .filter(Boolean)
        .slice(-1)[0]
        ?.replace(/[-_]+/g, ' ')
        ?.replace(/\b\w/g, (c) => c.toUpperCase());
      return slug || '';
    } catch {
      return '';
    }
  };

  const handleSubmit = () => {
    if (!consentGiven || !authorizationComplete) {
      toast.error('Complete authorization and consent to continue');
      return;
    }
    onSubmit({ portalType: selectedPortal.apiType, profileName, profileUrl, credentials: { email, password } });
    onClose();
  };

  const handleGoogleAuth = async () => {
    // TODO: integrate Google OAuth for profile authorization.
    await new Promise((resolve) => setTimeout(resolve, 800));
    setAuthorizationComplete(true);
    setConnectedAccount('business@gmail.com');
    toast.success('Google account connected');
  };

  const handleOtpVerified = (phone: string) => {
    setAuthorizationComplete(true);
    setConnectedAccount(phone);
    toast.success('Mobile OTP verified');
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    try {
      // TODO: wire to backend /profiles/test-connection endpoint.
      await new Promise((resolve) => setTimeout(resolve, 1200));
      toast.success('Connection test successful');
    } catch {
      toast.error('Connection test failed');
    } finally {
      setTestingConnection(false);
    }
  };

  const showGoogleOption = portal === 'GOOGLE_MY_BUSINESS' || portal === 'GOOGLE_MAPS';

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <span style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 600, color: '#dde6f8' }}>Add New Profile</span>
          <div style={modalCloseStyle} onClick={onClose}>✕</div>
        </div>
        <div style={{ fontSize: 12.5, color: '#4d5f82', marginBottom: 14 }}>Select the portal and enter the profile details and credentials. We can auto-detect portal and business name from profile URL.</div>
        
        <div style={{ fontSize: 12, fontWeight: 700, color: '#4d5f82', textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: 10 }}>Select Portal</div>
        <select
          value={portal}
          onChange={(e) => {
            setPortal(e.target.value);
            setAuthorizationComplete(false);
            setConnectedAccount('');
          }}
          style={{ ...inputStyle, marginBottom: 18 }}
        >
          {portalOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle2}>Profile / Business Name</label>
          <input value={profileName} onChange={(e) => setProfileName(e.target.value)} placeholder="e.g. Zestful Kitchen — Noida Branch" style={inputStyle} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle2}>Profile URL</label>
          <input
            value={profileUrl}
            onChange={(e) => {
              const value = e.target.value;
              setProfileUrl(value);
              const detectedPortal = detectPortalFromUrl(value);
              if (detectedPortal) setPortal(detectedPortal);
              if (!profileName.trim()) {
                const detectedName = detectBusinessNameFromUrl(value);
                if (detectedName) setProfileName(detectedName);
              }
            }}
            placeholder="https://maps.google.com/..."
            style={inputStyle}
          />
        </div>
        <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '0 0 16px' }} />
        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#dde6f8', marginBottom: 4 }}>Authorize Access to This Profile</div>
        <div style={{ fontSize: 12.5, color: '#4d5f82', marginBottom: 12 }}>
          To respond to reviews on your behalf, ReplyIQ needs permission to access this portal account. Choose how to authorize:
        </div>

        {showGoogleOption && (
          <div style={{ border: '1px solid rgba(255,255,255,0.10)', borderRadius: 10, padding: 12, marginBottom: 10, background: '#121935' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#dde6f8', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <GoogleGIcon />
              Login with Google
            </div>
            <div style={{ fontSize: 12, color: '#8394b8', marginBottom: 10 }}>
              Sign in with the Google account that owns this profile. We only request permission to read reviews and post responses.
            </div>
            <button onClick={handleGoogleAuth} style={primaryBtnStyle}>Connect with Google →</button>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '8px 0 10px' }}>
          <div style={{ flex: 1, borderTop: '1px solid rgba(255,255,255,0.10)' }} />
          <span style={{ fontSize: 11, color: '#4d5f82' }}>OR</span>
          <div style={{ flex: 1, borderTop: '1px solid rgba(255,255,255,0.10)' }} />
        </div>

        <div style={{ border: '1px solid rgba(255,255,255,0.10)', borderRadius: 10, padding: 12, marginBottom: 10, background: '#121935' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#dde6f8', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Phone size={16} />
            Verify via Mobile OTP
          </div>
          <div style={{ fontSize: 12, color: '#8394b8', marginBottom: 10 }}>
            Enter the mobile number registered with this portal account. We'll send an OTP to verify ownership.
          </div>
          <button onClick={() => setOtpOpen(true)} style={ghostBtnStyle}>Phone input + Send OTP</button>
        </div>

        <button onClick={() => setManualOpen((prev) => !prev)} style={{ background: 'none', border: 'none', color: '#4f80ff', cursor: 'pointer', marginBottom: 8, padding: 0 }}>
          Prefer to enter credentials manually? →
        </button>
        {manualOpen && (
          <>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle2}>Login Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="account@gmail.com" style={inputStyle} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <PasswordField label="Password / App Password" value={password} onChange={setPassword} placeholder="Stored encrypted (AES-256)" />
            </div>
            <div style={{ fontSize: 11.5, color: '#4d5f82', marginBottom: 12 }}>⚠️ Credentials are encrypted with AES-256. We recommend using Google Login for better security.</div>
          </>
        )}
        {authorizationComplete && (
          <div style={{ fontSize: 12, color: '#20d9a0', marginBottom: 10 }}>✓ Authorized as {connectedAccount}</div>
        )}
        <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 12 }}>
          <input type="checkbox" checked={consentGiven} onChange={(e) => setConsentGiven(e.target.checked)} />
          <span style={{ fontSize: 11.5, color: '#8394b8' }}>
            I confirm I am authorized to manage reviews for this business profile and I give ReplyIQ permission to post responses on my behalf.
          </span>
        </label>
        
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={ghostBtnStyle}>Cancel</button>
          <button onClick={handleTestConnection} disabled={testingConnection} style={ghostBtnStyle}>{testingConnection ? 'Testing...' : 'Test Connection'}</button>
          <button onClick={handleSubmit} disabled={!authorizationComplete || !consentGiven} style={{ ...primaryBtnStyle, opacity: authorizationComplete && consentGiven ? 1 : 0.5 }}>
            Add Profile
          </button>
        </div>
      </div>
      <PhoneOtpModal isOpen={otpOpen} onClose={() => setOtpOpen(false)} onVerified={handleOtpVerified} />
    </div>
  );
}

// Review Detail Modal
function ReviewDetailModal({ review, isOpen, onClose, onRespond, onIgnore }: { review: any; isOpen: boolean; onClose: () => void; onRespond: (id: string, text: string) => void; onIgnore: (id: string) => void }) {
  const [responseText, setResponseText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (review) {
      const responses: Record<string, string> = {
        POSITIVE: `Thank you so much, ${review.reviewerName?.split(' ')[0]}! Your kind words truly brighten our day and motivate our entire team. We look forward to welcoming you back very soon — see you at the table!`,
        NEGATIVE: `Dear ${review.reviewerName?.split(' ')[0]}, we sincerely apologize for this experience — it is not the standard we hold ourselves to. We'd love the opportunity to make this right. Please reach out to us directly and we'll ensure a much better visit next time.`,
        NEUTRAL: `Thank you for sharing your feedback, ${review.reviewerName?.split(' ')[0]}! We're glad you had a decent experience and we're always working to improve. We hope to impress you even more on your next visit!`,
      };
      setResponseText(responses[review.sentiment] || responses.NEUTRAL);
    }
  }, [review]);

  if (!isOpen || !review) return null;

  const handleRespond = async () => {
    setLoading(true);
    try {
      await onRespond(review._id, responseText);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={{ ...modalStyle, width: 560 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <span style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 600, color: '#dde6f8' }}>Review Detail</span>
          <div style={modalCloseStyle} onClick={onClose}>✕</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Customer Review */}
          <div style={{ background: '#121935', borderRadius: 10, padding: 14 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: '#4d5f82', textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 8 }}>Customer Review</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #4f80ff, #7c6fff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff' }}>
                {review.reviewerName?.charAt(0) || 'R'}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#dde6f8' }}>{review.reviewerName}</div>
                <div style={{ fontSize: 11.5, color: '#4d5f82' }}>{review.portalType?.replace('_', ' ')} · {review.rating}★ · just now</div>
              </div>
              <div style={{ marginLeft: 'auto' }}>
                <Badge type={review.sentiment?.toLowerCase() || 'positive'}>
                  {review.sentiment || 'Positive'}
                </Badge>
              </div>
            </div>
            <div style={{ fontSize: 13.5, color: '#8394b8', lineHeight: 1.65 }}>{review.reviewText}</div>
          </div>

          {/* AI Response */}
          <div style={{ background: '#121935', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#4f80ff', textTransform: 'uppercase', letterSpacing: '.6px' }}>✦ AI Generated Response</div>
              <button style={ghostBtnStyle} onClick={() => setResponseText(responseText + ' (regenerated)')}>↻ Regenerate</button>
            </div>
            <textarea
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              style={{
                width: '100%', background: 'transparent', border: 'none', outline: 'none', color: '#dde6f8',
                fontSize: 13, fontFamily: "'Outfit', sans-serif", lineHeight: 1.65, resize: 'vertical', minHeight: 80
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button 
              onClick={handleRespond} 
              disabled={loading}
              style={{ ...primaryBtnStyle, flex: 1 }}
            >
              {loading ? 'Posting...' : '✓ Post Response'}
            </button>
            <button onClick={() => { onIgnore(review._id); onClose(); }} style={ghostBtnStyle}>Mark as Ignored</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== STYLES ====================
const cardStyle = (_type = '') => ({
  background: '#0d1228',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: 12,
  padding: 20,
  position: 'relative' as const,
  overflow: 'hidden',
});

const valueStyle: React.CSSProperties = {
  fontFamily: "'Sora', sans-serif",
  fontSize: 26,
  fontWeight: 700,
  color: '#dde6f8',
  lineHeight: 1,
};

const titleStyle: React.CSSProperties = {
  fontSize: 13.5,
  fontWeight: 600,
  color: '#dde6f8',
  marginBottom: 18,
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  background: '#121935',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: 8,
  padding: '9px 14px',
  color: '#dde6f8',
  fontSize: 13.5,
  outline: 'none',
  marginBottom: 16,
  cursor: 'pointer',
};

const ghostBtnStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 8,
  padding: '8px 14px',
  color: '#dde6f8',
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
  transition: 'all .2s',
};

const primaryBtnStyle: React.CSSProperties = {
  background: '#4f80ff',
  border: 'none',
  borderRadius: 8,
  padding: '8px 14px',
  color: '#fff',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all .2s',
};

const reviewCardStyle: React.CSSProperties = {
  background: '#0d1228',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: 12,
  padding: 16,
  cursor: 'pointer',
  transition: 'all .2s',
};

const reviewItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 14,
  marginBottom: 14,
};

const sectionStyle: React.CSSProperties = {
  background: '#0d1228',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: 12,
  padding: 20,
  marginBottom: 20,
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 15,
  fontWeight: 600,
  color: '#dde6f8',
  marginBottom: 6,
};

const sectionDescStyle: React.CSSProperties = {
  fontSize: 12.5,
  color: '#4d5f82',
  marginBottom: 20,
  lineHeight: 1.5,
};

const labelStyle = {
  fontSize: 11.5,
  color: '#4d5f82',
  fontWeight: 500,
  textTransform: 'uppercase' as const,
  letterSpacing: '.6px',
  marginBottom: 10,
};

// Avoid name conflict - renamed to labelStyle2
const labelStyle2: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#8394b8',
  marginBottom: 6,
  display: 'block',
  textTransform: 'uppercase' as const,
  letterSpacing: '.5px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#121935',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: 8,
  padding: '9px 14px',
  color: '#dde6f8',
  fontSize: 13.5,
  outline: 'none',
  marginBottom: 16,
};

const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.65)',
  zIndex: 999,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backdropFilter: 'blur(4px)',
};

const modalStyle: React.CSSProperties = {
  background: '#0d1228',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 16,
  width: 480,
  padding: 28,
  maxHeight: '85vh',
  overflowY: 'auto' as const,
};

const modalCloseStyle: React.CSSProperties = {
  width: 30,
  height: 30,
  borderRadius: 8,
  background: '#121935',
  border: '1px solid rgba(255,255,255,0.07)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  color: '#8394b8',
  fontSize: 16,
};

// Sparkline
const Sparkline = ({ color = '#4f80ff' }: { color?: string }) => (
  <div style={{ height: 36, display: 'flex', alignItems: 'flex-end', gap: 2, marginTop: 6 }}>
    {[40, 55, 45, 70, 60, 80, 100].map((h, i) => (
      <div
        key={i}
        style={{
          flex: 1,
          background: color,
          borderRadius: '2px 2px 0 0',
          opacity: i === 6 ? 0.9 : 0.3,
          minHeight: 4,
          height: `${h}%`,
        }}
      />
    ))}
  </div>
);

// ==================== MAIN APP ====================
export default function App() {
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  const [settingsTab, setSettingsTab] = useState('gen');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isSyncingAll, setIsSyncingAll] = useState(false);
  const [syncSuccessToast, setSyncSuccessToast] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [darkModeEnabled, setDarkModeEnabled] = useState<boolean>(() => localStorage.getItem('replyiq-dark-mode') !== 'off');
  const [addProfileModalOpen, setAddProfileModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const userMenuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // All hooks must be called before any conditional returns!
  // Note: settingsData and profilesData are used in child components via queries
  useQuery({ queryKey: ['settings'], queryFn: getSettings });
  const { data: profilesData } = useQuery({ queryKey: ['profiles'], queryFn: getProfiles });
  const { data: notificationsData } = useQuery({ queryKey: ['notifications'], queryFn: getNotifications });
  const { data: reviewsData } = useQuery({ queryKey: ['reviews', { limit: 100 }], queryFn: () => getReviews({ limit: 100 }) });
  const { data: analyticsData } = useQuery({ queryKey: ['analytics', '7d'], queryFn: () => getAnalytics('7d') });
  const unreadNotifications = notificationsData?.notifications?.filter((n: any) => !n.isRead).length || 0;

  const plan = useMemo(() => ({
    name: 'Pro',
    usedProfiles: (profilesData?.profiles || []).length || 4,
    totalProfiles: 5,
    renewalDate: 'Jul 15',
    price: 2499,
    currency: '₹',
    isTrial: false,
    trialDaysLeft: 0
  }), [profilesData]);

  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('replyiq-dark-mode', darkModeEnabled ? 'on' : 'off');
  }, [darkModeEnabled]);

  // Check for existing auth
  useEffect(() => {
    const stored = localStorage.getItem('replyiq-auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.state?.token) {
          setToken(parsed.state.token);
          setUser(parsed.state.user);
        }
      } catch (e) {}
    }
  }, []);

  const handleLogin = (newToken: string, newUser: any) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('replyiq-auth', JSON.stringify({ state: { token: newToken, user: newUser } }));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('replyiq-auth');
    navigate('/login');
  };

  const handleOpenReview = (review: any) => {
    setSelectedReview(review);
    setReviewModalOpen(true);
  };

  const handleAddProfile = async (data: any) => {
    try {
      await addProfile(data);
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      toast.success('Profile added!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to add profile');
    }
  };

  const handleRespondReview = async (id: string, text: string) => {
    try {
      await respondReview({ id, finalText: text });
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Response posted!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to post response');
    }
  };

  const handleIgnoreReview = async (id: string) => {
    try {
      await ignoreReview(id);
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Review ignored');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to ignore');
    }
  };

  const handleSyncAll = async () => {
    setIsSyncingAll(true);
    try {
      // TODO: wire to actual sync-all endpoint.
      await new Promise((resolve) => setTimeout(resolve, 3000));
      setSyncSuccessToast(true);
      window.setTimeout(() => setSyncSuccessToast(false), 3000);
    } finally {
      setIsSyncingAll(false);
    }
  };

  const openSettingsTab = (tab: string) => {
    setCurrentScreen('settings');
    setSettingsTab(tab);
    setUserMenuOpen(false);
  };

  // Auth screens
  if (!token) {
    return (
      <>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<LoginScreen onLogin={handleLogin} />} />
          <Route path="/register" element={<RegisterScreen onLogin={handleLogin} />} />
          <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
          <Route path="/reset-password" element={<ResetPasswordScreen />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </>
    );
  }

  // Main app with sidebar
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Icons.Dashboard },
    { id: 'reviews', label: 'Reviews', icon: Icons.Reviews },
    { id: 'profiles', label: 'Profiles', icon: Icons.Profiles },
    { id: 'analytics', label: 'Analytics', icon: Icons.Analytics },
    { id: 'notifications', label: 'Notifications', icon: Icons.Notifications },
    { id: 'settings', label: 'Settings', icon: Icons.Settings },
  ];

  const screenTitles: Record<string, string> = {
    dashboard: 'Dashboard / Overview',
    reviews: 'Reviews / Feed',
    profiles: 'Profiles / Connected',
    analytics: 'Analytics / Reports',
    notifications: 'Notifications',
    settings: 'Settings',
  };

  return (
    <>
      <Toaster position="top-right" />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Outfit', sans-serif; background: #07091a; color: #dde6f8; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #18213f; border-radius: 3px; }
        .animate-spin { animation: replyiq-spin 1s linear infinite; }
        @keyframes replyiq-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      {/* Sidebar */}
      <aside style={{
        width: 240, background: '#0d1228', borderRight: '1px solid rgba(255,255,255,0.07)',
        display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100
      }}>
        <div style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #4f80ff, #7c6fff)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Sora', sans-serif", fontSize: 15, fontWeight: 700, color: '#fff' }}>
            {(user?.organizationName || 'Your Business').charAt(0)}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 150 }}>
              {user?.organizationName || 'Your Business'}
            </div>
            <div style={{ fontSize: 10, color: '#8394b8' }}>⚡ Powered by ReplyIQ</div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '14px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '1.2px', color: '#4d5f82', textTransform: 'uppercase', padding: '14px 10px 6px' }}>Main</div>
          {navItems.slice(0, 4).map((item) => (
            <div
              key={item.id}
              onClick={() => {
                if (item.id === 'settings') {
                  setSettingsTab('gen');
                }
                setCurrentScreen(item.id);
              }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 8,
                cursor: 'pointer', color: currentScreen === item.id ? '#dde6f8' : '#8394b8',
                background: currentScreen === item.id ? 'rgba(79,128,255,0.12)' : 'transparent',
                transition: 'all .15s'
              }}
            >
              <item.icon />
              <span style={{ fontSize: 13.5, fontWeight: 500 }}>{item.label}</span>
            </div>
          ))}
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '1.2px', color: '#4d5f82', textTransform: 'uppercase', padding: '14px 10px 6px' }}>Settings</div>
          {navItems.slice(4).map((item) => (
            <div
              key={item.id}
              onClick={() => setCurrentScreen(item.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 8,
                cursor: 'pointer', color: currentScreen === item.id ? '#dde6f8' : '#8394b8',
                background: currentScreen === item.id ? 'rgba(79,128,255,0.12)' : 'transparent',
                transition: 'all .15s'
              }}
            >
              <item.icon />
              <span style={{ fontSize: 13.5, fontWeight: 500 }}>{item.label}</span>
            </div>
          ))}
        </nav>

        <div
          onClick={() => {
            setCurrentScreen('settings');
            setSettingsTab('billing');
          }}
          style={{ margin: '0 10px 8px', padding: 12, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, cursor: 'pointer' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#dde6f8', fontSize: 13, fontWeight: 600 }}>
              <CreditCard size={14} />
              {plan.name} Plan
            </div>
            {plan.name !== 'Agency' && plan.name !== 'Enterprise' && (
              <div style={{ fontSize: 11, color: '#4f80ff' }}>↑ Upgrade</div>
            )}
          </div>
          <div style={{ fontSize: 10, color: '#8394b8' }}>{plan.usedProfiles} of {plan.totalProfiles} profiles used</div>
          <div style={{ width: '100%', height: 6, background: 'rgba(255,255,255,0.10)', borderRadius: 999, marginTop: 6, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${Math.min(100, (plan.usedProfiles / plan.totalProfiles) * 100)}%`, background: (plan.usedProfiles / plan.totalProfiles) > 0.85 ? 'linear-gradient(90deg,#ef4444,#dc2626)' : (plan.usedProfiles / plan.totalProfiles) >= 0.6 ? 'linear-gradient(90deg,#f59e0b,#f97316)' : 'linear-gradient(90deg,#4f80ff,#9b6fff)' }} />
          </div>
          <div style={{ fontSize: 10, color: '#4d5f82', marginTop: 6 }}>
            {plan.isTrial ? `Free Trial — ${plan.trialDaysLeft} days left` : `Renews ${plan.renewalDate} · ${plan.currency}${plan.price}/mo`}
          </div>
        </div>

        <div style={{ padding: 10, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ marginTop: 2, fontSize: 12, color: '#8394b8', textAlign: 'center' }}>⚡ ReplyIQ</div>
        </div>
      </aside>

      {/* Main */}
      <div style={{ marginLeft: 240, flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
        {/* Topbar */}
        <div style={{ background: '#0d1228', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0 28px', height: 60, display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
          <div style={{ flex: 1, fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 600, color: '#dde6f8' }}>
            {screenTitles[currentScreen]}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#121935', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '7px 14px', width: 240 }}>
            <Icons.Search />
            <input type="text" placeholder="Search reviews, profiles…" style={{ background: 'none', border: 'none', outline: 'none', color: '#dde6f8', fontSize: 13, width: '100%', fontFamily: "'Outfit', sans-serif" }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} ref={userMenuRef}>
            <button
              onClick={handleSyncAll}
              disabled={isSyncingAll}
              style={{ ...ghostBtnStyle, height: 36, padding: '0 12px', display: 'flex', alignItems: 'center', gap: 6, opacity: isSyncingAll ? 0.7 : 1 }}
              aria-label="Sync all profiles"
            >
              <RefreshCw size={15} className={isSyncingAll ? 'animate-spin' : ''} />
              {isSyncingAll ? 'Syncing...' : 'Sync All'}
            </button>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: '#121935', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' }} onClick={() => setCurrentScreen('notifications')}>
              <FiBell size={16} color="#8394b8" />
              {unreadNotifications > 0 && <span style={{ position: 'absolute', top: 7, right: 7, width: 7, height: 7, background: '#f4665c', borderRadius: '50%' }}></span>}
            </div>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: '#121935', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <Icons.Dots />
            </div>
            <div onClick={() => setUserMenuOpen((prev) => !prev)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px 5px 5px', background: '#121935', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, cursor: 'pointer', position: 'relative' }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'linear-gradient(135deg, #20d9a0, #4f80ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff' }}>
                {user?.name?.charAt(0) || 'U'}
              </div>
              <span style={{ fontSize: 12.5, fontWeight: 500, color: '#dde6f8' }}>{user?.name || 'User'}</span>
              {userMenuOpen && (
                <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 260, background: '#0d1228', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 12, boxShadow: '0 20px 40px rgba(0,0,0,0.45)', zIndex: 500, padding: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#20d9a0,#4f80ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700 }}>{user?.name?.charAt(0) || 'U'}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{user?.name || 'User'}</div>
                      <div style={{ fontSize: 11, color: '#8394b8' }}>{user?.email || 'user@example.com'}</div>
                    </div>
                  </div>
                  {[
                    { icon: <User size={16} />, label: 'My Profile', action: () => openSettingsTab('gen') },
                    { icon: <Building2 size={16} />, label: 'Organization Settings', action: () => openSettingsTab('gen') },
                    { icon: <CreditCard size={16} />, label: 'Billing & Plan', action: () => openSettingsTab('billing') },
                    { icon: <Bell size={16} />, label: 'Notification Preferences', action: () => openSettingsTab('notifs') },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => { setUserMenuOpen(false); item.action(); }}
                      style={{ width: '100%', background: 'transparent', border: 'none', padding: '10px 10px', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10, color: '#c8d3ec', cursor: 'pointer', textAlign: 'left' }}
                    >
                      {item.icon}
                      <span style={{ fontSize: 13 }}>{item.label}</span>
                    </button>
                  ))}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 10px', color: '#c8d3ec' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Moon size={16} /><span style={{ fontSize: 13 }}>Dark Mode</span></div>
                    <Toggle on={darkModeEnabled} onChange={setDarkModeEnabled} />
                  </div>
                  <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '4px 0' }} />
                  <button
                    onClick={() => { setUserMenuOpen(false); handleLogout(); }}
                    style={{ width: '100%', background: 'transparent', border: 'none', padding: '10px', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10, color: '#fca5a5', cursor: 'pointer', textAlign: 'left' }}
                  >
                    <LogOut size={16} />
                    <span style={{ fontSize: 13 }}>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 28 }}>
          {currentScreen === 'dashboard' && <DashboardScreen onNavigate={setCurrentScreen} onOpenReview={handleOpenReview} onOpenProfile={() => setAddProfileModalOpen(true)} />}
          {currentScreen === 'reviews' && <ReviewsScreen onOpenReview={handleOpenReview} />}
          {currentScreen === 'profiles' && <ProfilesScreen onOpenAddModal={() => setAddProfileModalOpen(true)} />}
          {currentScreen === 'analytics' && <AnalyticsScreen />}
          {currentScreen === 'notifications' && <NotificationsScreen />}
          {currentScreen === 'settings' && <SettingsScreen onLogout={handleLogout} initialTab={settingsTab} />}
        </div>
      </div>

      {/* Modals */}
      <AddProfileModal isOpen={addProfileModalOpen} onClose={() => setAddProfileModalOpen(false)} onSubmit={handleAddProfile} />
      <ReviewDetailModal review={selectedReview} isOpen={reviewModalOpen} onClose={() => setReviewModalOpen(false)} onRespond={handleRespondReview} onIgnore={handleIgnoreReview} />
      <AIChatbot
        pendingReviews={reviewsData?.reviews?.filter((r: any) => r.status === 'PENDING').length || 0}
        averageRating={analyticsData?.avgRating || 4.3}
      />
      {syncSuccessToast && (
        <div style={{ position: 'fixed', bottom: 16, right: 16, zIndex: 800, background: '#0d1228', border: '1px solid rgba(32,217,160,0.4)', borderLeft: '4px solid #20d9a0', borderRadius: 10, padding: '10px 14px', color: '#20d9a0', fontSize: 13 }}>
          ✓ All profiles synced successfully
        </div>
      )}
    </>
  );
}

/* OLD CODE ENDS HERE */

