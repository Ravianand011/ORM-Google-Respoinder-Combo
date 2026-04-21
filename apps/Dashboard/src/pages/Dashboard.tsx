import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiStar, FiSearch, FiBell, FiRefreshCw } from 'react-icons/fi';
import { getReviews, getAnalytics, getProfiles, respondReview, ignoreReview, getSettings } from '../services/api';
import { useAuthStore } from '../store/auth';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

// Star Rating Component
const StarRating = ({ rating, size = 14 }: { rating: number; size?: number }) => (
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

// Sentiment Badge
const SentimentBadge = ({ sentiment }: { sentiment: string }) => {
  const styles: Record<string, { bg: string; text: string }> = {
    POSITIVE: { bg: 'rgba(32,217,160,0.10)', text: '#20d9a0' },
    NEUTRAL: { bg: 'rgba(245,187,58,0.10)', text: '#f5bb3a' },
    NEGATIVE: { bg: 'rgba(244,102,92,0.10)', text: '#f4665c' },
  };
  const style = styles[sentiment] || styles.NEUTRAL;
  return (
    <span style={{
      fontSize: '10.5px', fontWeight: 600, padding: '2px 8px', borderRadius: '6px',
      background: style.bg, color: style.text
    }}>
      {sentiment}
    </span>
  );
};

// Status Badge
const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, { bg: string; text: string }> = {
    PENDING: { bg: 'rgba(79,128,255,0.12)', text: '#4f80ff' },
    RESPONDED: { bg: 'rgba(32,217,160,0.08)', text: '#20d9a0' },
    IGNORED: { bg: 'rgba(255,255,255,0.05)', text: '#8394b8' },
  };
  const style = styles[status] || styles.PENDING;
  return (
    <span style={{
      fontSize: '10.5px', fontWeight: 600, padding: '2px 8px', borderRadius: '6px',
      background: style.bg, color: style.text
    }}>
      {status === 'PENDING' ? 'Pending' : status === 'RESPONDED' ? 'Responded' : 'Ignored'}
    </span>
  );
};

// Portal Icon
const PortalIcon = ({ portal }: { portal: string }) => {
  const icons: Record<string, string> = {
    'GOOGLE_MY_BUSINESS': '🔵', 'GOOGLE_MAPS': '🗺️', 'YELP': '⭐', 'ZOMATO': '🍽️',
  };
  return (
    <div style={{
      width: '36px', height: '36px', borderRadius: '9px',
      background: 'rgba(66,133,244,0.15)', border: '1px solid rgba(66,133,244,0.2)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px'
    }}>
      {icons[portal] || '🔵'}
    </div>
  );
};

