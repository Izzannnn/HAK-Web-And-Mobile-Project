'use client';

import { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import Cookies from 'js-cookie';

export default function Profile() {
  const [activeTab, setActiveTab] = useState('profile');
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [notifikasi, setNotifikasi] = useState([]);
  const [form, setForm] = useState({
    username: '', email: '', passwordLama: '', passwordBaru: '', konfirmasi: '',
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProfile();
    fetchNotifikasi();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/auth/profile');
      setUser(res.data);
      setForm(prev => ({ ...prev, username: res.data.username, email: res.data.email }));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifikasi = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifikasi(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdate = async () => {
    if (form.passwordBaru && form.passwordBaru !== form.konfirmasi) {
      setMessage('Password baru tidak sama!');
      return;
    }
    try {
      await api.put('/auth/profile', {
        username: form.username,
        email: form.email,
        password: form.passwordBaru || undefined,
      });
      setMessage('Profile berhasil diupdate!');
      fetchProfile();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Gagal update profile');
    }
  };

  const handleLogout = () => {
    Cookies.remove('token');
    Cookies.remove('role');
    Cookies.remove('username');
    router.push('/');
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      fetchNotifikasi();
    } catch (error) {
      console.error(error);
    }
  };

  const sidebarMenu = [
    { id: 'profile', label: 'Profile', icon: 'gg:profile' },
    { id: 'notifikasi', label: 'Notifikasi', icon: 'iconamoon:notification-fill' },
    { id: 'pengaturan', label: 'Pengaturan', icon: 'ant-design:setting-twotone' },
  ];

  if (loading) return <p style={{ padding: '40px 80px' }}>Memuat...</p>;

  return (
    <main style={{ padding: '40px 80px 80px', display: 'flex', gap: '40px', alignItems: 'flex-start' }}>

      {/* SIDEBAR */}
      <div style={{ width: '260px', flexShrink: 0 }}>
        <div style={{ marginBottom: '24px', textAlign: 'center' }}>
          <div style={{
            background: '#D1D5DB', borderRadius: '8px', padding: '16px',
            marginBottom: '12px', display: 'flex', justifyContent: 'center',
          }}>
            <Icon icon="gg:profile" style={{ fontSize: '60px', color: '#2A3239' }} />
          </div>
          <p style={{ fontWeight: '700', fontSize: '16px', color: '#1A1A1A' }}>{user?.username}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {sidebarMenu.map((menu) => (
            <button
              key={menu.id}
              onClick={() => setActiveTab(menu.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '12px 16px', borderRadius: '8px', border: 'none',
                background: activeTab === menu.id ? '#2A3239' : 'transparent',
                color: activeTab === menu.id ? '#FFFFFF' : '#1A1A1A',
                fontSize: '15px', fontWeight: '500', cursor: 'pointer',
                fontFamily: 'Poppins, sans-serif', width: '100%', textAlign: 'left',
              }}
            >
              <Icon icon={menu.icon} style={{ fontSize: '20px' }} />
              {menu.label}
              {menu.id === 'notifikasi' && notifikasi.filter(n => !n.is_read).length > 0 && (
                <span style={{
                  marginLeft: 'auto', background: '#E33539', color: '#FFFFFF',
                  fontSize: '11px', fontWeight: '700', width: '18px', height: '18px',
                  borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {notifikasi.filter(n => !n.is_read).length}
                </span>
              )}
            </button>
          ))}

          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '12px 16px', borderRadius: '8px', border: 'none',
              background: 'transparent', color: '#E33539',
              fontSize: '15px', fontWeight: '500', cursor: 'pointer',
              fontFamily: 'Poppins, sans-serif', width: '100%', textAlign: 'left',
            }}
          >
            <Icon icon="mdi:logout" style={{ fontSize: '20px' }} />
            Log Out
          </button>
        </div>
      </div>

      {/* KONTEN */}
      <div style={{ flex: 1 }}>

        {/* TAB PROFILE */}
        {activeTab === 'profile' && (
          <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', padding: '40px' }}>
            {[
              { label: 'Username', value: user?.username },
              { label: 'Email account', value: user?.email },
              { label: 'Bergabung', value: user?.created_at?.split('T')[0] },
            ].map((item, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 0' }}>
                  <span style={{ fontSize: '15px', color: '#1A1A1A' }}>{item.label}</span>
                  <span style={{ fontSize: '15px', color: '#6B7280' }}>{item.value}</span>
                </div>
                {i < 2 && <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB' }} />}
              </div>
            ))}
          </div>
        )}

        {/* TAB NOTIFIKASI */}
        {activeTab === 'notifikasi' && (
          <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', padding: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1A1A1A' }}>Notifikasi</h2>
              {notifikasi.filter(n => !n.is_read).length > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  style={{
                    padding: '6px 14px', background: '#2A3239', color: '#FFFFFF',
                    border: 'none', borderRadius: '4px', fontSize: '12px',
                    cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                  }}
                >
                  Tandai semua dibaca
                </button>
              )}
            </div>
            {notifikasi.length === 0 ? (
              <p style={{ fontSize: '14px', color: '#6B7280' }}>Belum ada notifikasi.</p>
            ) : (
              notifikasi.map((notif) => (
                <div key={notif.id} style={{
                  display: 'flex', alignItems: 'flex-start', gap: '12px',
                  padding: '16px 0', borderBottom: '1px solid #E5E7EB',
                  opacity: notif.is_read ? 0.6 : 1,
                }}>
                  <Icon icon="iconamoon:notification-fill" style={{ fontSize: '20px', color: '#EAB308', flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '14px', fontWeight: '600', color: '#1A1A1A', marginBottom: '4px' }}>{notif.title}</p>
                    <p style={{ fontSize: '13px', color: '#4B5563', marginBottom: '4px' }}>{notif.message}</p>
                    <p style={{ fontSize: '12px', color: '#6B7280' }}>{notif.time_ago}</p>
                  </div>
                  {!notif.is_read && (
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#E33539', flexShrink: 0, marginTop: '6px' }} />
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB PENGATURAN */}
        {activeTab === 'pengaturan' && (
          <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', padding: '32px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '24px', color: '#1A1A1A' }}>Pengaturan</h2>
            {[
              { label: 'Username', key: 'username', type: 'text', placeholder: 'Username baru' },
              { label: 'Email', key: 'email', type: 'email', placeholder: 'Email baru' },
              { label: 'Password Baru', key: 'passwordBaru', type: 'password', placeholder: 'Masukkan password baru' },
              { label: 'Konfirmasi Password', key: 'konfirmasi', type: 'password', placeholder: 'Konfirmasi password baru' },
            ].map((field) => (
              <div key={field.key} style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: '#1A1A1A', display: 'block', marginBottom: '6px' }}>
                  {field.label}
                </label>
                <input
                  type={field.type}
                  placeholder={field.placeholder}
                  value={form[field.key]}
                  onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  style={{
                    width: '100%', padding: '12px 14px', border: '1px solid #D1D5DB',
                    borderRadius: '6px', fontSize: '13px',
                    fontFamily: 'Poppins, sans-serif', outline: 'none',
                  }}
                />
              </div>
            ))}

            {message && (
              <p style={{ fontSize: '13px', color: message.includes('berhasil') ? '#22C55E' : '#E33539', marginBottom: '12px' }}>
                {message}
              </p>
            )}

            <button
              onClick={handleUpdate}
              style={{
                width: '100%', padding: '14px', background: '#E33539', color: '#FFFFFF',
                border: 'none', borderRadius: '6px', fontSize: '15px',
                fontWeight: '700', cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
              }}
            >
              Simpan Perubahan
            </button>
          </div>
        )}
      </div>
    </main>
  );
}