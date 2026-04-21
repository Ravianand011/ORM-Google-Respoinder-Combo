import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FiUser, FiLock, FiUsers, FiBell, FiMessageCircle, FiCheck, FiLogOut } from 'react-icons/fi';
import { useAuthStore } from '../store/auth';
import { getSettings, updateSettings } from '../services/api';
import toast from 'react-hot-toast';

export default function Settings() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeScreen, setActiveScreen] = useState('settings');
  
  // Form state
  const [orgName, setOrgName] = useState('');
  const [userName, setUserName] = useState('');
  const [autoPost, setAutoPost] = useState(false);
  const [responseLanguage, setResponseLanguage] = useState('auto');
  const [notificationsNewReviews, setNotificationsNewReviews] = useState(true);
  const [notificationsSentiment, setNotificationsSentiment] = useState(true);

  // Fetch settings
  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: getSettings
  });

  // Set form data when settings load
  useEffect(() => {
    if (settings) {
      setOrgName(settings.organization?.name || '');
      setUserName(settings.user?.name || '');
      setAutoPost(settings.organization?.autoPost || false);
      setResponseLanguage(settings.organization?.responseLanguage || 'auto');
      setNotificationsNewReviews(settings.notifications?.newReviews ?? true);
      setNotificationsSentiment(settings.notifications?.sentiment ?? true);
    }
  }, [settings]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Settings saved!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to save settings');
    }
  });

  const handleSave = () => {
    updateMutation.mutate({
      organizationName: orgName,
      autoPost: autoPost,
      responseLanguage: responseLanguage,
      notificationsNewReviews: notificationsNewReviews,
      notificationsSentiment: notificationsSentiment
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out');
  };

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
        .btn-danger { background: rgba(244,102,92,0.15); color: var(--neg); border: 1px solid rgba(244,102,92,0.3); }
        .btn-success { background: rgba(32,217,160,0.15); color: var(--pos); border: 1px solid rgba(32,217,160,0.3); }
        .btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .input { width: 100%; padding: 10px 14px; border-radius: 8px; background: var(--bg3); border: 1px solid var(--border); color: var(--txt); font-size: 13.5px; outline: none; transition: border-color .15s; }
        .input:focus { border-color: var(--accent); }
        .input::placeholder { color: var(--txt3); }
        .input:disabled { opacity: 0.6; cursor: not-allowed; }
        select.input { cursor: pointer; }
        .form-group { margin-bottom: 16px; }
        .form-label { display: block; font-size: 12.5px; fontWeight: 500; color: var(--txt2); margin-bottom: 6px; }
        .checkbox-label { display: flex; align-items: center; gap: 10px; cursor: pointer; }
        .checkbox { width: 18px; height: 18px; accent-color: var(--accent); cursor: pointer; }
        .card { background: var(--bg2); border: 1px solid var(--border); border-radius: 12px; padding: 20px 22px; margin-bottom: 20px; }
        .card-title { font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 600; margin-bottom: 16px; }
        .page-title { font-family: 'Sora', sans-serif; fontSize: 22px; fontWeight: 600; margin-bottom: 24px; }
        .section-desc { font-size: 12.5px; color: var(--txt2); margin-top: 4px; margin-bottom: 16px; }
        .setting-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--border); }
        .setting-row:last-child { border-bottom: none; }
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
            <div key={item.id} className={`nav-item ${activeScreen === item.id ? 'active' : ''}`} onClick={() => { if (item.id === 'profiles') navigate('/profiles'); else if (item.id === 'analytics') navigate('/analytics'); else if (item.id === 'notifications') navigate('/notifications'); else if (item.id === 'settings') navigate('/'); else setActiveScreen(item.id); }}>
              <span>{item.icon}</span> {item.label}
            </div>
          ))}
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '1.2px', color: 'var(--txt3)', textTransform: 'uppercase', padding: '14px 10px 6px' }}>Manage</div>
          {navItems.slice(4).map((item) => (
            <div key={item.id} className={`nav-item ${activeScreen === item.id ? 'active' : ''}`} onClick={() => { if (item.id === 'profiles') navigate('/profiles'); else if (item.id === 'analytics') navigate('/analytics'); else if (item.id === 'notifications') navigate('/notifications'); else if (item.id === 'settings') navigate('/'); else setActiveScreen(item.id); }}>
              <span>{item.icon}</span> {item.label}
            </div>
          ))}
        </nav>
        <div style={{ padding: '14px 10px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: 'var(--bg3)', borderRadius: 8, cursor: 'pointer' }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg, #4f80ff,#9b59ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>
              {orgName ? orgName.charAt(0).toUpperCase() : 'O'}
            </div>
            <div><div style={{ fontSize: '12.5px', fontWeight: 600 }}>{orgName || 'Organization'}</div><div style={{ fontSize: '10.5px', color: 'var(--txt3)' }}>Pro Plan</div></div>
          </div>
        </div>
      </aside>

      <div className="main">
        <div className="topbar">
          <div style={{ flex: 1, fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 600 }}>Settings / Preferences</div>
          <div className="search-bar"><input type="text" placeholder="Search settings…" /></div>
        </div>

        <div className="content">
          <div className="page-title">Settings</div>

          {isLoading ? (
            <div style={{ color: 'var(--txt2)', padding: 20 }}>Loading...</div>
          ) : (
            <div style={{ maxWidth: 640 }}>
              {/* Organization */}
              <div className="card">
                <div className="card-title"><FiUser size={14} style={{ marginRight: 8 }} />Organization</div>
                
                <div className="form-group">
                  <label className="form-label">Organization Name</label>
                  <input className="input" value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="My Company" />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input className="input" value={userName} onChange={(e) => setUserName(e.target.value)} placeholder="Your name" />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="input" value={user?.email || ''} disabled />
                </div>
              </div>

              {/* Response Settings */}
              <div className="card">
                <div className="card-title"><FiMessageCircle size={14} style={{ marginRight: 8 }} />Response Settings</div>
                
                <div className="setting-row">
                  <div>
                    <div className="checkbox-label">
                      <input type="checkbox" className="checkbox" checked={autoPost} onChange={(e) => setAutoPost(e.target.checked)} />
                      <span>Auto-post positive reviews</span>
                    </div>
                    <p className="section-desc">Automatically post responses to positive reviews without approval</p>
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Response Language</label>
                  <select className="input" value={responseLanguage} onChange={(e) => setResponseLanguage(e.target.value)}>
                    <option value="auto">Auto-detect</option>
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                  </select>
                </div>
              </div>

              {/* Notifications */}
              <div className="card">
                <div className="card-title"><FiBell size={14} style={{ marginRight: 8 }} />Notifications</div>
                
                <div className="setting-row">
                  <label className="checkbox-label">
                    <input type="checkbox" className="checkbox" checked={notificationsNewReviews} onChange={(e) => setNotificationsNewReviews(e.target.checked)} />
                    <span>New reviews</span>
                  </label>
                </div>
                
                <div className="setting-row">
                  <label className="checkbox-label">
                    <input type="checkbox" className="checkbox" checked={notificationsSentiment} onChange={(e) => setNotificationsSentiment(e.target.checked)} />
                    <span>Sentiment alerts (negative reviews)</span>
                  </label>
                </div>
              </div>

              {/* Team */}
              <div className="card">
                <div className="card-title"><FiUsers size={14} style={{ marginRight: 8 }} />Team Members</div>
                <p className="section-desc">Invite team members to help manage reviews.</p>
                <button className="btn btn-secondary"><FiUser size={14} /> Invite Member</button>
              </div>

              {/* Account */}
              <div className="card">
                <div className="card-title"><FiLock size={14} style={{ marginRight: 8 }} />Account</div>
                
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn btn-secondary"><FiLock size={14} /> Change Password</button>
                  <button className="btn btn-danger" onClick={handleLogout}><FiLogOut size={14} /> Logout</button>
                </div>
              </div>

              {/* Save */}
              <button className="btn btn-primary" onClick={handleSave} disabled={updateMutation.isPending} style={{ width: '100%', justifyContent: 'center' }}>
                <FiCheck size={14} /> {updateMutation.isPending ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
