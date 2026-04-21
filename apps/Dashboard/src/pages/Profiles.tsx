import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiTrash2, FiToggleLeft, FiToggleRight, FiGlobe } from 'react-icons/fi';
import { getProfiles, addProfile, updateProfile, deleteProfile, getSettings } from '../services/api';
import { useAuthStore } from '../store/auth';
import toast from 'react-hot-toast';

const portalOptions = [
  { value: 'GOOGLE_MY_BUSINESS', label: 'Google My Business' },
  { value: 'GOOGLE_MAPS', label: 'Google Maps' },
  { value: 'YELP', label: 'Yelp' },
  { value: 'ZOMATO', label: 'Zomato' },
  { value: 'CUSTOM', label: 'Custom' }
];

interface ProfileForm {
  portalType: string;
  profileName: string;
  profileUrl: string;
  email: string;
  password: string;
  accessToken: string;
}

const PortalIcon = ({ portal }: { portal: string }) => {
  const icons: Record<string, string> = {
    'GOOGLE_MY_BUSINESS': '🔵', 'GOOGLE_MAPS': '🗺️', 'YELP': '⭐', 'ZOMATO': '🍽️', 'CUSTOM': '🔗',
  };
  return (
    <div style={{
      width: '40px', height: '40px', borderRadius: '10px',
      background: 'rgba(66,133,244,0.15)', border: '1px solid rgba(66,133,244,0.2)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px'
    }}>
      {icons[portal] || '🔗'}
    </div>
  );
};

