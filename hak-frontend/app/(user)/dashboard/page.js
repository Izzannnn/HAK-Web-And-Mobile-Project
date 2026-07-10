'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { useState, useEffect } from 'react';
import api from '@/lib/axios';
import Cookies from 'js-cookie';

const statusConfig = {
  pending: { icon: 'ri:hourglass-fill', color: '#EAB308', label: 'Pending' },
  approved: { icon: 'duo-icons:approved', color: '#22C55E', label: 'Approved' },
  rejected: { icon: 'marketeq:rejected-file-2', color: '#E33539', label: 'Rejected' },
  need_evidence: { icon: 'mdi:file-alert', color: '#F97316', label: 'Need Evidence' },
};

export default function Dashboard() {
  const [laporan, setLaporan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0, approved: 0, pending: 0, rejected: 0,
  });
  const [username, setUsername] = useState('User');

useEffect(() => {
  const name = Cookies.get('username');
  if (name) setUsername(decodeURIComponent(name));
}, []);

  useEffect(() => {
    fetchMyReports();
  }, []);

  const fetchMyReports = async () => {
    try {
      const res = await api.get('/reports/my/reports');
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

  const statsConfig = [
    { value: stats.total, label: 'Total Laporan Saya', desc: 'Seluruh laporan yang telah dikirim', color: '#2A3239' },
    { value: stats.approved, label: 'Approved', desc: 'Laporan telah diverifikasi', color: '#22C55E' },
    { value: stats.pending, label: 'Pending', desc: 'Laporan sedang ditinjau', color: '#EAB308' },
    { value: stats.rejected, label: 'Rejected', desc: 'Laporan ditolak', color: '#E33539' },
  ];

  return (
    <main style={{ padding: '40px 80px 80px' }}>

      {/* GREETING */}
      <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '32px' }}>
        <span style={{ color: '#E33539' }}>Selamat Datang, </span>
       <span style={{ color: '#1A1A1A' }}>{username}!</span>
      </h1>

      {/* STATISTIK */}
      <section style={{ display: 'flex', justifyContent: 'center', gap: '60px', marginBottom: '48px' }}>
        {statsConfig.map((stat) => (
          <div key={stat.label} style={{ textAlign: 'center', maxWidth: '160px' }}>
            <div style={{
              width: '100px', height: '100px', borderRadius: '50%',
              background: stat.color, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <span style={{ color: '#FFFFFF', fontSize: '32px', fontWeight: '700' }}>{stat.value}</span>
            </div>
            <p style={{ fontWeight: '700', fontSize: '15px', marginBottom: '6px' }}>{stat.label}</p>
            <p style={{ fontSize: '12px', color: '#6B7280', lineHeight: '1.6' }}>{stat.desc}</p>
          </div>
        ))}
      </section>

      {/* LAPORAN SAYA */}
      <section style={{ marginBottom: '48px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '20px', color: '#1A1A1A' }}>
          Laporan Saya
        </h2>

        {loading ? (
          <p style={{ color: '#6B7280' }}>Memuat laporan...</p>
        ) : laporan.length === 0 ? (
          <p style={{ color: '#6B7280' }}>Belum ada laporan.</p>
        ) : (
          laporan.map((item) => (
            <div key={item.id}>
              <h3 style={{ fontWeight: '700', fontSize: '15px', marginBottom: '10px', color: '#1A1A1A' }}>
                {item.category_name}
              </h3>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                {/* Gambar */}
                <div style={{ position: 'relative', width: '240px', height: '140px', flexShrink: 0, borderRadius: '4px', overflow: 'hidden', background: '#F5F5F5' }}>
                  {item.image ? (
                    <Image
                      src={`http://localhost:5000/uploads/${item.image}`}
                      alt={item.header}
                      fill
                      unoptimized={true}
                      style={{ objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                      <Icon icon="material-symbols:image" style={{ fontSize: '40px', color: '#D1D5DB' }} />
                    </div>
                  )}
                </div>
                {/* Info */}
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: '500', fontSize: '14px', marginBottom: '8px', color: '#1A1A1A' }}>
                    {item.header}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                    <Icon icon="mdi:map-marker" style={{ color: '#E33539', fontSize: '16px' }} />
                    <span style={{ fontSize: '13px', color: '#4B5563' }}>{item.location}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                    <Icon icon="lets-icons:date-fill" style={{ color: '#E33539', fontSize: '16px' }} />
                    <span style={{ fontSize: '13px', color: '#4B5563' }}>{item.incident_date?.split('T')[0]}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
                    {item.is_public === 1 && (
                      <>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#4B5563' }}>
                          <Icon icon="mdi:like" style={{ fontSize: '16px' }} />
                          {item.total_likes}
                        </div>
                      </>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#4B5563' }}>
                      <Icon icon="material-symbols:comment-outline-rounded" style={{ fontSize: '16px' }} />
                      {item.total_comments}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: statusConfig[item.status]?.color }}>
                      <Icon icon={statusConfig[item.status]?.icon} style={{ fontSize: '16px' }} />
                      {statusConfig[item.status]?.label}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px', fontSize: '13px', color: '#6B7280' }}>
                    <Icon icon={item.is_public ? 'weui:eyes-on-filled' : 'weui:eyes-off-filled'} style={{ fontSize: '16px' }} />
                    {item.is_public ? 'Publik' : 'Privat'}
                  </div>
                </div>
              </div>
              <Link href={`/laporan/${item.id}`}>
                <button style={{
                  background: '#2A3239', color: '#FFFFFF', border: 'none',
                  padding: '8px 20px', borderRadius: '4px', fontSize: '13px',
                  fontWeight: '500', cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                  marginBottom: '16px',
                }}>
                  Detail laporan
                </button>
              </Link>
              <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', marginBottom: '16px' }} />
            </div>
          ))
        )}
      </section>

      {/* BUAT LAPORAN */}
      <section>
        <h2 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '20px', color: '#1A1A1A' }}>
          Buat Laporan
        </h2>
        <Link href="/laporan/buat">
          <div style={{
            background: '#2A3239', color: '#FFFFFF',
            padding: '20px 32px', borderRadius: '6px',
            display: 'inline-flex', alignItems: 'center',
            gap: '12px', cursor: 'pointer',
          }}>
            <Icon icon="ic:baseline-report" style={{ fontSize: '28px', color: '#FFFFFF' }} />
            <span style={{ fontSize: '16px', fontWeight: '500' }}>Laporan</span>
          </div>
        </Link>
      </section>

    </main>
  );
}