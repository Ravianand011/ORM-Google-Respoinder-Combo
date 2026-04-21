import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { FiBell, FiCheckCircle } from 'react-icons/fi';
import { getNotifications, markAsRead, markAllAsRead, getSettings, getProfiles } from '../services/api';
import { useAuthStore } from '../store/auth';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function Notifications() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [activeScreen, setActiveScreen] = useState('notifications');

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
    queryKey: ['notifications'],
    queryFn: getNotifications
  });

  const readMutation = useMutation({
    mutationFn: markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  const readAllMutation = useMutation({
    mutationFn: markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('All marked as read');
    }
  });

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
        .page-title { font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 600; margin-bottom: 24px; }
        .empty-state { text-align: center; padding: 48px 24px; color: var(--txt2); }
        .notification-item { display: flex; gap: 14px; padding: 14px; border-radius: 10px; cursor: pointer; transition: background .15s; border-left: 3px solid transparent; }
        .notification-item:hover { background: var(--bg3); }
        .notification-item.unread { background: rgba(79,128,255,0.08); border-left-color: var(--accent); }
        .notification-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .notification-icon.review { background: rgba(79,128,255,0.15); }
        .notification-icon.success { background: rgba(32,217,160,0.15); }
        .notification-icon.warning { background: rgba(245,187,58,0.15); }
        .notification-content { flex: 1; }
        .notification-message { font-size: 13.5px; line-height: 1.5; }
        .notification-time { font-size: 11.5px; color: var(--txt3); margin-top: 4px; }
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
            <div key={item.id} className={`nav-item ${activeScreen === item.id ? 'active' : ''}`} onClick={() => { if (item.id === 'profiles') navigate('/profiles'); else if (item.id === 'analytics') navigate('/analytics'); else if (item.id === 'notifications') navigate('/'); else if (item.id === 'settings') navigate('/settings'); else setActiveScreen(item.id); }}>
              <span>{item.icon}</span> {item.label}
            </div>
          ))}
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '1.2px', color: 'var(--txt3)', textTransform: 'uppercase', padding: '14px 10px 6px' }}>Manage</div>
          {navItems.slice(4).map((item) => (
            <div key={item.id} className={`nav-item ${activeScreen === item.id ? 'active' : ''}`} onClick={() => { if (item.id === 'profiles') navigate('/profiles'); else if (item.id === 'analytics') navigate('/analytics'); else if (item.id === 'notifications') navigate('/'); else if (item.id === 'settings') navigate('/settings'); else setActiveScreen(item.id); }}>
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
          <div style={{ flex: 1, fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 600 }}>Notifications / Alerts</div>
          <div className="search-bar"><input type="text" placeholder="Search notifications…" /></div>
        </div>

        <div className="content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div className="page-title">Notifications</div>
            {data?.unreadCount > 0 && (
              <button className="btn btn-secondary" onClick={() => readAllMutation.mutate()}>
                <FiCheckCircle size={14} /> Mark all read
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="empty-state">Loading...</div>
          ) : data?.notifications?.length === 0 ? (
            <div className="card empty-state">
              <FiBell size={40} style={{ marginBottom: 12, opacity: 0.4 }} />
              <p>No notifications yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {data?.notifications?.map((notification: any) => {
                const getIcon = () => {
                  if (notification.type === 'NEW_REVIEW') return '💬';
                  if (notification.type === 'RESPONSE_POSTED') return '✅';
                  if (notification.type === 'NEGATIVE_ALERT') return '⚠️';
                  return '🔔';
                };
                const iconClass = notification.type === 'NEW_REVIEW' ? 'review' : notification.type === 'RESPONSE_POSTED' ? 'success' : notification.type === 'NEGATIVE_ALERT' ? 'warning' : 'review';
                return (
                  <div
                    key={notification._id}
                    className={`card notification-item ${notification.isRead ? '' : 'unread'}`}
                    onClick={() => { if (!notification.isRead) { readMutation.mutate(notification._id); } }}
                  >
                    <div className={`notification-icon ${iconClass}`}>{getIcon()}</div>
                    <div className="notification-content">
                      <div className="notification-message">{notification.message}</div>
                      <div className="notification-time">{formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}</div>
                    </div>
                    {!notification.isRead && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: 4 }} />}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
