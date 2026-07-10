'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/axios';

const statusConfig = {
  pending: { icon: 'ri:hourglass-fill', color: '#EAB308', label: 'Pending' },
  approved: { icon: 'duo-icons:approved', color: '#22C55E', label: 'Approved' },
  rejected: { icon: 'marketeq:rejected-file-2', color: '#E33539', label: 'Rejected' },
  need_evidence: { icon: 'mdi:file-alert', color: '#F97316', label: 'Perlu Dilengkapi' },
};

export default function DetailLaporan() {
  const { id } = useParams();
  const router = useRouter();
  const [laporan, setLaporan] = useState(null);
  const [komentar, setKomentar] = useState([]);
  const [newKomentar, setNewKomentar] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetail();
    fetchKomentar();
  }, [id]);

  const fetchDetail = async () => {
    try {
      const res = await api.get(`/reports/${id}`);
      setLaporan(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchKomentar = async () => {
    try {
      const res = await api.get(`/comments/${id}`);
      setKomentar(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleKirimKomentar = async () => {
    if (!newKomentar.trim()) return;
    try {
      await api.post(`/comments/${id}`, { body: newKomentar });
      setNewKomentar('');
      fetchKomentar();
    } catch (error) {
      alert('Gagal kirim komentar');
    }
  };

  const handleHapus = async () => {
    if (!confirm('Yakin mau hapus laporan ini?')) return;
    try {
      await api.delete(`/reports/${id}`);
      router.push('/dashboard');
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal hapus laporan');
    }
  };

  if (loading) return <p style={{ padding: '40px 80px' }}>Memuat...</p>;
  if (!laporan) return <p style={{ padding: '40px 80px' }}>Laporan tidak ditemukan.</p>;

  return (
    <main style={{ padding: '20px 80px 80px' }}>

      {/* BACK */}
      <Link href="/dashboard" style={{ display: 'inline-block', marginBottom: '20px', color: '#E33539' }}>
        <Icon icon="weui:back-filled" style={{ fontSize: '24px' }} />
      </Link>

      <h1 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '24px', color: '#1A1A1A' }}>
        DETAIL LAPORAN
      </h1>

      <div style={{ display: 'flex', gap: '40px', alignItems: 'flex-start' }}>

        {/* KIRI */}
        <div style={{ flex: '0 0 52%' }}>

          {/* Gambar */}
          <div style={{ position: 'relative', width: '100%', height: '220px', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px', background: '#F5F5F5' }}>
            {laporan.image ? (
              <Image
                src={`http://localhost:5000/uploads/${laporan.image}`}
                alt={laporan.header}
                fill
                unoptimized={true}
                style={{ objectFit: 'cover' }}
              />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                <Icon icon="material-symbols:image" style={{ fontSize: '60px', color: '#D1D5DB' }} />
              </div>
            )}
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', marginBottom: '12px' }} />

          <p style={{ fontSize: '14px', color: '#1A1A1A', marginBottom: '12px' }}>{laporan.header}</p>
          <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', marginBottom: '12px' }} />

          <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <Icon icon="mdi:tag" style={{ fontSize: '16px', color: '#2A3239' }} />
              <span style={{ fontWeight: '700', fontSize: '14px' }}>{laporan.category_name}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Icon icon={statusConfig[laporan.status]?.icon} style={{ fontSize: '16px', color: statusConfig[laporan.status]?.color }} />
              <span style={{ fontSize: '14px', color: statusConfig[laporan.status]?.color }}>
                {statusConfig[laporan.status]?.label}
              </span>
            </div>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', marginBottom: '12px' }} />

          <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Icon icon="mdi:map-marker" style={{ color: '#E33539', fontSize: '16px' }} />
              <span style={{ fontSize: '14px' }}>{laporan.location}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Icon icon="lets-icons:date-fill" style={{ color: '#E33539', fontSize: '16px' }} />
              <span style={{ fontSize: '14px' }}>{laporan.incident_date?.split('T')[0]}</span>
            </div>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', marginBottom: '12px' }} />

          <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: '1.8', marginBottom: '12px' }}>
            {laporan.body}
          </p>
          <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', marginBottom: '12px' }} />

          {/* Respon Admin */}
          {laporan.responses && laporan.responses.length > 0 && (
            <div style={{ marginBottom: '16px', padding: '12px', background: '#F9FAFB', borderRadius: '6px' }}>
              <p style={{ fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>Respon Admin:</p>
              {laporan.responses.map((r, i) => (
                <div key={i} style={{ marginBottom: '6px' }}>
                  <p style={{ fontSize: '13px', color: '#4B5563' }}>{r.message}</p>
                  <p style={{ fontSize: '11px', color: '#6B7280' }}>— {r.admin_name}</p>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
            {laporan.is_public === 1 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', color: '#4B5563' }}>
                <Icon icon="mdi:like" style={{ fontSize: '18px' }} />
                {laporan.total_likes}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', color: '#4B5563' }}>
              <Icon icon={laporan.is_public ? 'weui:eyes-on-filled' : 'weui:eyes-off-filled'} style={{ fontSize: '18px' }} />
              {laporan.is_public ? 'Publik' : 'Privat'}
            </div>
          </div>

          {/* Tombol Edit & Hapus */}
          {laporan.status !== 'approved' && (
            <div style={{ display: 'flex', gap: '12px' }}>
              <Link href={`/laporan/${laporan.id}/edit`}>
                <button style={{
                  background: '#E33539', color: '#FFFFFF', border: 'none',
                  padding: '10px 28px', borderRadius: '4px', fontSize: '14px',
                  fontWeight: '600', cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                }}>
                  Edit
                </button>
              </Link>
              <button
                onClick={handleHapus}
                style={{
                  background: '#E33539', color: '#FFFFFF', border: 'none',
                  padding: '10px 28px', borderRadius: '4px', fontSize: '14px',
                  fontWeight: '600', cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                }}
              >
                Hapus
              </button>
            </div>
          )}
        </div>

        {/* KANAN - KOMENTAR */}
        <div style={{
          flex: 1, background: '#F9FAFB', borderRadius: '8px',
          padding: '20px', position: 'sticky', top: '80px',
        }}>
          <p style={{ fontWeight: '600', fontSize: '14px', marginBottom: '16px', color: '#1A1A1A' }}>
            Komentar({komentar.length})
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #E5E7EB' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#D1D5DB', flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Tambah Komentar"
              value={newKomentar}
              onChange={(e) => setNewKomentar(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleKirimKomentar()}
              style={{
                flex: 1, border: 'none', borderBottom: '1px solid #D1D5DB',
                outline: 'none', fontSize: '13px', background: 'transparent',
                fontFamily: 'Poppins, sans-serif', padding: '4px 0',
              }}
            />
            <button
              onClick={handleKirimKomentar}
              style={{
                padding: '6px 12px', background: '#2A3239', color: '#FFFFFF',
                border: 'none', borderRadius: '4px', fontSize: '12px',
                cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
              }}
            >
              Kirim
            </button>
          </div>

          {komentar.length === 0 ? (
            <p style={{ fontSize: '13px', color: '#6B7280' }}>Belum ada komentar.</p>
          ) : (
            komentar.map((kom, i) => (
              <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#D1D5DB', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon icon="gg:profile" style={{ fontSize: '20px', color: '#6B7280' }} />
                </div>
                <div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#1A1A1A' }}>@{kom.username}</span>
                    <span style={{ fontSize: '11px', color: '#22C55E' }}>{kom.time_ago}</span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#4B5563', lineHeight: '1.6' }}>{kom.body}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}