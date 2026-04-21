import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getAnalytics, getSettings, getProfiles } from '../services/api';
import { useAuthStore } from '../store/auth';
const Sparkline = ({ data, color = '#4f80ff' }: { data: number[]; color?: string }) => {
  const max = Math.max(...data, 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '36px' }}>
      {data.map((val, i) => (
        <div key={i} style={{
          flex: 1, background: color, borderRadius: '2px 2px 0 0',
          opacity: i === data.length - 1 ? 0.9 : 0.3, minHeight: '4px', height: `${(val / max) * 100}%`
        }} />
      ))}
    </div>
  );
};

export default function Analytics() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [range, setRange] = useState('7d');
  const [activeScreen, setActiveScreen] = useState('analytics');

  // Fetch settings for org name
  const { data: settingsData } = useQuery({
    queryKey: ['settings'],
    queryFn: getSettings,
    enabled: !!user
  });

  const orgName = settingsData?.organization?.name || 'Organization';

  const { data: profilesData } = useQuery({
    queryKey: ['profiles'],
    queryFn: getProfiles,
    enabled: !!user
  });

  const { data, isLoading } = useQuery({
    queryKey: ['analytics', range],
    queryFn: () => getAnalytics(range),
    enabled: !!range
  });

  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
  const maxCount = data?.reviewsByDay?.reduce((max: number, item: any) => Math.max(max, item.count), 0) || 1;

  const total = data?.totalReviews || 0;
  const avgRating = data?.avgRating || 0;
  const responseRate = data?.responseRate || 0;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'reviews', label: 'Reviews', icon: '💬' },
    { id: 'profiles', label: 'Profiles', icon: '🔗' },
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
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
        .btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 8px; font-size: 12.5px; font-weight: 600; cursor: pointer; border: none; }
        .btn-primary { background: var(--accent); color: #fff; }
        .btn-secondary { background: var(--bg3); color: var(--txt); border: 1px solid var(--border); }
        .card { background: var(--bg2); border: 1px solid var(--border); border-radius: 12px; padding: 20px 22px; }
        .page-title { font-family: 'Sora', sans-serif; fontSize: 22px; font-weight: 600; margin-bottom: 24px; }
        .stat-card { background: var(--bg2); border: 1px solid var(--border); border-radius: 12px; padding: 18px 20px; position: relative; }
        .stat-card.blue::after, .stat-card.green::after, .stat-card.red::after, .stat-card.yellow::after { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; border-radius: 12px 12px 0 0; }
        .stat-card.blue::after { background: linear-gradient(90deg, var(--accent), #7c6fff); }
        .stat-card.green::after { background: linear-gradient(90deg, var(--pos), #0ef0b8); }
        .stat-card.red::after { background: linear-gradient(90deg, var(--neg), #ff9a94); }
        .stat-card.yellow::after { background: linear-gradient(90deg, var(--neu), #ffd97a); }
        .stat-label { font-size: 11.5px; color: var(--txt3); font-weight: 500; text-transform: uppercase; letter-spacing: .6px; margin-bottom: 10px; }
        .stat-value { font-family: 'Sora', sans-serif; font-size: 26px; font-weight: 700; line-height: 1; margin-bottom: 6px; }
        .stat-change { font-size: 12px; color: var(--pos); }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 24px; }
        .card-title { font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 600; margin-bottom: 16px; }
        .sentiment-bar { display: flex; height: 24px; border-radius: 6px; overflow: hidden; margin-bottom: 12px; }
        .bar-segment { height: 100%; }
        .sentiment-legend { display: flex; gap: 16px; font-size: 12.5px; }
        .legend-item { display: flex; align-items: center; gap: 6px; }
        .legend-dot { width: 8px; height: 8px; border-radius: 50%; }
        .chart-bar { background: var(--accent); border-radius: 2px 2px 0 0; min-height: 4px; }
        .table { width: 100%; border-collapse: collapse; }
        .table th { text-align: left; padding: 12px; font-size: 12px; font-weight: 600; color: var(--txt3); text-transform: uppercase; letter-spacing: .5px; border-bottom: 1px solid var(--border); }
        .table td { padding: 14px 12px; font-size: 13.5px; border-bottom: 1px solid var(--border); }
        .table tr:last-child td { border-bottom: none; }
        .table tr:hover td { background: var(--bg3); }
        .range-toggle { display: flex; background: var(--bg2); border: 1px solid var(--border); border-radius: 8px; overflow: hidden; }
        .range-btn { padding: 8px 16px; font-size: 12.5px; font-weight: 500; color: var(--txt2); cursor: pointer; border: none; background: none; }
        .range-btn.active { background: var(--accent); color: #fff; }
        .empty-state { text-align: center; padding: 48px 24px; color: var(--txt2); }
        .search-bar { display: flex; align-items: center; gap: 8px; background: var(--bg3); border: 1px solid var(--border); border-radius: 8px; padding: 7px 14px; width: 240px; }
        .search-bar input { background: none; border: none; outline: none; color: var(--txt); font-size: 13px; }
      `}</style>

      <aside className="sidebar">
        <div style={{ padding: '24px 20px', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg, var(--accent), #7c6fff)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Sora', sans-serif", fontSize: 15, fontWeight: 700, color: '#fff' }}>R</div>
          <span style={{ fontFamily: "'Sora', sans-serif", fontSize: 17, fontWeight: 700 }}>Reply<span style={{ color: 'var(--accent)' }}>IQ</span></span>
        </div>
        <nav style={{ flex: 1, padding: '14px 10px' }}>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '1.2px', color: 'var(--txt3)', textTransform: 'uppercase', padding: '14px 10px 6px' }}>Main</div>
          {navItems.slice(0, 4).map((item) => (
            <div key={item.id} className={`nav-item ${activeScreen === item.id ? 'active' : ''}`} onClick={() => { if (item.id === 'profiles') navigate('/profiles'); else if (item.id === 'analytics') navigate('/'); else if (item.id === 'notifications') navigate('/notifications'); else if (item.id === 'settings') navigate('/settings'); else setActiveScreen(item.id); }}>
              <span>{item.icon}</span> {item.label}
            </div>
          ))}
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '1.2px', color: 'var(--txt3)', textTransform: 'uppercase', padding: '14px 10px 6px' }}>Manage</div>
          {navItems.slice(4).map((item) => (
            <div key={item.id} className={`nav-item ${activeScreen === item.id ? 'active' : ''}`} onClick={() => { if (item.id === 'profiles') navigate('/profiles'); else if (item.id === 'analytics') navigate('/'); else if (item.id === 'notifications') navigate('/notifications'); else if (item.id === 'settings') navigate('/settings'); else setActiveScreen(item.id); }}>
              <span>{item.icon}</span> {item.label}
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

      <div className="main">
        <div className="topbar">
          <div style={{ flex: 1, fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 600 }}>Analytics / Insights</div>
          <div className="search-bar"><input type="text" placeholder="Search…" /></div>
        </div>

        <div className="content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div className="page-title">Analytics</div>
            <div className="range-toggle">
              <button className={`range-btn ${range === '7d' ? 'active' : ''}`} onClick={() => setRange('7d')}>7 Days</button>
              <button className={`range-btn ${range === '30d' ? 'active' : ''}`} onClick={() => setRange('30d')}>30 Days</button>
              <button className={`range-btn ${range === '90d' ? 'active' : ''}`} onClick={() => setRange('90d')}>90 Days</button>
            </div>
          </div>

          {isLoading ? (
            <div className="empty-state">Loading...</div>
          ) : (
            <>
              {/* Stats Cards */}
              <div className="stats-grid">
                <div className="stat-card blue">
                  <div className="stat-label">Total Reviews</div>
                  <div className="stat-value">{total.toLocaleString()}</div>
                  <div className="stat-change">↑ 12% this month</div>
                  <Sparkline data={[40,55,45,70,60,80,100]} color="var(--accent)" />
                </div>
                <div className="stat-card yellow">
                  <div className="stat-label">Avg Rating</div>
                  <div className="stat-value">{avgRating.toFixed(1)} ★</div>
                  <div className="stat-change">↑ 0.2 vs last month</div>
                  <Sparkline data={[70,75,72,80,78,84,90]} color="var(--neu)" />
                </div>
                <div className="stat-card green">
                  <div className="stat-label">Response Rate</div>
                  <div className="stat-value">{responseRate}%</div>
                  <div className="stat-change">↑ 5% improvement</div>
                  <Sparkline data={[60,65,70,75,80,85,92]} color="var(--pos)" />
                </div>
                <div className="stat-card red">
                  <div className="stat-label">Pending</div>
                  <div className="stat-value">12</div>
                  <div className="stat-change" style={{ color: 'var(--neg)' }}>3 urgent</div>
                  <Sparkline data={[30,20,40,35,50,45,60]} color="var(--neg)" />
                </div>
              </div>

              {/* Sentiment Breakdown */}
              <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-title">Sentiment Breakdown</div>
                <div className="sentiment-bar">
                  {data?.sentimentBreakdown && (
                    <>
                      <div className="bar-segment" style={{ width: `${(data.sentimentBreakdown.positive / (data.sentimentBreakdown.positive + data.sentimentBreakdown.neutral + data.sentimentBreakdown.negative || 1)) * 100}%`, background: 'linear-gradient(90deg, var(--pos), #0ef0b8)' }} />
                      <div className="bar-segment" style={{ width: `${(data.sentimentBreakdown.neutral / (data.sentimentBreakdown.positive + data.sentimentBreakdown.neutral + data.sentimentBreakdown.negative || 1)) * 100}%`, background: 'linear-gradient(90deg, var(--neu), #ffd97a)' }} />
                      <div className="bar-segment" style={{ width: `${(data.sentimentBreakdown.negative / (data.sentimentBreakdown.positive + data.sentimentBreakdown.neutral + data.sentimentBreakdown.negative || 1)) * 100}%`, background: 'linear-gradient(90deg, var(--neg), #ff9a94)' }} />
                    </>
                  )}
                </div>
                <div className="sentiment-legend">
                  <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--pos)' }}></span> Positive: {data?.sentimentBreakdown?.positive || 0}</span>
                  <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--neu)' }}></span> Neutral: {data?.sentimentBreakdown?.neutral || 0}</span>
                  <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--neg)' }}></span> Negative: {data?.sentimentBreakdown?.negative || 0}</span>
                </div>
              </div>

              {/* Reviews by Day */}
              <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-title">Reviews by Day</div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '150px' }}>
                  {data?.reviewsByDay?.slice(-days).map((item: any, i: number) => (
                    <div
                      key={i}
                      className="chart-bar"
                      style={{
                        flex: 1,
                        height: `${(item.count / maxCount) * 100}%`,
                      }}
                      title={`${item.date}: ${item.count} reviews`}
                    />
                  ))}
                </div>
              </div>

              {/* Top Profiles */}
              <div className="card">
                <div className="card-title">Top Profiles</div>
                {data?.topProfiles?.length === 0 ? (
                  <div style={{ color: 'var(--txt2)', padding: 20, textAlign: 'center' }}>No data yet</div>
                ) : (
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Profile</th>
                        <th style={{ textAlign: 'right' }}>Reviews</th>
                        <th style={{ textAlign: 'right' }}>Avg Rating</th>
                        <th style={{ textAlign: 'right' }}>Response Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data?.topProfiles?.map((profile: any, i: number) => (
                        <tr key={i}>
                          <td>{profile.profileName}</td>
                          <td style={{ textAlign: 'right' }}>{profile.reviewCount}</td>
                          <td style={{ textAlign: 'right' }}>{profile.avgRating.toFixed(1)} ★</td>
                          <td style={{ textAlign: 'right' }}>{profile.responseRate || 0}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