export default function Profiles() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [showForm, setShowForm] = useState(false);
  const [activeScreen, setActiveScreen] = useState('profiles');
  const { register, handleSubmit, reset } = useForm<ProfileForm>();

  // Fetch settings for org name
  const { data: settingsData } = useQuery({
    queryKey: ['settings'],
    queryFn: getSettings,
    enabled: !!user
  });

  const orgName = settingsData?.organization?.name || 'Organization';

  const { data, isLoading } = useQuery({
    queryKey: ['profiles'],
    queryFn: getProfiles
  });

  const addMutation = useMutation({
    mutationFn: addProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      reset();
      setShowForm(false);
      toast.success('Profile added!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to add profile');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateProfile(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      toast.success('Profile updated!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to update profile');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      toast.success('Profile deleted');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to delete profile');
    }
  });

  const onSubmit = (formData: ProfileForm) => {
    addMutation.mutate({
      portalType: formData.portalType,
      profileName: formData.profileName,
      profileUrl: formData.profileUrl,
      credentials: {
        email: formData.email,
        password: formData.password,
        accessToken: formData.accessToken
      }
    });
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
        .btn-ghost { background: var(--bg3); color: var(--txt2); }
        .btn-danger { background: rgba(244,102,92,0.15); color: var(--neg); border: 1px solid rgba(244,102,92,0.3); }
        .input { width: 100%; padding: 10px 14px; border-radius: 8px; background: var(--bg3); border: 1px solid var(--border); color: var(--txt); font-size: 13.5px; outline: none; transition: border-color .15s; }
        .input:focus { border-color: var(--accent); }
        .input::placeholder { color: var(--txt3); }
        select.input { cursor: pointer; }
        .form-group { margin-bottom: 16px; }
        .form-label { display: block; font-size: 12.5px; font-weight: 500; color: var(--txt2); margin-bottom: 6px; }
        .card { background: var(--bg2); border: 1px solid var(--border); border-radius: 12px; padding: 20px 22px; }
        .page-title { font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 600; margin-bottom: 24px; }
        .empty-state { text-align: center; padding: 48px 24px; color: var(--txt2); }
        .profile-item { display: flex; align-items: center; gap: 14px; padding: 14px; border-radius: 10px; transition: background .15s; }
        .profile-item:hover { background: var(--bg3); }
        .profile-info { flex: 1; }
        .profile-name { font-size: 14px; font-weight: 600; margin-bottom: 2px; }
        .profile-meta { font-size: 12px; color: var(--txt2); }
        .profile-actions { display: flex; gap: 8px; }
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
            <div key={item.id} className={`nav-item ${activeScreen === item.id ? 'active' : ''}`} onClick={() => { if (item.id === 'profiles') navigate('/'); else if (item.id === 'analytics') navigate('/analytics'); else if (item.id === 'notifications') navigate('/notifications'); else if (item.id === 'settings') navigate('/settings'); else setActiveScreen(item.id); }}>
              <span>{item.icon}</span> {item.label}
            </div>
          ))}
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '1.2px', color: 'var(--txt3)', textTransform: 'uppercase', padding: '14px 10px 6px' }}>Manage</div>
          {navItems.slice(4).map((item) => (
            <div key={item.id} className={`nav-item ${activeScreen === item.id ? 'active' : ''}`} onClick={() => { if (item.id === 'profiles') navigate('/'); else if (item.id === 'analytics') navigate('/analytics'); else if (item.id === 'notifications') navigate('/notifications'); else if (item.id === 'settings') navigate('/settings'); else setActiveScreen(item.id); }}>
              <span>{item.icon}</span> {item.label}
            </div>
          ))}
        </nav>
        <div style={{ padding: '14px 10px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: 'var(--bg3)', borderRadius: 8, cursor: 'pointer' }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg, #4f80ff,#9b59ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff' }}>ZK</div>
            <div><div style={{ fontSize: '12.5px', fontWeight: 600 }}>{orgName}</div><div style={{ fontSize: '10.5px', color: 'var(--txt3)' }}>Pro Plan · {data?.profiles?.length || 0} profiles</div></div>
          </div>
        </div>
      </aside>

      <div className="main">
        <div className="topbar">
          <div style={{ flex: 1, fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 600 }}>Profiles / Management</div>
          <div className="search-bar"><input type="text" placeholder="Search profiles…" /></div>
        </div>

        <div className="content">
          <div className="page-title">Profiles</div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              <FiPlus size={16} /> Add Profile
            </button>
          </div>

          {/* Add Form */}
          {showForm && (
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Add New Profile</h3>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div className="form-group">
                    <label className="form-label">Portal</label>
                    <select className="input" {...register('portalType', { required: true })}>
                      {portalOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Profile Name</label>
                    <input className="input" placeholder="My Business" {...register('profileName', { required: true })} />
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Profile URL</label>
                  <input className="input" placeholder="https://..." {...register('profileUrl')} />
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div className="form-group">
                    <label className="form-label">Email (for credentials)</label>
                    <input className="input" placeholder="business@gmail.com" {...register('email')} />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <input type="password" className="input" placeholder="••••••••" {...register('password')} />
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Access Token / API Key</label>
                  <input className="input" placeholder="API key or OAuth token" {...register('accessToken')} />
                </div>
                
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" className="btn btn-primary" disabled={addMutation.isPending}>
                    {addMutation.isPending ? 'Saving...' : 'Save Profile'}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Profiles List */}
          {isLoading ? (
            <div className="empty-state">Loading...</div>
          ) : data?.profiles?.length === 0 ? (
            <div className="card empty-state">
              <FiGlobe size={40} style={{ marginBottom: 12, opacity: 0.4 }} />
              <p>No profiles yet. Add your first profile!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {data?.profiles?.map((profile: any) => (
                <div key={profile._id} className="card profile-item">
                  <PortalIcon portal={profile.portalType} />
                  <div className="profile-info">
                    <div className="profile-name">{profile.profileName}</div>
                    <div className="profile-meta">
                      <span style={{ marginRight: 8 }}>{profile.portalType}</span>
                      <span style={{ color: profile.isActive ? 'var(--pos)' : 'var(--txt3)' }}>• {profile.isActive ? 'Active' : 'Inactive'}</span>
                      {profile.lastSyncedAt && (
                        <span style={{ marginLeft: 8, color: 'var(--txt3)' }}>• Last sync: {new Date(profile.lastSyncedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="profile-actions">
                    <button className="btn btn-ghost" onClick={() => updateMutation.mutate({ id: profile._id, data: { isActive: !profile.isActive } })}>
                      {profile.isActive ? <FiToggleRight size={18} /> : <FiToggleLeft size={18} />}
                    </button>
                    <button className="btn btn-ghost" onClick={() => { if (confirm('Delete this profile?')) { deleteMutation.mutate(profile._id); } }}>
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
