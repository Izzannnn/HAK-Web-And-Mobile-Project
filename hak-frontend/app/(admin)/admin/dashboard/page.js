'use client';

import Cookies from 'js-cookie';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import api from '@/lib/axios';

const statusConfig = {
  pending: { icon: 'ri:hourglass-fill', color: '#EAB308', label: 'Pending' },
  approved: { icon: 'duo-icons:approved', color: '#22C55E', label: 'Approved' },
  rejected: { icon: 'marketeq:rejected-file-2', color: '#E33539', label: 'Rejected' },
  need_evidence: { icon: 'mdi:file-alert', color: '#F97316', label: 'Perlu Dilengkapi' },
};

const Sidebar = ({ active }) => {
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    const role = document.cookie.match(/role=([^;]+)/)?.[1];
    setIsSuperAdmin(role === 'super_admin');
  }, []);

  const menus = [
    { href:'/admin/dashboard', icon:'material-symbols:dashboard', label:'Dashboard' },
    { href:'/admin/laporan', icon:'ic:baseline-report', label:'Laporan' },
    { href:'/admin/history', icon:'material-symbols:history', label:'History' },
    ...(isSuperAdmin ? [
      { href:'/superadmin/user', icon:'fluent:people-list-24-filled', label:'Management Users' },
      { href:'/superadmin/kategori', icon:'material-symbols:category', label:'Management Category' },
    ] : []),
  ];

  return (
    <div style={{ width:'260px', background:'#F5F5F5', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'32px 20px', position:'fixed', top:0, left:0, height:'100vh' }}>
      <div>
        <div style={{ marginBottom:'40px', textAlign:'center' }}>
          <Image src="/images/logo.png" alt="HAK Logo" width={120} height={70} style={{ objectFit:'contain' }} />
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
          {menus.map((item) => (
            <Link key={item.href} href={item.href} style={{ textDecoration:'none' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'10px', padding:'12px 16px', borderRadius:'8px', background: active===item.label ? '#2A3239' : 'transparent', color: active===item.label ? '#FFFFFF' : '#1A1A1A', fontSize:'15px', fontWeight:'500' }}>
                <Icon icon={item.icon} style={{ fontSize:'20px' }} />
                {item.label}
              </div>
            </Link>
          ))}
        </div>
      </div>
      <div>
     
     <div
  onClick={() => {
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'username=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    window.location.href = '/';
  }}
  style={{ display:'flex', alignItems:'center', gap:'10px', padding:'12px 16px', borderRadius:'8px', color:'#E33539', fontSize:'15px', fontWeight:'500', cursor:'pointer', marginBottom:'20px' }}
>
  <Icon icon="mdi:logout" style={{ fontSize:'20px' }} />
  Log Out
</div>
        <div style={{ textAlign:'center' }}>
          <Icon icon="gg:profile" style={{ fontSize:'48px', color:'#2A3239' }} />
          <p style={{ fontWeight:'700', fontSize:'14px', color:'#1A1A1A', marginTop:'8px' }}>
            {isSuperAdmin ? 'Super Admin' : 'Admin'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('Publik');
  const [laporan, setLaporan] = useState([]);
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLaporan();
  }, []);

  const fetchLaporan = async () => {
    try {
      const res = await api.get('/reports');
      const data = res.data;
      setLaporan(data);
      setStats({
        total: data.length,
        approved: data.filter(l => l.status === 'approved').length,
        pending: data.filter(l => l.status === 'pending').length,
        rejected: data.filter(l => l.status === 'rejected').length,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (id, status) => {
    const message = status === 'rejected' || status === 'need_evidence'
      ? prompt(`Masukkan alasan ${status}:`) : '';
    try {
      await api.post(`/reports/${id}/respond`, { status, message });
      fetchLaporan();
    } catch (error) {
      alert('Gagal respond laporan');
    }
  };

  const handleBan = async (id) => {
    if (!confirm('Yakin mau ban laporan ini dari forum?')) return;
    try {
      await api.put(`/reports/${id}/ban`);
      fetchLaporan();
    } catch (error) {
      alert('Gagal ban laporan');
    }
  };

  const getFiltered = () => {
    if (activeTab === 'Publik') return laporan.filter(l => l.is_public === 1);
    if (activeTab === 'Privat') return laporan.filter(l => l.is_public === 0);
    if (activeTab === 'Prioritas') return [...laporan].filter(l => l.is_public === 1).sort((a, b) => b.total_likes - a.total_likes);
    return laporan;
  };

  const filtered = getFiltered();

  const statsConfig = [
    { value: stats.total, label: 'Total Laporan', desc: 'Seluruh laporan masyarakat', color: '#2A3239' },
    { value: stats.approved, label: 'Approved', desc: 'Laporan telah diverifikasi', color: '#22C55E' },
    { value: stats.pending, label: 'Pending', desc: 'Laporan sedang ditinjau', color: '#EAB308' },
    { value: stats.rejected, label: 'Rejected', desc: 'Laporan ditolak', color: '#E33539' },
  ];

  const tabConfig = [
    { id: 'Publik', bg: '#2A3239' },
    { id: 'Privat', bg: '#E33539' },
    { id: 'Prioritas', bg: '#EAB308' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar active="Dashboard" />

      <div style={{ marginLeft: '260px', flex: 1, padding: '40px' }}>

        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '32px' }}>
          <span style={{ color: '#E33539' }}>Selamat Datang, </span>
          <span style={{ color: '#1A1A1A' }}>Admin!</span>
        </h1>

        {/* STATISTIK */}
        <section style={{ display: 'flex', justifyContent: 'center', gap: '40px', marginBottom: '48px' }}>
          {statsConfig.map((stat) => (
            <div key={stat.label} style={{ textAlign: 'center', maxWidth: '150px' }}>
              <div style={{
                width: '90px', height: '90px', borderRadius: '50%',
                background: stat.color, display: 'flex',
                alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px',
              }}>
                <span style={{ color: '#FFFFFF', fontSize: '28px', fontWeight: '700' }}>{stat.value}</span>
              </div>
              <p style={{ fontWeight: '700', fontSize: '14px', marginBottom: '6px' }}>{stat.label}</p>
              <p style={{ fontSize: '11px', color: '#6B7280', lineHeight: '1.6' }}>{stat.desc}</p>
            </div>
          ))}
        </section>

        {/* LAPORAN */}
        <section>
          <h2 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>Laporan Tercatat</h2>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
            {tabConfig.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '8px 24px', borderRadius: '999px', border: 'none',
                  background: activeTab === tab.id ? tab.bg : '#E5E7EB',
                  color: activeTab === tab.id ? '#FFFFFF' : '#6B7280',
                  fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                  fontFamily: 'Poppins, sans-serif',
                }}
              >
                {tab.id}
              </button>
            ))}
          </div>

          {loading ? (
            <p style={{ color: '#6B7280' }}>Memuat laporan...</p>
          ) : filtered.length === 0 ? (
            <p style={{ color: '#6B7280' }}>Tidak ada laporan.</p>
          ) : (
            filtered.map((laporan) => (
              <div key={laporan.id}>
                <h3 style={{ fontWeight: '700', fontSize: '16px', marginBottom: '10px' }}>
                  {laporan.category_name}
                </h3>
                <div style={{ display: 'flex', gap: '16px', marginBottom: '8px' }}>
                  <div style={{ position: 'relative', width: '240px', height: '140px', flexShrink: 0, borderRadius: '4px', overflow: 'hidden', background: '#F5F5F5' }}>
                    {laporan.image ? (
                      <Image src={`http://localhost:5000/uploads/${laporan.image}`} alt={laporan.header} fill unoptimized={true} style={{ objectFit: 'cover' }} />
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                        <Icon icon="material-symbols:image" style={{ fontSize: '40px', color: '#D1D5DB' }} />
                      </div>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: '500', fontSize: '14px', marginBottom: '8px' }}>{laporan.header}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                      <Icon icon="mdi:map-marker" style={{ color: '#E33539', fontSize: '16px' }} />
                      <span style={{ fontSize: '13px', color: '#4B5563' }}>{laporan.location}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                      <Icon icon="lets-icons:date-fill" style={{ color: '#E33539', fontSize: '16px' }} />
                      <span style={{ fontSize: '13px', color: '#4B5563' }}>{laporan.incident_date?.split('T')[0]}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '10px' }}>
                      {laporan.is_public === 1 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#4B5563' }}>
                          <Icon icon="mdi:like" style={{ fontSize: '16px' }} />
                          {laporan.total_likes}
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#4B5563' }}>
                        <Icon icon="material-symbols:comment-outline-rounded" style={{ fontSize: '16px' }} />
                        {laporan.total_comments}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: statusConfig[laporan.status]?.color }}>
                        <Icon icon={statusConfig[laporan.status]?.icon} style={{ fontSize: '16px' }} />
                        {statusConfig[laporan.status]?.label}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px', fontSize: '13px', color: '#6B7280' }}>
                      <Icon icon={laporan.is_public ? 'weui:eyes-on-filled' : 'weui:eyes-off-filled'} style={{ fontSize: '16px' }} />
                      {laporan.is_public ? 'Publik' : 'Privat'}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <Link href={`/admin/laporan/${laporan.id}`}>
                        <button style={{ padding: '7px 14px', background: '#2A3239', color: '#FFFFFF', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', fontFamily: 'Poppins, sans-serif' }}>
                          Detail
                        </button>
                      </Link>
                      {laporan.is_public === 1 && (
                        <button onClick={() => handleBan(laporan.id)} style={{ padding: '7px 14px', background: '#E33539', color: '#FFFFFF', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', fontFamily: 'Poppins, sans-serif' }}>
                          Ban Forum
                        </button>
                      )}
                      {laporan.status === 'pending' && (
                        <>
                          <button onClick={() => handleRespond(laporan.id, 'approved')} style={{ padding: '7px 14px', background: '#22C55E', color: '#FFFFFF', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', fontFamily: 'Poppins, sans-serif' }}>
                            Approved
                          </button>
                          <button onClick={() => handleRespond(laporan.id, 'rejected')} style={{ padding: '7px 14px', background: '#E33539', color: '#FFFFFF', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', fontFamily: 'Poppins, sans-serif' }}>
                            Rejected
                          </button>
                          <button onClick={() => handleRespond(laporan.id, 'need_evidence')} style={{ padding: '7px 14px', background: '#F97316', color: '#FFFFFF', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', fontFamily: 'Poppins, sans-serif' }}>
                            Perlu Dilengkapi
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', marginBottom: '16px' }} />
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}