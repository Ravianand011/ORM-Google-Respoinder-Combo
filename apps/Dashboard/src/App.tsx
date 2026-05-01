import { useState, useEffect, useMemo, useRef } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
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
import {
  API_BASE_URL,
  addProfile,
  forgotPassword,
  getAnalytics,
  getNotifications,
  getProfiles,
  getReviews,
  getSettings,
  getTeamMembers,
  ignoreReview,
  login,
  markAllAsRead,
  markAsRead,
  register,
  resetPassword,
  respondReview,
  startMobileOtp,
  syncProfile,
  testConnection,
  validateInviteToken,
  verifyInvite,
  inviteTeamMember,
  updateTeamMember,
  deleteTeamMember,
  updateMyProfile,
  changeMyPassword,
  updateProfile,
  updateSettings,
  deleteProfile,
  verifyMobileOtp,
  seedSampleDashboardData,
  clearSampleDashboardData
} from './services/api';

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
  authMode,
  authName,
  authOrganizationName,
}: {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (phone: string, authResult?: { token: string; user: any }) => void;
  authMode?: 'login' | 'register';
  authName?: string;
  authOrganizationName?: string;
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

  const handleSendOtp = async () => {
    if (!/^\d{10,15}$/.test(phone)) {
      toast.error('Enter a valid phone number');
      return;
    }
    try {
      if (authMode) {
        const result = await startMobileOtp({
          phone: `${countryCode}${phone}`,
          mode: authMode,
          name: authName || undefined,
          organizationName: authOrganizationName || undefined
        });
        if (result?.devOtp) {
          toast(`Dev OTP: ${result.devOtp}`);
        } else {
          toast.success('OTP sent successfully');
        }
      }
      setStep('otp');
      setCountdown(30);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Unable to send OTP');
    }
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

  const handleVerify = async () => {
    if (otp.join('').length !== 6) {
      toast.error('Please enter the 6-digit OTP');
      return;
    }
    try {
      if (authMode) {
        const authResult = await verifyMobileOtp({
          phone: `${countryCode}${phone}`,
          otp: otp.join(''),
          mode: authMode,
          name: authName || undefined,
          organizationName: authOrganizationName || undefined
        });
        onVerified(`${countryCode} ${phone}`, authResult);
      } else {
        onVerified(`${countryCode} ${phone}`);
      }
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'OTP verification failed');
    }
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

  const handleOtpVerified = (_phoneValue: string, authResult?: { token: string; user: any }) => {
    if (!authResult?.token || !authResult?.user) {
      toast.error('Mobile login is not available right now');
      return;
    }
    toast.success('Mobile verification successful');
    onLogin(authResult.token, authResult.user);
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
      <PhoneOtpModal isOpen={otpOpen} onClose={() => setOtpOpen(false)} onVerified={handleOtpVerified} authMode="login" />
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

  const handleOtpVerified = (_phoneValue: string, authResult?: { token: string; user: any }) => {
    if (!authResult?.token || !authResult?.user) {
      toast.error('Mobile signup is not available right now');
      return;
    }
    toast.success('Mobile verification successful');
    onLogin(authResult.token, authResult.user);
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
      <PhoneOtpModal
        isOpen={otpOpen}
        onClose={() => setOtpOpen(false)}
        onVerified={handleOtpVerified}
        authMode="register"
        authName={name}
        authOrganizationName={orgName}
      />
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

function AcceptInviteScreen({ onLogin }: { onLogin: (token: string, user: any) => void }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [inviteInfo, setInviteInfo] = useState<any>(null);
  const [tokenError, setTokenError] = useState('');

  const params = new URLSearchParams(window.location.search);
  const token = params.get('token') || '';

  useEffect(() => {
    const run = async () => {
      if (!token) {
        setTokenError('Invite token is missing.');
        return;
      }
      try {
        const data = await validateInviteToken(token);
        setInviteInfo(data?.invite || null);
        if (data?.invite?.name) setName(data.invite.name);
      } catch (err: any) {
        setTokenError(err?.response?.data?.error || 'Invalid or expired invite token');
      }
    };
    run();
  }, [token]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!token) {
      setError('Invite token is missing.');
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
      const result = await verifyInvite({ token, password, name: name.trim() || undefined });
      onLogin(result.token, result.user);
      toast.success('Account verified successfully');
      navigate('/Dashboard', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Could not verify invite.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#07091a', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 460, background: '#0d1228', borderRadius: 16, padding: 32, border: '1px solid rgba(255,255,255,0.07)' }}>
        <button type="button" onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: '#8394b8', cursor: 'pointer', marginBottom: 16 }}>
          ← Back to Login
        </button>
        <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: 24, fontWeight: 700, color: '#dde6f8', marginBottom: 8 }}>Verify & Join ReplyIQ</h1>
        {tokenError ? (
          <div style={{ color: '#f4665c', fontSize: 13 }}>{tokenError}</div>
        ) : (
          <>
            {inviteInfo && (
              <div style={{ marginBottom: 16, fontSize: 13, color: '#8394b8', lineHeight: 1.5 }}>
                Invited as <strong style={{ color: '#dde6f8' }}>{inviteInfo.role}</strong> for{' '}
                <strong style={{ color: '#dde6f8' }}>{inviteInfo.organizationName}</strong> ({inviteInfo.email})
              </div>
            )}
            <form onSubmit={onSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8394b8', marginBottom: 6 }}>Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  style={{ width: '100%', padding: '12px 16px', borderRadius: 8, background: '#121935', border: '1px solid rgba(255,255,255,0.07)', color: '#dde6f8', fontSize: 14, outline: 'none' }}
                />
              </div>
              <PasswordField label="Set Password" value={password} onChange={setPassword} placeholder="Set your password" minLength={6} />
              <PasswordField label="Confirm Password" value={confirmPassword} onChange={setConfirmPassword} placeholder="Confirm password" minLength={6} />
              {error && <div style={{ color: '#f4665c', fontSize: 12, marginBottom: 12 }}>{error}</div>}
              <button type="submit" disabled={loading} style={{ ...primaryBtnStyle, width: '100%' }}>
                {loading ? 'Verifying...' : 'Verify & Join'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

// Dashboard Screen
function DashboardScreen({ 
  onNavigate, onOpenReview, onOpenProfile, searchQuery
}: { 
  onNavigate: (screen: string) => void;
  onOpenReview: (review: any) => void;
  onOpenProfile: () => void;
  searchQuery: string;
}) {
  const { data: reviewsData } = useQuery({ queryKey: ['reviews', { limit: 50 }], queryFn: () => getReviews({ limit: 50 }) });
  const { data: analyticsData } = useQuery({ queryKey: ['analytics', '7d'], queryFn: () => getAnalytics('7d') });
  // profilesData and settingsData kept for future use
  const { data: _profilesData } = useQuery({ queryKey: ['profiles'], queryFn: getProfiles });
  const { data: notificationsData } = useQuery({ queryKey: ['notifications'], queryFn: getNotifications });
  const { data: _settingsData } = useQuery({ queryKey: ['settings'], queryFn: getSettings });

  // orgName available for display
  const reviews = reviewsData?.reviews || [];
  const profiles = _profilesData?.profiles || [];
  const notifications = notificationsData?.notifications || [];
  const pendingCount = reviews.filter((r: any) => r.status === 'PENDING').length;
  const totalReviews = analyticsData?.totalReviews || 0;
  const avgRating = analyticsData?.avgRating || 0;
  const responseRate = analyticsData?.responseRate || 0;
  const sentimentBuckets = reviews.reduce(
    (acc: { positive: number; neutral: number; negative: number }, review: any) => {
      const sentiment = String(review.sentiment || '').toLowerCase();
      if (sentiment === 'positive') acc.positive += 1;
      else if (sentiment === 'negative') acc.negative += 1;
      else acc.neutral += 1;
      return acc;
    },
    { positive: 0, neutral: 0, negative: 0 }
  );
  const totalSentiment = sentimentBuckets.positive + sentimentBuckets.neutral + sentimentBuckets.negative;
  const sentimentRows = [
    {
      label: 'Positive',
      count: sentimentBuckets.positive,
      pct: totalSentiment ? Math.round((sentimentBuckets.positive / totalSentiment) * 100) : 0,
      color: '#20d9a0'
    },
    {
      label: 'Neutral',
      count: sentimentBuckets.neutral,
      pct: totalSentiment ? Math.round((sentimentBuckets.neutral / totalSentiment) * 100) : 0,
      color: '#f5bb3a'
    },
    {
      label: 'Negative',
      count: sentimentBuckets.negative,
      pct: totalSentiment ? Math.round((sentimentBuckets.negative / totalSentiment) * 100) : 0,
      color: '#f4665c'
    }
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const displayReviews = normalizedQuery
    ? reviews.filter((review: any) => {
        const profileName = typeof review.profileId === 'object' ? review.profileId?.profileName : '';
        return (
          String(review.reviewerName || '').toLowerCase().includes(normalizedQuery) ||
          String(review.reviewText || '').toLowerCase().includes(normalizedQuery) ||
          String(profileName || '').toLowerCase().includes(normalizedQuery)
        );
      })
    : reviews;

  return (
    <div>
      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, marginBottom: 24 }}>
        <div style={cardStyle('blue')}>
          <div style={labelStyle}>Total Reviews</div>
          <div style={valueStyle}>{totalReviews.toLocaleString()}</div>
          <div style={{ fontSize: 12, color: '#8394b8', marginBottom: 6 }}>Live data</div>
          <Sparkline />
        </div>
        <div style={cardStyle('red')}>
          <div style={labelStyle}>Pending Reply</div>
          <div style={valueStyle}>{pendingCount}</div>
          <div style={{ fontSize: 12, color: '#8394b8', marginBottom: 6 }}>Live data</div>
          <Sparkline color="#f4665c" />
        </div>
        <div style={cardStyle('yellow')}>
          <div style={labelStyle}>Avg. Rating</div>
          <div style={valueStyle}>{avgRating.toFixed(1)} ★</div>
          <div style={{ fontSize: 12, color: '#8394b8', marginBottom: 6 }}>Live data</div>
          <Sparkline color="#f5bb3a" />
        </div>
        <div style={cardStyle('green')}>
          <div style={labelStyle}>Response Rate</div>
          <div style={valueStyle}>{responseRate}%</div>
          <div style={{ fontSize: 12, color: '#8394b8', marginBottom: 6 }}>Live data</div>
          <Sparkline color="#20d9a0" />
        </div>
        <div style={cardStyle('purple')}>
          <div style={labelStyle}>Auto-posted Today</div>
          <div style={valueStyle}>{reviews.filter((r: any) => r.status === 'RESPONDED').length}</div>
          <div style={{ fontSize: 12, color: '#8394b8', marginBottom: 6 }}>responses posted</div>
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
              <span style={{ fontSize: 11, color: '#4d5f82' }}>Live</span>
            </div>
            {sentimentRows.map((item) => (
              <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <span style={{ fontSize: 12, color: '#8394b8', width: 80 }}>{item.label}</span>
                <div style={{ flex: 1, height: 7, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${item.pct}%`, background: `linear-gradient(90deg, ${item.color}, ${item.color}88)`, borderRadius: 4 }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, width: 52, textAlign: 'right', color: item.color }}>{item.pct}% ({item.count})</span>
              </div>
            ))}
            {reviews.length === 0 && (
              <div style={{ fontSize: 12, color: '#4d5f82' }}>No reviews yet. Add profiles and sync to see sentiment data.</div>
            )}
          </div>

          {/* Activity */}
          <div style={{ ...cardStyle(), flex: 1 }}>
            <div style={{ marginBottom: 18 }}><span style={titleStyle}>Activity</span></div>
            {notifications.slice(0, 5).map((item: any, i: number) => (
              <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: i < 4 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.isRead ? '#4d5f82' : '#4f80ff', marginTop: 5, flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12.5, color: '#8394b8', lineHeight: 1.5 }}>{item.message}</div>
                  <div style={{ fontSize: 11, color: '#4d5f82', marginTop: 2 }}>
                    {item.createdAt ? formatDistanceToNow(new Date(item.createdAt), { addSuffix: true }) : 'just now'}
                  </div>
                </div>
              </div>
            ))}
            {notifications.length === 0 && (
              <div style={{ fontSize: 12, color: '#4d5f82' }}>No activity yet.</div>
            )}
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
          {profiles.slice(0, 5).map((profile: any) => {
            const profileReviews = reviews.filter((review: any) => {
              const profileId = typeof review.profileId === 'string' ? review.profileId : review.profileId?._id;
              return String(profileId) === String(profile._id);
            });
            const avg = profileReviews.length
              ? profileReviews.reduce((sum: number, review: any) => sum + (review.rating || 0), 0) / profileReviews.length
              : 0;
            return (
            <div key={profile._id} style={{ background: '#121935', borderRadius: 10, padding: 14, textAlign: 'center', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ fontSize: 20, marginBottom: 6 }}>{profile.portalType?.includes('GOOGLE') ? '🔵' : profile.portalType === 'ZOMATO' ? '🍽️' : profile.portalType === 'YELP' ? '⭐' : '🌐'}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#dde6f8', marginBottom: 4 }}>{profile.profileName}</div>
              <div style={{ fontSize: 11, color: '#4d5f82', marginBottom: 8 }}>{profile.portalType?.replace('_', ' ')}</div>
              <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 18, fontWeight: 700, color: avg >= 4 ? '#20d9a0' : avg >= 3.5 ? '#f5bb3a' : '#f4665c' }}>
                {avg ? avg.toFixed(1) : '0.0'}★
              </div>
              <div style={{ fontSize: 10.5, color: '#4d5f82', marginTop: 3 }}>{profileReviews.length} reviews</div>
            </div>
          )})}
        </div>
        {profiles.length === 0 && (
          <div style={{ fontSize: 12, color: '#4d5f82' }}>No profiles connected yet.</div>
        )}
      </div>
    </div>
  );
}

// Reviews Screen
function ReviewsScreen({ onOpenReview, searchQuery }: { onOpenReview: (review: any) => void; searchQuery: string }) {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const [portalFilter, setPortalFilter] = useState('all');
  const { data: reviewsData } = useQuery({ queryKey: ['reviews', { limit: 100 }], queryFn: () => getReviews({ limit: 100 }) });
  const { data: profilesData } = useQuery({ queryKey: ['profiles'], queryFn: getProfiles });
  
  const ignoreMutation = useMutation({
    mutationFn: ignoreReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Review ignored');
    }
  });

  const reviews = reviewsData?.reviews || [];
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = reviews.filter((r: any) => {
    const statusOk = statusFilter === 'all' || r.status === statusFilter.toUpperCase();
    const profileId = typeof r.profileId === 'string' ? r.profileId : r.profileId?._id;
    const portalOk = portalFilter === 'all' || String(profileId) === portalFilter;
    const profileName = typeof r.profileId === 'object' ? r.profileId?.profileName : '';
    const searchOk =
      !normalizedQuery ||
      String(r.reviewerName || '').toLowerCase().includes(normalizedQuery) ||
      String(r.reviewText || '').toLowerCase().includes(normalizedQuery) ||
      String(profileName || '').toLowerCase().includes(normalizedQuery);
    return statusOk && portalOk && searchOk;
  });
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
        <select style={selectStyle} value={portalFilter} onChange={(e) => setPortalFilter(e.target.value)}>
          <option value="all">All Portals</option>
          {(profilesData?.profiles || []).map((profile: any) => (
            <option key={profile._id} value={profile._id}>
              {profile.profileName}
            </option>
          ))}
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
function ProfilesScreen({ onOpenAddModal, searchQuery }: { onOpenAddModal: () => void; searchQuery: string }) {
  const queryClient = useQueryClient();
  const { data: profilesData } = useQuery({ queryKey: ['profiles'], queryFn: getProfiles });
  const [syncingProfileId, setSyncingProfileId] = useState<string | null>(null);
  
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateProfile(id, data),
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

  const profiles = (profilesData?.profiles || []).filter((profile: any) => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (!normalizedQuery) return true;
    return (
      String(profile.profileName || '').toLowerCase().includes(normalizedQuery) ||
      String(profile.profileUrl || '').toLowerCase().includes(normalizedQuery) ||
      String(profile.portalType || '').toLowerCase().includes(normalizedQuery)
    );
  });

  const handleSyncProfile = async (profileId: string) => {
    setSyncingProfileId(profileId);
    try {
      await syncProfile(profileId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['profiles'] }),
        queryClient.invalidateQueries({ queryKey: ['reviews'] }),
        queryClient.invalidateQueries({ queryKey: ['analytics'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] })
      ]);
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
  const { data: profilesData } = useQuery({ queryKey: ['profiles'], queryFn: getProfiles });
  const { data: reviewsData } = useQuery({ queryKey: ['reviews', { limit: 500 }], queryFn: () => getReviews({ limit: 500 }) });
  const profiles = profilesData?.profiles || [];
  const reviews = reviewsData?.reviews || [];
  const sentiment = reviews.reduce(
    (acc: { positive: number; neutral: number; negative: number }, review: any) => {
      const value = String(review.sentiment || '').toLowerCase();
      if (value === 'positive') acc.positive += 1;
      else if (value === 'negative') acc.negative += 1;
      else acc.neutral += 1;
      return acc;
    },
    { positive: 0, neutral: 0, negative: 0 }
  );
  const totalSentiment = sentiment.positive + sentiment.neutral + sentiment.negative;
  const positivePct = totalSentiment ? Math.round((sentiment.positive / totalSentiment) * 100) : 0;
  const neutralPct = totalSentiment ? Math.round((sentiment.neutral / totalSentiment) * 100) : 0;
  const negativePct = totalSentiment ? Math.round((sentiment.negative / totalSentiment) * 100) : 0;
  const autoRespondedCount = reviews.filter((review: any) => review.status === 'RESPONDED').length;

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
          <div style={valueStyle}>{analyticsData?.totalReviews || 0}</div>
          <div style={{ fontSize: 12, color: '#8394b8' }}>Live data</div>
        </div>
        <div style={cardStyle('green')}>
          <div style={labelStyle}>Avg Response Time</div>
          <div style={valueStyle}>-</div>
          <div style={{ fontSize: 12, color: '#8394b8' }}>Not tracked yet</div>
        </div>
        <div style={cardStyle('yellow')}>
          <div style={labelStyle}>Positive Rate</div>
          <div style={valueStyle}>{positivePct}%</div>
          <div style={{ fontSize: 12, color: '#8394b8' }}>{sentiment.positive} positive reviews</div>
        </div>
        <div style={cardStyle('purple')}>
          <div style={labelStyle}>AI Auto-replied</div>
          <div style={valueStyle}>{analyticsData?.responseRate || 0}%</div>
          <div style={{ fontSize: 12, color: '#8394b8' }}>{autoRespondedCount} responded reviews</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 18, marginBottom: 18 }}>
        <div style={cardStyle()}>
          <div style={{ marginBottom: 18 }}><span style={titleStyle}>Review Volume — Last 7 Days</span></div>
          <div style={{ fontSize: 12, color: '#4d5f82' }}>Detailed day-wise chart will appear once time-series analytics is available.</div>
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
                <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 22, fontWeight: 700, color: '#dde6f8', lineHeight: 1 }}>{positivePct}%</div>
                <div style={{ fontSize: 10, color: '#4d5f82', marginTop: 2 }}>Positive</div>
              </div>
            </div>
          </div>
          {[
            { label: 'Positive', pct: positivePct, color: '#20d9a0' },
            { label: 'Neutral', pct: neutralPct, color: '#f5bb3a' },
            { label: 'Negative', pct: negativePct, color: '#f4665c' },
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
            {profiles.map((p: any) => {
              const profileReviews = reviews.filter((review: any) => {
                const profileId = typeof review.profileId === 'string' ? review.profileId : review.profileId?._id;
                return String(profileId) === String(p._id);
              });
              const profileAvgRating = profileReviews.length
                ? profileReviews.reduce((sum: number, review: any) => sum + (review.rating || 0), 0) / profileReviews.length
                : 0;
              const responded = profileReviews.filter((review: any) => review.status === 'RESPONDED').length;
              const profileResponseRate = profileReviews.length ? Math.round((responded / profileReviews.length) * 100) : 0;
              const pos = profileReviews.filter((review: any) => String(review.sentiment || '').toLowerCase() === 'positive').length;
              const profileSentiment = profileReviews.length ? Math.round((pos / profileReviews.length) * 100) : 0;
              return (
              <tr key={p._id}>
                <td style={{ padding: 10, fontSize: 12.5, color: '#dde6f8', borderBottom: '1px solid rgba(255,255,255,0.07)' }}><strong>{p.profileName}</strong></td>
                <td style={{ padding: 10, fontSize: 12.5, color: '#8394b8', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{p.portalType?.replace('_', ' ')}</td>
                <td style={{ padding: 10, fontSize: 12.5, color: '#8394b8', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{profileReviews.length}</td>
                <td style={{ padding: 10, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600, background: profileAvgRating >= 4 ? 'rgba(32,217,160,0.10)' : profileAvgRating >= 3.5 ? 'rgba(245,187,58,0.10)' : 'rgba(244,102,92,0.10)', color: profileAvgRating >= 4 ? '#20d9a0' : profileAvgRating >= 3.5 ? '#f5bb3a' : '#f4665c' }}>
                    {profileAvgRating ? profileAvgRating.toFixed(1) : '0.0'} ★
                  </span>
                </td>
                <td style={{ padding: 10, fontSize: 12.5, color: '#8394b8', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{profileResponseRate}%</td>
                <td style={{ padding: 10, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 10.5, fontWeight: 600, background: 'rgba(155,111,255,0.12)', color: '#b48fff' }}>
                    n/a
                  </span>
                </td>
                <td style={{ padding: 10, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  <div style={{ width: 100, height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${profileSentiment}%`, background: profileSentiment >= 60 ? '#20d9a0' : profileSentiment >= 40 ? '#f5bb3a' : '#f4665c', borderRadius: 4 }} />
                  </div>
                </td>
              </tr>
            )})}
          </tbody>
        </table>
        {profiles.length === 0 && (
          <div style={{ fontSize: 12, color: '#4d5f82', marginTop: 10 }}>No profile data available yet.</div>
        )}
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

  const notifications = notificationsData?.notifications || [];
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
  const [aiModel, setAiModel] = useState('Claude 3.5 Sonnet (Recommended)');
  const [customMessage, setCustomMessage] = useState('');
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
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<any | null>(null);
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberDepartment, setMemberDepartment] = useState('');
  const [memberRole, setMemberRole] = useState<'ADMIN' | 'MANAGER' | 'MEMBER'>('MEMBER');
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileRole, setProfileRole] = useState('MEMBER');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  const { data: settingsData } = useQuery({ queryKey: ['settings'], queryFn: getSettings });
  const { data: teamData } = useQuery({ queryKey: ['team-members'], queryFn: getTeamMembers });
  const currentUserRole = settingsData?.user?.role || 'MEMBER';

  useEffect(() => {
    if (settingsData?.organization?.name) {
      setOrgName(settingsData.organization.name);
    }
    if (settingsData?.organization?.aiModel) {
      setAiModel(settingsData.organization.aiModel);
    }
    if (settingsData?.organization?.customMessage !== undefined) {
      setCustomMessage(settingsData.organization.customMessage);
    }
    if (settingsData?.user?.name) setProfileName(settingsData.user.name);
    if (settingsData?.user?.email) setProfileEmail(settingsData.user.email);
    if (settingsData?.user?.role) setProfileRole(settingsData.user.role);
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
    updateMutation.mutate({ organizationName: orgName, aiModel, customMessage });
  };

  const inviteMutation = useMutation({
    mutationFn: inviteTeamMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
      toast.success('Team member invited');
      setInviteModalOpen(false);
      setMemberName('');
      setMemberEmail('');
      setMemberDepartment('');
      setMemberRole('MEMBER');
    },
    onError: (err: any) => toast.error(err?.response?.data?.error || 'Failed to invite member')
  });

  const updateMemberMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateTeamMember(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
      toast.success('Member updated');
      setEditingMember(null);
    },
    onError: (err: any) => toast.error(err?.response?.data?.error || 'Failed to update member')
  });

  const deleteMemberMutation = useMutation({
    mutationFn: deleteTeamMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
      toast.success('Member removed');
    },
    onError: (err: any) => toast.error(err?.response?.data?.error || 'Failed to remove member')
  });

  const updateProfileMutation = useMutation({
    mutationFn: updateMyProfile,
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Profile updated');
      try {
        const stored = localStorage.getItem('replyiq-auth');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed?.state?.user && data?.user) {
            parsed.state.user = { ...parsed.state.user, ...data.user };
            localStorage.setItem('replyiq-auth', JSON.stringify(parsed));
          }
        }
      } catch {
        // noop
      }
    },
    onError: (err: any) => toast.error(err?.response?.data?.error || 'Failed to update profile')
  });

  const changePasswordMutation = useMutation({
    mutationFn: changeMyPassword,
    onSuccess: () => {
      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    },
    onError: (err: any) => toast.error(err?.response?.data?.error || 'Failed to change password')
  });

  const seedSampleDataMutation = useMutation({
    mutationFn: seedSampleDashboardData,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
      toast.success('Sample dashboard data added');
    },
    onError: (err: any) => toast.error(err?.response?.data?.error || 'Unable to add sample data')
  });

  const clearSampleDataMutation = useMutation({
    mutationFn: clearSampleDashboardData,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
      toast.success('Sample dashboard data cleared');
    },
    onError: (err: any) => toast.error(err?.response?.data?.error || 'Unable to clear sample data')
  });

  const tabs = [
    { id: 'profile', label: 'My Profile' },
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
        {/* My Profile */}
        {activeTab === 'profile' && (
          <>
            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>My Profile</div>
              <div style={sectionDescStyle}>Update your personal details used for account access.</div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle2}>Name</label>
                <input value={profileName} onChange={(e) => setProfileName(e.target.value)} style={inputStyle} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle2}>Email</label>
                <input type="email" value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} style={inputStyle} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle2}>Assigned Role</label>
                <input value={profileRole} style={{ ...inputStyle, opacity: 0.8 }} disabled />
              </div>
              <button
                style={primaryBtnStyle}
                onClick={() => {
                  if (!profileName.trim() || !profileEmail.trim()) {
                    toast.error('Name and email are required');
                    return;
                  }
                  updateProfileMutation.mutate({ name: profileName.trim(), email: profileEmail.trim() });
                }}
              >
                Save Profile
              </button>
            </div>
            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>Reset Password</div>
              <div style={sectionDescStyle}>Change your password securely.</div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle2}>Current Password</label>
                <div style={passwordFieldWrapperStyle}>
                  <input type={showCurrentPassword ? 'text' : 'password'} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} style={{ ...inputStyle, marginBottom: 0, paddingRight: 42 }} />
                  <button type="button" onClick={() => setShowCurrentPassword((prev) => !prev)} style={passwordToggleStyle} aria-label="Toggle current password visibility">
                    {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle2}>New Password</label>
                <div style={passwordFieldWrapperStyle}>
                  <input type={showNewPassword ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={{ ...inputStyle, marginBottom: 0, paddingRight: 42 }} />
                  <button type="button" onClick={() => setShowNewPassword((prev) => !prev)} style={passwordToggleStyle} aria-label="Toggle new password visibility">
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle2}>Confirm New Password</label>
                <div style={passwordFieldWrapperStyle}>
                  <input type={showConfirmNewPassword ? 'text' : 'password'} value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} style={{ ...inputStyle, marginBottom: 0, paddingRight: 42 }} />
                  <button type="button" onClick={() => setShowConfirmNewPassword((prev) => !prev)} style={passwordToggleStyle} aria-label="Toggle confirm password visibility">
                    {showConfirmNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <button
                style={primaryBtnStyle}
                onClick={() => {
                  if (!currentPassword || !newPassword || !confirmNewPassword) {
                    toast.error('Please fill all password fields');
                    return;
                  }
                  if (newPassword.length < 6) {
                    toast.error('New password must be at least 6 characters');
                    return;
                  }
                  if (newPassword !== confirmNewPassword) {
                    toast.error('New passwords do not match');
                    return;
                  }
                  changePasswordMutation.mutate({ currentPassword, newPassword });
                }}
              >
                Update Password
              </button>
            </div>
          </>
        )}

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

            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>Sample Dashboard Data</div>
              <div style={sectionDescStyle}>
                Add demo profiles/reviews to quickly preview the dashboard. You can clear this sample data any time.
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  onClick={() => seedSampleDataMutation.mutate()}
                  style={primaryBtnStyle}
                  disabled={seedSampleDataMutation.isPending || clearSampleDataMutation.isPending}
                >
                  {seedSampleDataMutation.isPending ? 'Adding sample data...' : 'Add Sample Data'}
                </button>
                <button
                  onClick={() => {
                    const shouldClear = window.confirm(
                      'Clear all sample dashboard data? This removes sample profiles, reviews, notifications, and demo members.'
                    );
                    if (!shouldClear) return;
                    clearSampleDataMutation.mutate();
                  }}
                  style={ghostBtnStyle}
                  disabled={seedSampleDataMutation.isPending || clearSampleDataMutation.isPending}
                >
                  {clearSampleDataMutation.isPending ? 'Clearing sample data...' : 'Clear Sample Data'}
                </button>
              </div>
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
              <select style={inputStyle} value={aiModel} onChange={(e) => setAiModel(e.target.value)}>
                <option>Claude 3.5 Sonnet (Recommended)</option>
                <option>Claude 3 Haiku (Faster)</option>
                <option>GPT-4o</option>
                <option>Llama 3.1 8B (Free)</option>
                <option>Mistral 7B Instruct (Free)</option>
                <option>Gemma 2 9B (Free)</option>
              </select>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle2}>Business Persona</label>
              <input
                style={inputStyle}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Add custom instruction for AI responses"
              />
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
              <button
                style={primaryBtnStyle}
                onClick={() => {
                setEditingMember(null);
                setMemberName('');
                setMemberEmail('');
                setMemberDepartment('');
                setMemberRole('MEMBER');
                setInviteModalOpen(true);
              }}>+ Invite Member</button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Member', 'Department', 'Role', 'Joined', 'Status', 'Actions'].map((h) => (
                    <th key={h} style={{ fontSize: 11, fontWeight: 600, color: '#4d5f82', textTransform: 'uppercase', letterSpacing: '.6px', padding: '8px 12px', textAlign: 'left', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(teamData?.members || []).map((member: any) => {
                  const initials = member.name?.split(' ').map((p: string) => p[0]).join('').slice(0, 2).toUpperCase() || 'TM';
                  const adminCount = (teamData?.members || []).filter((m: any) => m.role === 'ADMIN').length;
                  const disableDelete = member.role === 'ADMIN' && adminCount <= 1;
                  return (
                  <tr key={member._id}>
                    <td style={{ padding: 12, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, #4f80ff, #9b6fff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff' }}>{initials}</div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500, color: '#dde6f8' }}>{member.name}</div>
                          <div style={{ fontSize: 11.5, color: '#4d5f82' }}>{member.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: 12, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      <span style={{ fontSize: 12.5, color: '#8394b8' }}>{member.department || '-'}</span>
                    </td>
                    <td style={{ padding: 12, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 10.5, fontWeight: 600, background: member.role === 'ADMIN' ? 'rgba(79,128,255,0.12)' : member.role === 'MANAGER' ? 'rgba(32,217,160,0.10)' : 'rgba(245,187,58,0.10)', color: member.role === 'ADMIN' ? '#4f80ff' : member.role === 'MANAGER' ? '#20d9a0' : '#f5bb3a' }}>{member.role}</span>
                    </td>
                    <td style={{ padding: 12, fontSize: 13, color: '#8394b8', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{member.createdAt ? new Date(member.createdAt).toLocaleDateString() : '-'}</td>
                    <td style={{ padding: 12, borderBottom: '1px solid rgba(255,255,255,0.07)' }}><span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 10.5, fontWeight: 600, background: member.status === 'ACTIVE' ? 'rgba(32,217,160,0.10)' : 'rgba(245,187,58,0.10)', color: member.status === 'ACTIVE' ? '#20d9a0' : '#f5bb3a' }}>{member.status}</span></td>
                    <td style={{ padding: 12, borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', gap: 8 }}>
                      <button
                        style={ghostBtnStyle}
                        disabled={currentUserRole !== 'ADMIN'}
                        onClick={() => {
                          if (currentUserRole !== 'ADMIN') return;
                          setEditingMember(member);
                          setMemberName(member.name);
                          setMemberEmail(member.email);
                          setMemberDepartment(member.department || '');
                          setMemberRole(member.role || 'MEMBER');
                          setInviteModalOpen(true);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        style={{ ...ghostBtnStyle, background: 'rgba(244,102,92,0.12)', color: '#f4665c', border: '1px solid rgba(244,102,92,0.25)', opacity: disableDelete || currentUserRole !== 'ADMIN' ? 0.5 : 1, cursor: disableDelete || currentUserRole !== 'ADMIN' ? 'not-allowed' : 'pointer' }}
                        disabled={disableDelete || currentUserRole !== 'ADMIN'}
                        onClick={() => {
                          if (disableDelete || currentUserRole !== 'ADMIN') return;
                          if (confirm('Delete this team member?')) deleteMemberMutation.mutate(member._id);
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                )})}
              </tbody>
            </table>
            {!(teamData?.members || []).length && (
              <div style={{ fontSize: 12, color: '#4d5f82', marginTop: 12 }}>No team members added yet.</div>
            )}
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
                <div style={passwordFieldWrapperStyle}>
                  <input type={showCurrentPassword ? 'text' : 'password'} style={{ ...inputStyle, marginBottom: 0, paddingRight: 42 }} placeholder="Enter current password" />
                  <button type="button" onClick={() => setShowCurrentPassword((prev) => !prev)} style={passwordToggleStyle} aria-label="Toggle current password visibility">
                    {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
                <div>
                  <label style={labelStyle2}>New Password</label>
                  <div style={passwordFieldWrapperStyle}>
                    <input type={showNewPassword ? 'text' : 'password'} style={{ ...inputStyle, marginBottom: 0, paddingRight: 42 }} placeholder="Min 8 characters" />
                    <button type="button" onClick={() => setShowNewPassword((prev) => !prev)} style={passwordToggleStyle} aria-label="Toggle new password visibility">
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label style={labelStyle2}>Confirm Password</label>
                  <div style={passwordFieldWrapperStyle}>
                    <input type={showConfirmNewPassword ? 'text' : 'password'} style={{ ...inputStyle, marginBottom: 0, paddingRight: 42 }} placeholder="Repeat new password" />
                    <button type="button" onClick={() => setShowConfirmNewPassword((prev) => !prev)} style={passwordToggleStyle} aria-label="Toggle confirm password visibility">
                      {showConfirmNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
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
        {inviteModalOpen && (
          <div style={modalOverlayStyle} onClick={() => setInviteModalOpen(false)}>
            <div style={{ ...modalStyle, width: 480 }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 600, color: '#dde6f8' }}>
                  {editingMember ? 'Edit Team Member' : 'Invite Team Member'}
                </div>
                <button onClick={() => setInviteModalOpen(false)} style={modalCloseStyle}>✕</button>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle2}>Name</label>
                <input value={memberName} onChange={(e) => setMemberName(e.target.value)} style={inputStyle} />
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle2}>Email</label>
                <input value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} type="email" style={inputStyle} />
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={labelStyle2}>Department</label>
                <input value={memberDepartment} onChange={(e) => setMemberDepartment(e.target.value)} style={inputStyle} />
              </div>
              {editingMember && currentUserRole === 'ADMIN' && (
                <div style={{ marginBottom: 16 }}>
                  <label style={labelStyle2}>Role</label>
                  <select value={memberRole} onChange={(e) => setMemberRole(e.target.value as 'ADMIN' | 'MANAGER' | 'MEMBER')} style={inputStyle}>
                    <option value="ADMIN">Admin</option>
                    <option value="MANAGER">Manager</option>
                    <option value="MEMBER">Member</option>
                  </select>
                </div>
              )}
              {!editingMember && (
                <div style={{ marginBottom: 16, fontSize: 12, color: '#8394b8' }}>
                  Default role for invited users: <strong style={{ color: '#dde6f8' }}>MEMBER</strong>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button style={ghostBtnStyle} onClick={() => setInviteModalOpen(false)}>Cancel</button>
                <button
                  style={primaryBtnStyle}
                  onClick={() => {
                    if (!memberName.trim() || !memberEmail.trim() || !memberDepartment.trim()) {
                      toast.error('Please fill all fields');
                      return;
                    }
                    if (editingMember) {
                      updateMemberMutation.mutate({
                        id: editingMember._id,
                        data: { name: memberName.trim(), email: memberEmail.trim(), department: memberDepartment.trim(), role: memberRole }
                      });
                    } else {
                      inviteMutation.mutate({
                        name: memberName.trim(),
                        email: memberEmail.trim(),
                        department: memberDepartment.trim()
                      });
                    }
                  }}
                >
                  {editingMember ? 'Save Changes' : 'Send Invite'}
                </button>
              </div>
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
      const result = await testConnection({
        portalType: selectedPortal.apiType,
        credentials: {
          email: email || undefined,
          password: password || undefined,
          accessToken: authorizationComplete ? 'authorized' : undefined
        }
      });
      if (result?.isValid) {
        toast.success(result.message || 'Connection test successful');
      } else {
        toast.error(result?.message || 'Connection test failed');
      }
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

const passwordFieldWrapperStyle: React.CSSProperties = {
  position: 'relative',
  width: '100%'
};

const passwordToggleStyle: React.CSSProperties = {
  position: 'absolute',
  right: 10,
  top: '50%',
  transform: 'translateY(-50%)',
  background: 'transparent',
  border: 'none',
  color: '#8394b8',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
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

const screenToPath: Record<string, string> = {
  dashboard: '/Dashboard',
  reviews: '/reviews',
  profiles: '/profiles',
  analytics: '/analytics',
  notifications: '/notifications',
  settings: '/settings'
};

const pathToScreen = (path: string) => {
  const normalized = path.toLowerCase();
  if (normalized === '/dashboard' || normalized === '/') return 'dashboard';
  if (normalized === '/reviews') return 'reviews';
  if (normalized === '/profiles') return 'profiles';
  if (normalized === '/analytics') return 'analytics';
  if (normalized === '/notifications') return 'notifications';
  if (normalized === '/settings') return 'settings';
  return null;
};

// ==================== MAIN APP ====================
export default function App() {
  const [currentScreen, setCurrentScreen] = useState(() => {
    if (typeof window === 'undefined') return 'dashboard';
    return pathToScreen(window.location.pathname) || 'dashboard';
  });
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
  const [searchQuery, setSearchQuery] = useState('');
  const userMenuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  // All hooks must be called before any conditional returns!
  // Note: settingsData and profilesData are used in child components via queries
  const { data: appSettingsData } = useQuery({ queryKey: ['settings'], queryFn: getSettings, enabled: !!token });
  const { data: profilesData } = useQuery({ queryKey: ['profiles'], queryFn: getProfiles });
  const { data: notificationsData } = useQuery({ queryKey: ['notifications'], queryFn: getNotifications });
  const { data: reviewsData } = useQuery({ queryKey: ['reviews', { limit: 100 }], queryFn: () => getReviews({ limit: 100 }) });
  const { data: analyticsData } = useQuery({ queryKey: ['analytics', '7d'], queryFn: () => getAnalytics('7d') });
  const unreadNotifications = notificationsData?.notifications?.filter((n: any) => !n.isRead).length || 0;
  const hasNewReview = (reviewsData?.reviews || []).some((review: any) => review.status === 'PENDING');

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
    setCurrentScreen('dashboard');
    localStorage.setItem('replyiq-auth', JSON.stringify({ state: { token: newToken, user: newUser } }));
    navigate('/Dashboard', { replace: true });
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
      await respondReview(id, { finalText: text });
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
      const profiles = profilesData?.profiles || [];
      if (profiles.length === 0) {
        toast('No profiles connected yet');
        return;
      }
      await Promise.allSettled(profiles.map((profile: any) => syncProfile(profile._id)));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['profiles'] }),
        queryClient.invalidateQueries({ queryKey: ['reviews'] }),
        queryClient.invalidateQueries({ queryKey: ['analytics'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] })
      ]);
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

  useEffect(() => {
    if (!token) return;
    const authPaths = ['/login', '/register', '/forgot-password', '/reset-password', '/accept-invite'];
    if (authPaths.includes(location.pathname.toLowerCase())) {
      navigate('/Dashboard', { replace: true });
      return;
    }
    const routeScreen = pathToScreen(location.pathname);
    if (routeScreen && routeScreen !== currentScreen) {
      setCurrentScreen(routeScreen);
    }
  }, [token, location.pathname]);

  useEffect(() => {
    if (!token) return;
    const expectedPath = screenToPath[currentScreen] || '/Dashboard';
    if (location.pathname !== expectedPath) {
      navigate(expectedPath, { replace: true });
    }
  }, [token, currentScreen]);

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
          <Route path="/accept-invite" element={<AcceptInviteScreen onLogin={handleLogin} />} />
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
  const organizationDisplayName = appSettingsData?.organization?.name || user?.organizationName || 'Your Business';
  const organizationInitial = organizationDisplayName.charAt(0).toUpperCase();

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

      <div style={{ filter: darkModeEnabled ? 'none' : 'invert(1) hue-rotate(180deg)', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 240, background: '#0d1228', borderRight: '1px solid rgba(255,255,255,0.07)',
        display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100
      }}>
        <div
          style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid rgba(255,255,255,0.07)', cursor: 'pointer' }}
          onClick={() => setCurrentScreen('dashboard')}
          title="Go to dashboard home"
        >
          <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #4f80ff, #7c6fff)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Sora', sans-serif", fontSize: 15, fontWeight: 700, color: '#fff' }}>
            {organizationInitial}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 150 }}>
              {organizationDisplayName}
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
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reviews, profiles..."
              style={{ background: 'none', border: 'none', outline: 'none', color: '#dde6f8', fontSize: 13, width: '100%', fontFamily: "'Outfit', sans-serif" }}
            />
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
              {(unreadNotifications > 0 || hasNewReview) && <span style={{ position: 'absolute', top: 7, right: 7, width: 7, height: 7, background: '#f4665c', borderRadius: '50%' }}></span>}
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
                    { icon: <User size={16} />, label: 'My Profile', action: () => openSettingsTab('profile') },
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
          {currentScreen === 'dashboard' && <DashboardScreen onNavigate={setCurrentScreen} onOpenReview={handleOpenReview} onOpenProfile={() => setAddProfileModalOpen(true)} searchQuery={searchQuery} />}
          {currentScreen === 'reviews' && <ReviewsScreen onOpenReview={handleOpenReview} searchQuery={searchQuery} />}
          {currentScreen === 'profiles' && <ProfilesScreen onOpenAddModal={() => setAddProfileModalOpen(true)} searchQuery={searchQuery} />}
          {currentScreen === 'analytics' && <AnalyticsScreen />}
          {currentScreen === 'notifications' && <NotificationsScreen />}
          {currentScreen === 'settings' && <SettingsScreen onLogout={handleLogout} initialTab={settingsTab} />}
        </div>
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

