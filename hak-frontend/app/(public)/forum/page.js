'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import api from '@/lib/axios';
import Cookies from 'js-cookie';

const statusConfig = {
  pending: { icon: 'ri:hourglass-fill', color: '#EAB308', label: 'Pending' },
  approved: { icon: 'duo-icons:approved', color: '#22C55E', label: 'Approved' },
  rejected: { icon: 'marketeq:rejected-file-2', color: '#E33539', label: 'Rejected' },
};

export default function Forum() {
  const [laporan, setLaporan] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showKomentar, setShowKomentar] = useState(false);
  const [komentar, setKomentar] = useState([]);
  const [newKomentar, setNewKomentar] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const isLoggedIn = !!Cookies.get('token');

  useEffect(() => {
    fetchLaporan();
  }, []);

  const fetchLaporan = async () => {
    try {
      const res = await api.get('/reports/public');
      setLaporan(res.data);
      if (res.data.length > 0) setSelected(res.data[0]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchKomentar = async (reportId) => {
    try {
      const res = await api.get(`/comments/${reportId}`);
      setKomentar(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSelect = (laporan) => {
    setSelected(laporan);
    setShowKomentar(false);
    setKomentar([]);
  };

  const handleToggleKomentar = () => {
    if (!showKomentar && selected) {
      fetchKomentar(selected.id);
    }
    setShowKomentar(!showKomentar);
  };

  const handleLike = async (e, id) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      alert('Login dulu untuk like laporan!');
      return;
    }
    try {
      await api.post(`/votes/${id}`);
      fetchLaporan();
    } catch (error) {
      console.error(error);
    }
  };

  const handleKirimKomentar = async () => {
    if (!newKomentar.trim()) return;
    if (!isLoggedIn) {
      alert('Login dulu untuk berkomentar!');
      return;
    }
    try {
      await api.post(`/comments/${selected.id}`, { body: newKomentar });
      setNewKomentar('');
      fetchKomentar(selected.id);
    } catch (error) {
      console.error(error);
    }
  };

  const filtered = laporan.filter(l =>
    l.header.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main style={{ padding: '20px 80px 80px' }}>

      {/* BREADCRUMB */}
      <div style={{ marginBottom: '16px', fontSize: '13px', color: '#6B7280' }}>
        <Link href="/" style={{ color: '#1A1A1A', textDecoration: 'none' }}>Beranda</Link>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: '#E33539' }}>Forum</span>
      </div>

      {/* SEARCH */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
        <div style={{ position: 'relative', width: '280px' }}>
          <input
            type="text"
            placeholder="Cari laporan . . . ."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '10px 40px 10px 14px',
              border: '1px solid #2A3239', borderRadius: '4px',
              fontSize: '13px', fontFamily: 'Poppins, sans-serif', outline: 'none',
            }}
          />
          <Icon icon="mdi:magnify" style={{
            position: 'absolute', right: '12px', top: '50%',
            transform: 'translateY(-50%)', fontSize: '20px', color: '#2A3239',
          }} />
        </div>
      </div>

      {loading ? (
        <p style={{ color: '#6B7280' }}>Memuat laporan...</p>
      ) : (
        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>

          {/* KIRI - LIST */}
          <div style={{ flex: '0 0 55%' }}>
            {filtered.map((laporan) => (
              <div key={laporan.id}>
                <h3 style={{ fontWeight: '700', fontSize: '16px', marginBottom: '10px', color: '#1A1A1A' }}>
                  {laporan.category_name}
                </h3>
                <div
                  onClick={() => handleSelect(laporan)}
                  style={{ display: 'flex', gap: '16px', marginBottom: '8px', cursor: 'pointer', padding: '8px 0' }}
                >
                  <div style={{ position: 'relative', width: '240px', height: '140px', flexShrink: 0, borderRadius: '4px', overflow: 'hidden', background: '#F5F5F5' }}>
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
                        <Icon icon="material-symbols:image" style={{ fontSize: '40px', color: '#D1D5DB' }} />
                      </div>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: '500', fontSize: '14px', marginBottom: '8px', color: '#1A1A1A' }}>
                      {laporan.header}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                      <Icon icon="mdi:map-marker" style={{ color: '#E33539', fontSize: '16px' }} />
                      <span style={{ fontSize: '13px', color: '#4B5563' }}>{laporan.location}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                      <Icon icon="mdi:calendar" style={{ color: '#E33539', fontSize: '16px' }} />
                      <span style={{ fontSize: '13px', color: '#4B5563' }}>{laporan.incident_date?.split('T')[0]}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <button
                        onClick={(e) => handleLike(e, laporan.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#4B5563', fontFamily: 'Poppins, sans-serif' }}
                      >
                        <Icon icon="mdi:like" style={{ fontSize: '16px' }} />
                        {laporan.total_likes}
                      </button>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#4B5563' }}>
                        <Icon icon="material-symbols:comment-outline-rounded" style={{ fontSize: '16px' }} />
                        {laporan.total_comments}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: statusConfig[laporan.status]?.color }}>
                        <Icon icon={statusConfig[laporan.status]?.icon} style={{ fontSize: '16px' }} />
                        {statusConfig[laporan.status]?.label}
                      </div>
                    </div>
                  </div>
                </div>
                <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', marginBottom: '16px' }} />
              </div>
            ))}
          </div>

          {/* KANAN - DETAIL */}
          {selected && (
            <div style={{
              flex: '0 0 40%', position: 'sticky', top: '80px',
              background: '#FFFFFF', border: '1px solid #E5E7EB',
              borderRadius: '8px', padding: '20px',
            }}>
              <p style={{ fontWeight: '600', fontSize: '14px', marginBottom: '12px', color: '#1A1A1A' }}>
                {selected.header}
              </p>
              <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', marginBottom: '12px' }} />

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#4B5563' }}>
                  <Icon icon="mdi:map-marker" style={{ color: '#E33539', fontSize: '14px' }} />
                  {selected.location}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#4B5563' }}>
                  <Icon icon="mdi:calendar" style={{ color: '#E33539', fontSize: '14px' }} />
                  {selected.incident_date?.split('T')[0]}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: '600', color: '#2A3239' }}>
                  <Icon icon="mdi:tag" style={{ fontSize: '14px' }} />
                  {selected.category_name}
                </div>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', marginBottom: '12px' }} />

              <p style={{ fontSize: '13px', color: '#4B5563', lineHeight: '1.8', marginBottom: '16px' }}>
                {selected.body}
              </p>

              {/* Tombol Komentar */}
              <button
                onClick={handleToggleKomentar}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '6px',
                  fontSize: '13px', color: '#2A3239', fontFamily: 'Poppins, sans-serif',
                  marginBottom: '12px', fontWeight: '500',
                }}
              >
                <Icon icon="material-symbols:comment-outline-rounded" style={{ fontSize: '16px' }} />
                {showKomentar ? 'Sembunyikan Komentar' : 'Lihat Komentar'}
              </button>

              {/* List Komentar */}
              {showKomentar && (
                <div>
                  <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', marginBottom: '12px' }} />

                  {/* Input komentar */}
                  {isLoggedIn && (
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                      <input
                        type="text"
                        placeholder="Tulis komentar..."
                        value={newKomentar}
                        onChange={(e) => setNewKomentar(e.target.value)}
                        style={{
                          flex: 1, padding: '8px 12px', border: '1px solid #D1D5DB',
                          borderRadius: '4px', fontSize: '13px',
                          fontFamily: 'Poppins, sans-serif', outline: 'none',
                        }}
                      />
                      <button
                        onClick={handleKirimKomentar}
                        style={{
                          padding: '8px 14px', background: '#2A3239', color: '#FFFFFF',
                          border: 'none', borderRadius: '4px', fontSize: '13px',
                          cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                        }}
                      >
                        Kirim
                      </button>
                    </div>
                  )}

                  {komentar.length === 0 ? (
                    <p style={{ fontSize: '13px', color: '#6B7280' }}>Belum ada komentar.</p>
                  ) : (
                    komentar.map((kom, i) => (
                      <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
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
              )}

              {/* Tombol Detail */}
              <Link href={`/laporan/${selected.id}`}>
                <button style={{
                  width: '100%', marginTop: '12px', padding: '10px',
                  background: '#2A3239', color: '#FFFFFF', border: 'none',
                  borderRadius: '4px', fontSize: '13px', fontWeight: '600',
                  cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
                }}>
                  Lihat Detail Laporan
                </button>
              </Link>
            </div>
          )}
        </div>
      )}
    </main>
  );
}