// Sparkline
const Sparkline = ({ data, color = '#4f80ff' }: { data: number[]; color?: string }) => {
  const max = Math.max(...data);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', marginTop: '6px', height: '36px' }}>
      {data.map((val, i) => (
        <div key={i} style={{
          flex: 1, background: color, borderRadius: '2px 2px 0 0',
          opacity: i === data.length - 1 ? 0.9 : 0.3, minHeight: '4px', height: `${(val / max) * 100}%`
        }} />
      ))}
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [reviewModal, setReviewModal] = useState<any>(null);
  const [filter, setFilter] = useState('all');

  // Fetch settings for org name
  const { data: settingsData } = useQuery({
    queryKey: ['settings'],
    queryFn: getSettings,
    enabled: !!user
  });

  const orgName = settingsData?.organization?.name || user?.organizationId?.toString().slice(-8) || 'Organization';

  const { data: reviewsData } = useQuery({ queryKey: ['reviews', { limit: 50 }], queryFn: () => getReviews({ limit: 50 }) });
  const { data: analyticsData } = useQuery({ queryKey: ['analytics', '7d'], queryFn: () => getAnalytics('7d') });
  const { data: profilesData } = useQuery({ queryKey: ['profiles'], queryFn: getProfiles });

  const respondMutation = useMutation({
    mutationFn: ({ id, finalText }: { id: string; finalText: string }) => respondReview(id, { finalText }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['reviews'] }); toast.success('Response posted!'); setReviewModal(null); },
    onError: () => toast.error('Failed to post response')
  });

  const ignoreMutation = useMutation({
    mutationFn: (id: string) => ignoreReview(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['reviews'] }); toast.success('Review ignored'); setReviewModal(null); }
  });

  const filteredReviews = reviewsData?.reviews?.filter((r: any) => filter === 'all' || r.status === filter) || [];
  const pendingCount = filteredReviews.filter((r: any) => r.status === 'PENDING').length;

  const stats = { total: analyticsData?.totalReviews || 0, pending: pendingCount, avgRating: analyticsData?.avgRating || 0, responseRate: analyticsData?.responseRate || 0 };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', badge: 0, icon: '📊' },
    { id: 'reviews', label: 'Reviews', badge: pendingCount, icon: '💬' },
    { id: 'profiles', label: 'Profiles', badge: profilesData?.profiles?.length || 0, icon: '🔗' },
    { id: 'analytics', label: 'Analytics', badge: 0, icon: '📈' },
    { id: 'notifications', label: 'Notifications', badge: 0, icon: '🔔' },
    { id: 'settings', label: 'Settings', badge: 0, icon: '⚙️' },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        :root { --bg: #07091a; --bg2: #0d1228; --bg3: #121935; --bg4: #18213f; --border: rgba(255,255,255,0.07); --accent: #4f80ff; --txt: #dde6f8; --txt2: #8394b8; --txt3: #4d5f82; --pos: #20d9a0; --neg: #f4665c; --neu: #f5bb3a; }
        body { font-family: 'Outfit', sans-serif; background: var(--bg); color: var(--txt); }
        .sidebar { width: 240px; background: var(--bg2); border-right: 1px solid var(--border); position: fixed; top: 0; left: 0; height: 100vh; display: flex; flex-direction: column; }
        .main { margin-left: 240px; min-height: 100vh; background: var(--bg); }
        .topbar { background: var(--bg2); border-bottom: 1px solid var(--border); padding: 0 28px; height: 60px; display: flex; align-items: center; gap: 16px; }
        .content { padding: 28px; }
        .nav-item { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 8px; cursor: pointer; color: var(--txt2); font-size: 13.5px; font-weight: 500; margin: 2px 8px; transition: all .18s; }
        .nav-item:hover { background: var(--bg3); color: var(--txt); }
        .nav-item.active { background: rgba(79,128,255,0.18); color: var(--accent); }
        .nav-badge { margin-left: auto; background: var(--neg); color: #fff; font-size: 10px; font-weight: 700; padding: 1px 6px; border-radius: 10px; }
        .stats-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 14px; margin-bottom: 24px; }
        .stat-card { background: var(--bg2); border: 1px solid var(--border); border-radius: 12px; padding: 18px 20px; position: relative; }
        .stat-card.blue::after, .stat-card.green::after, .stat-card.red::after, .stat-card.yellow::after, .stat-card.purple::after { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; border-radius: 12px 12px 0 0; }
        .stat-card.blue::after { background: linear-gradient(90deg, var(--accent), #7c6fff); }
        .stat-card.green::after { background: linear-gradient(90deg, var(--pos), #0ef0b8); }
        .stat-card.red::after { background: linear-gradient(90deg, var(--neg), #ff9a94); }
        .stat-card.yellow::after { background: linear-gradient(90deg, var(--neu), #ffd97a); }
        .stat-card.purple::after { background: linear-gradient(90deg, #9b6fff, #c084fc); }
        .stat-label { font-size: 11.5px; color: var(--txt3); font-weight: 500; text-transform: uppercase; letter-spacing: .6px; margin-bottom: 10px; }
        .stat-value { font-family: 'Sora', sans-serif; font-size: 26px; font-weight: 700; line-height: 1; margin-bottom: 6px; }
        .stat-change { font-size: 12px; color: var(--pos); }
        .card { background: var(--bg2); border: 1px solid var(--border); border-radius: 12px; padding: 20px 22px; }
        .card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
        .card-title { font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 600; }
        .card-action { font-size: 12px; color: var(--accent); cursor: pointer; }
        .grid-2 { display: grid; grid-template-columns: 1fr 360px; gap: 18px; margin-bottom: 18px; }
        .review-item { display: flex; gap: 14px; padding: 12px; border-radius: 8px; cursor: pointer; transition: background .15s; }
        .review-item:hover { background: var(--bg3); }
        .review-meta { flex: 1; min-width: 0; }
        .review-top { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
        .reviewer-name { font-size: 13px; font-weight: 600; }
        .review-text { font-size: 12.5px; color: var(--txt2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 6px; }
        .review-footer { display: flex; align-items: center; gap: 8px; }
        .review-time { font-size: 11px; color: var(--txt3); }
        .activity-item { display: flex; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
        .activity-dot { width: 8px; height: 8px; border-radius: 50%; margin-top: 5px; }
        .activity-text { font-size: 12.5px; color: var(--txt2); line-height: 1.5; }
        .activity-text strong { color: var(--txt); font-weight: 600; }
        .sentiment-bar-wrap { flex: 1; height: 7px; background: rgba(255,255,255,0.06); border-radius: 4px; }
        .bar-pos { background: linear-gradient(90deg, var(--pos), #0ef0b8); }
        .bar-neu { background: linear-gradient(90deg, var(--neu), #ffd97a); }
        .bar-neg { background: linear-gradient(90deg, var(--neg), #ff9a94); }
        .btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 8px; font-size: 12.5px; font-weight: 600; cursor: pointer; border: none; }
        .btn-primary { background: var(--accent); color: #fff; }
        .btn-ghost { background: var(--bg3); color: var(--txt2); }
        .filter-group { display: flex; background: var(--bg2); border: 1px solid var(--border); border-radius: 8px; overflow: hidden; }
        .filter-btn { padding: 7px 14px; font-size: 12.5px; font-weight: 500; color: var(--txt2); cursor: pointer; border: none; background: none; }
        .filter-btn.active { background: var(--accent); color: #fff; }
        .search-bar { display: flex; align-items: center; gap: 8px; background: var(--bg3); border: 1px solid var(--border); border-radius: 8px; padding: 7px 14px; width: 240px; }
        .search-bar input { background: none; border: none; outline: none; color: var(--txt); font-size: 13px; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.65); z-index: 999; display: none; align-items: center; justify-content: center; }
        .modal-overlay.open { display: flex; }
        .modal { background: var(--bg2); border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; width: 480px; padding: 28px; }
        @media(max-width: 1100px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } .grid-2 { grid-template-columns: 1fr; } }
      `}</style>

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div style={{ padding: '24px 20px', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg, var(--accent), #7c6fff)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Sora', sans-serif", fontSize: 15, fontWeight: 700, color: '#fff' }}>R</div>
          <span style={{ fontFamily: "'Sora', sans-serif", fontSize: 17, fontWeight: 700 }}>Reply<span style={{ color: 'var(--accent)' }}>IQ</span></span>
        </div>
        <nav style={{ flex: 1, padding: '14px 10px' }}>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '1.2px', color: 'var(--txt3)', textTransform: 'uppercase', padding: '14px 10px 6px' }}>Main</div>
          {navItems.slice(0, 4).map((item) => (
            <div key={item.id} className={`nav-item ${activeScreen === item.id ? 'active' : ''}`} onClick={() => { if (item.id === 'profiles') navigate('/profiles'); else if (item.id === 'analytics') navigate('/analytics'); else if (item.id === 'notifications') navigate('/notifications'); else if (item.id === 'settings') navigate('/settings'); else setActiveScreen(item.id); }}>
              <span>{item.icon}</span> {item.label}
              {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
            </div>
          ))}
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '1.2px', color: 'var(--txt3)', textTransform: 'uppercase', padding: '14px 10px 6px' }}>Manage</div>
          {navItems.slice(4).map((item) => (
            <div key={item.id} className={`nav-item ${activeScreen === item.id ? 'active' : ''}`} onClick={() => { if (item.id === 'profiles') navigate('/profiles'); else if (item.id === 'analytics') navigate('/analytics'); else if (item.id === 'notifications') navigate('/notifications'); else if (item.id === 'settings') navigate('/settings'); else setActiveScreen(item.id); }}>
              <span>{item.icon}</span> {item.label}
              {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
            </div>
          ))}
        </nav>
        <div style={{ padding: '14px 10px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: 'var(--bg3)', borderRadius: 8, cursor: 'pointer' }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg, #4f80ff,#9b59ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>ZK</div>
            <div><div style={{ fontSize: '12.5px', fontWeight: 600 }}>{orgName}</div><div style={{ fontSize: '10.5px', color: 'var(--txt3)' }}>Pro Plan · {profilesData?.profiles?.length || 0} profiles</div></div>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className="main">
        {/* TOPBAR */}
        <div className="topbar">
          <div style={{ flex: 1, fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 600 }}>
            {activeScreen === 'dashboard' && 'Dashboard / Overview'}
            {activeScreen === 'reviews' && 'Reviews / Feed'}
          </div>
          <div className="search-bar"><FiSearch size={14} color="var(--txt3)" /><input type="text" placeholder="Search reviews, profiles…" /></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '11.5px', color: 'var(--pos)' }}><span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--pos)' }}></span>Syncing</div>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--bg3)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}><FiBell size={16} color="var(--txt2)" /><span style={{ position: 'absolute', top: 7, right: 7, width: 7, height: 7, background: 'var(--neg)', borderRadius: '50%' }}></span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px 5px 5px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 20 }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'linear-gradient(135deg, var(--pos), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff' }}>AK</div>
              <span style={{ fontSize: '12.5px', fontWeight: 500 }}>Arjun K.</span>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="content">
          {/* DASHBOARD */}
          <div style={{ display: activeScreen === 'dashboard' ? 'block' : 'none' }}>
            <div className="stats-grid">
              <div className="stat-card blue"><div className="stat-label">Total Reviews</div><div className="stat-value">{stats.total.toLocaleString()}</div><div className="stat-change">↑ 12% this month</div><Sparkline data={[40,55,45,70,60,80,100]} color="var(--accent)" /></div>
              <div className="stat-card red"><div className="stat-label">Pending Reply</div><div className="stat-value">{stats.pending}</div><div className="stat-change" style={{ color: 'var(--neg)' }}>↑ 3 new today</div><Sparkline data={[30,60,20,50,40,70,100]} color="var(--neg)" /></div>
              <div className="stat-card yellow"><div className="stat-label">Avg. Rating</div><div className="stat-value">{stats.avgRating.toFixed(1)} ★</div><div className="stat-change">↑ 0.2 vs last month</div><Sparkline data={[70,75,72,80,78,84,90]} color="var(--neu)" /></div>
              <div className="stat-card green"><div className="stat-label">Response Rate</div><div className="stat-value">{stats.responseRate}%</div><div className="stat-change">↑ 5% improvement</div><Sparkline data={[60,65,70,75,80,85,92]} color="var(--pos)" /></div>
              <div className="stat-card purple"><div className="stat-label">Auto-posted Today</div><div className="stat-value">31</div><div className="stat-change">of 34 reviews</div><Sparkline data={[50,60,45,75,65,85,100]} color="#9b6fff" /></div>
            </div>

            <div className="grid-2">
              <div className="card">
                <div className="card-header"><span className="card-title">Recent Reviews</span><span className="card-action" onClick={() => setActiveScreen('reviews')}>View all →</span></div>
                {filteredReviews.slice(0, 4).map((review: any) => (
                  <div key={review._id} className="review-item" onClick={() => setReviewModal(review)}>
                    <PortalIcon portal={review.profileId?.portalType || 'GOOGLE_MY_BUSINESS'} />
                    <div className="review-meta">
                      <div className="review-top"><span className="reviewer-name">{review.reviewerName}</span><StarRating rating={review.rating} /></div>
                      <div className="review-text">{review.reviewText}</div>
                      <div className="review-footer"><span className="review-time">{formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}</span><SentimentBadge sentiment={review.sentiment} /><StatusBadge status={review.status} /></div>
                    </div>
                  </div>
                ))}
                {filteredReviews.length === 0 && <div style={{ textAlign: 'center', padding: 32, color: 'var(--txt3)' }}>No reviews found</div>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="card">
                  <div className="card-header"><span className="card-title">Sentiment Breakdown</span><span style={{ fontSize: 11, color: 'var(--txt3)' }}>Last 30 days</span></div>
                  {['Positive', 'Neutral', 'Negative'].map((sent) => {
                    const pct = sent === 'Positive' ? 65 : sent === 'Neutral' ? 23 : 12;
                    const color = sent === 'Positive' ? 'var(--pos)' : sent === 'Neutral' ? 'var(--neu)' : 'var(--neg)';
                    return (
                      <div key={sent} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                        <span style={{ fontSize: 12, color: 'var(--txt2)', width: 70 }}>{sent}</span>
                        <div className="sentiment-bar-wrap"><div className={`bar-${sent.toLowerCase().slice(0,3)}`} style={{ width: `${pct}%` }}></div></div>
                        <span style={{ fontSize: 12, fontWeight: 600, width: 36, textAlign: 'right', color }}>{pct}%</span>
                      </div>
                    );
                  })}
                </div>
                <div className="card" style={{ flex: 1 }}>
                  <div className="card-header"><span className="card-title">Activity</span></div>
                  {[
                    { dot: 'var(--pos)', text: '<strong>Auto-replied</strong> to recent review on Google', time: '2 min ago' },
                    { dot: 'var(--neg)', text: '<strong>Negative review</strong> flagged — awaiting approval', time: '18 min ago' },
                    { dot: 'var(--accent)', text: 'Profile <strong>Zestful Kitchen — CP</strong> synced', time: '35 min ago' },
                    { dot: 'var(--neu)', text: 'New review from <strong>Dev Kapoor</strong> (4★)', time: '1 hr ago' },
                  ].map((item, i) => (
                    <div key={i} className="activity-item">
                      <div className="activity-dot" style={{ background: item.dot }}></div>
                      <div className="activity-content"><div className="activity-text" dangerouslySetInnerHTML={{ __html: item.text }}></div><div style={{ fontSize: 11, color: 'var(--txt3)', marginTop: 2 }}>{item.time}</div></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* REVIEWS */}
          <div style={{ display: activeScreen === 'reviews' ? 'block' : 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <div className="filter-group">
                <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
                <button className={`filter-btn ${filter === 'PENDING' ? 'active' : ''}`} onClick={() => setFilter('PENDING')}>Pending <span style={{ background: 'var(--neg)', color: '#fff', fontSize: 9, padding: '1px 5px', borderRadius: 8, marginLeft: 4 }}>{stats.pending}</span></button>
                <button className={`filter-btn ${filter === 'RESPONDED' ? 'active' : ''}`} onClick={() => setFilter('RESPONDED')}>Responded</button>
                <button className={`filter-btn ${filter === 'IGNORED' ? 'active' : ''}`} onClick={() => setFilter('IGNORED')}>Ignored</button>
              </div>
            </div>
            {filteredReviews.map((review: any) => (
              <div key={review._id} className="card" style={{ marginBottom: 10, padding: 16, display: 'flex', gap: 16, cursor: 'pointer' }} onClick={() => setReviewModal(review)}>
                <PortalIcon portal={review.profileId?.portalType || 'GOOGLE_MY_BUSINESS'} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{review.reviewerName}</span>
                    <StarRating rating={review.rating} size={12} />
                    <SentimentBadge sentiment={review.sentiment} />
                    <StatusBadge status={review.status} />
                    <span style={{ marginLeft: 'auto', fontSize: '11.5px', color: 'var(--txt3)' }}>{review.profileId?.profileName} · {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}</span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--txt2)', lineHeight: 1.6, marginBottom: 10 }}>{review.reviewText}</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); setReviewModal(review); }}>✓ Post Response</button>
                    <button className="btn btn-ghost btn-sm" onClick={(e) => e.stopPropagation()}>✏️ Edit</button>
                    <button className="btn btn-ghost btn-sm" onClick={(e) => e.stopPropagation()}>Ignore</button>
                  </div>
                </div>
              </div>
            ))}
            {filteredReviews.length === 0 && <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--txt3)' }}>No reviews found</div>}
          </div>
        </div>
      </div>

      {/* REVIEW MODAL */}
      <div className={`modal-overlay ${reviewModal ? 'open' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setReviewModal(null); }}>
        {reviewModal && (
          <div className="modal" style={{ width: 560 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
              <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 600 }}>Review Detail</div>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--bg3)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} onClick={() => setReviewModal(null)}>✕</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ background: 'var(--bg3)', borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--txt3)', textTransform: 'uppercase', marginBottom: 8 }}>Customer Review</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #7c6fff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff' }}>{reviewModal.reviewerName?.[0]}</div>
                  <div><div style={{ fontSize: 14, fontWeight: 600 }}>{reviewModal.reviewerName}</div><div style={{ fontSize: '11.5px', color: 'var(--txt3)' }}>{reviewModal.profileId?.profileName} · {reviewModal.rating}★ · just now</div></div>
                  <SentimentBadge sentiment={reviewModal.sentiment} />
                </div>
                <div style={{ fontSize: '13.5px', color: 'var(--txt2)', lineHeight: 1.65 }}>{reviewModal.reviewText}</div>
              </div>
              <div style={{ background: 'var(--bg3)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase' }}>✦ AI Generated Response</div>
                  <button className="btn btn-ghost btn-sm"><FiRefreshCw size={14} /> Regenerate</button>
                </div>
                <textarea style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: 'var(--txt)', fontSize: 13, fontFamily: "'Outfit', sans-serif", lineHeight: 1.65, resize: 'vertical', minHeight: 80 }} defaultValue="Thank you so much for your kind words! We're thrilled to hear you loved the experience. Your feedback motivates our entire team. We look forward to welcoming you again soon!" />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => respondMutation.mutate({ id: reviewModal._id, finalText: 'Thank you for your feedback!' })}>✓ Post Response</button>
                <button className="btn btn-ghost" onClick={() => ignoreMutation.mutate(reviewModal._id)}>Mark as Ignored</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}