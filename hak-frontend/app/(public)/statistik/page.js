'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import api from '@/lib/axios';

export default function Statistik() {
  const [statsData, setStatsData] = useState({
    total: 0, approved: 0, pending: 0, rejected: 0, per_kategori: []
  });

  useEffect(() => {
    api.get('/reports/statistik')
      .then(res => setStatsData(res.data))
      .catch(() => {});
  }, []);

  const stats = [
    { value: statsData.total, label: 'Total Laporan', desc: 'Seluruh laporan masyarakat yang telah dikirim melalui sistem', color: '#2A3239' },
    { value: statsData.approved, label: 'Approved', desc: 'Laporan telah diverifikasi dan diteruskan untuk diproses.', color: '#22C55E' },
    { value: statsData.pending, label: 'Pending', desc: 'Laporan telah diverifikasi dan diteruskan untuk diproses.', color: '#EAB308' },
    { value: statsData.rejected, label: 'Rejected', desc: 'Laporan telah diverifikasi dan diteruskan untuk diproses.', color: '#E33539' },
  ];

  const imgMap = {
    'Infrastruktur': '/images/cat-infrastruktur.jpg',
    'Kebersihan': '/images/cat-kebersihan.jpg',
    'Keamanan': '/images/cat-keamanan.jpg',
    'Sosial': '/images/cat-sosial.jpg',
    'Fasilitas Umum': '/images/cat-fasilitas.jpg',
    'Administrasi': '/images/cat-administrasi.jpg',
    'Korupsi': '/images/cat-korupsi.jpg',
    'Lainnya': '/images/cat-lainnya.jpg',
  };

  const descMap = {
    'Infrastruktur': 'Jalan rusak, jembatan, drainase, lampu jalan',
    'Kebersihan': 'Sampah, got mampet, pencemaran lingkungan',
    'Keamanan': 'Tindak kriminal, vandalisme, pencurian',
    'Sosial': 'KDRT, anak terlantar, warga butuh bantuan',
    'Fasilitas Umum': 'Taman, sekolah, puskesmas, transportasi',
    'Administrasi': 'Masalah surat-menyurat, KTP, KK',
    'Korupsi': 'Penyalahgunaan wewenang, suap, penggelapan dana publik',
    'Lainnya': 'Laporan di luar kategori yang tersedia',
  };

  return (
    <main style={{ padding: '40px 80px 80px' }}>

      {/* BREADCRUMB */}
      <div style={{ marginBottom: '40px', fontSize: '13px', color: '#6B7280' }}>
        <Link href="/" style={{ color: '#1A1A1A', textDecoration: 'none' }}>Beranda</Link>
        <span style={{ margin: '0 6px' }}>›</span>
        <span style={{ color: '#E33539' }}>Statistik</span>
      </div>

      {/* STATISTIK RINGKAS */}
      <section style={{ display: 'flex', justifyContent: 'center', gap: '60px', marginBottom: '80px' }}>
        {stats.map((stat) => (
          <div key={stat.label} style={{ textAlign: 'center', maxWidth: '160px' }}>
            <div style={{
              width: '100px', height: '100px', borderRadius: '50%',
              background: stat.color, display: 'flex',
              alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
            }}>
              <span style={{ color: '#FFFFFF', fontSize: '32px', fontWeight: '700' }}>{stat.value}</span>
            </div>
            <p style={{ fontWeight: '700', fontSize: '16px', marginBottom: '8px' }}>{stat.label}</p>
            <p style={{ fontSize: '12px', color: '#6B7280', lineHeight: '1.6' }}>{stat.desc}</p>
          </div>
        ))}
      </section>

      {/* GRID KATEGORI */}
      <section>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '12px', maxWidth: '800px', margin: '0 auto',
        }}>
          {statsData.per_kategori.map((kat) => (
            <div key={kat.category_name} style={{
              position: 'relative', height: '200px',
              borderRadius: '8px', overflow: 'hidden',
            }}>
              <Image
                src={imgMap[kat.category_name] || '/images/cat-lainnya.jpg'}
                alt={kat.category_name}
                fill
                unoptimized
                style={{ objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute', inset: 0,
                background: 'rgba(0,0,0,0.55)', padding: '16px',
                display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
              }}>
                <p style={{ color: '#FFFFFF', fontSize: '24px', fontWeight: '700' }}>{kat.total}</p>
                <p style={{ color: '#FFFFFF', fontSize: '13px', fontWeight: '600' }}>{kat.category_name}</p>
                <p style={{ color: '#D1D5DB', fontSize: '11px', lineHeight: '1.5' }}>{descMap[kat.category_name] || ''}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </main>
  );
}