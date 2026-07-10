'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { useEffect, useState } from 'react';
import api from '@/lib/axios';

export default function Home() {
  const [statsData, setStatsData] = useState({
  total: 0, approved: 0, pending: 0, rejected: 0
});

useEffect(() => {
  api.get('/reports/statistik')
    .then(res => setStatsData(res.data))
    .catch(() => {});
}, []);

 const stats = [
  { value: statsData.total, label: 'Total Laporan', desc: 'Seluruh laporan masyarakat yang telah dikirim melalui sistem', color: '#2A3239' },
  { value: statsData.approved, label: 'Approved', desc: 'Laporan telah diverifikasi dan diteruskan untuk diproses.', color: '#22C55E' },
  { value: statsData.pending, label: 'Pending', desc: 'Laporan sedang dalam tahap peninjauan oleh admin.', color: '#EAB308' },
  { value: statsData.rejected, label: 'Rejected', desc: 'Laporan ditolak karena data atau bukti belum lengkap', color: '#E33539' },
];

  const panduan = [
    { num: '1', title: 'Daftar Akun', desc: 'Buat akun dengan email dan password untuk mulai menggunakan platform' },
    { num: '2', title: 'Buat laporan', desc: 'Isi form laporan lengkap dengan foto, lokasi, dan kategori kejadian' },
    { num: '3', title: 'Laporan Diproses', desc: 'Admin akan meninjau dan menindaklanjuti laporan yang masuk' },
    { num: '4', title: 'Pantau Status', desc: 'Cek status laporan dan terima notifikasi perkembangan laporanmu' },
  ];

  const kategori = [
    { name: 'Ancaman Kekerasan', desc: 'Pemerasan online', img: '/images/cat-kekerasan.jpg', count: 21 },
    { name: 'Infrastruktur', desc: 'Jalan rusak, jembatan, drainase, lampu jalan', img: '/images/cat-infrastruktur.jpg', count: 21 },
    { name: 'Kebersihan', desc: 'Sampah, got mampet, pencemaran lingkungan', img: '/images/cat-kebersihan.jpg', count: 21 },
  ];

  

  return (
    <main>
      {/* HERO SECTION */}
      <section style={{
        backgroundImage: "linear-gradient(to right, rgba(0,0,0,0.85) 40%, rgba(0,0,0,0.1) 100%), url('/images/hero-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '60px 80px',
        minHeight: '320px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Kiri */}
        <div style={{ maxWidth: '500px' }}>
          <h1 style={{ fontSize: '42px', fontWeight: '700', lineHeight: '1.2', marginBottom: '16px' }}>
            <span style={{ color: '#E33539' }}>Layanan Pengaduan</span>
            <br />
            <span style={{ color: '#FFFFFF' }}>Masyarakat</span>
          </h1>
          <p style={{ color: '#D1D5DB', fontSize: '13px', lineHeight: '1.8', marginBottom: '28px', maxWidth: '420px' }}>
            HAK membuka layanan publik bagi masyarakat yang ingin melaporkan atau mengklarifikasi adanya dugaan Tindak Pidana Korupsi melalui layanan Pengaduan Masyarakat. Layanan Pengaduan Masyarakat ini juga menjadi salah satu bentuk peran aktif masyarakat untuk memberantas dan mencegah berbagai bentuk kasus korupsi, yaitu.
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link href="/forum">
              <button style={{
                background: '#2A3239',
                border: 'none',
                color: '#FFFFFF',
                padding: '10px 20px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'Poppins, sans-serif',
                borderRadius: '4px',
              }}>
                <Icon icon="entypo:chat" style={{ color: '#FFFFFF', fontSize: '18px' }} />
                Forum
              </button>
            </Link>
            <Link href="/login">
              <button style={{
                background: '#2A3239',
                border: 'none',
                color: '#FFFFFF',
                padding: '10px 20px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'Poppins, sans-serif',
                borderRadius: '4px',
              }}>
                <Icon icon="ic:baseline-report" style={{ color: '#FFFFFF', fontSize: '18px' }} />
                Laporan
              </button>
            </Link>
          </div>
        </div>

        {/* Kanan - Create Report Box */}
        <div style={{
          background: '#1A1A1A',
          padding: '24px',
          minWidth: '260px',
          borderRadius: '4px',
        }}>
          <p style={{ color: '#FFFFFF', fontWeight: '600', marginBottom: '16px', fontSize: '14px' }}>Create Report From</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { icon: 'mynaui:globe', text: 'http://hak.com.id' },
              { icon: 'mdi:user', text: '+68 (Call Center)' },
              { icon: 'garden:email-fill-16', text: 'pengaduan@hak.go.id' },
            ].map((item) => (
              <div key={item.text} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Icon icon={item.icon} style={{ color: '#E33539', fontSize: '18px' }} />
                <span style={{ color: '#E33539', fontSize: '13px' }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATISTIK SECTION */}
      <section style={{ padding: '60px 80px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '500', marginBottom: '48px', color: '#1A1A1A' }}>
          Partisipasi masyarakat<br />adalah kunci perubahan
        </h2>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '60px' }}>
          {stats.map((stat) => (
            <div key={stat.label} style={{ textAlign: 'center', maxWidth: '160px' }}>
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: stat.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}>
                <span style={{ color: '#FFFFFF', fontSize: '32px', fontWeight: '700' }}>{stat.value}</span>
              </div>
              <p style={{ fontWeight: '700', fontSize: '16px', marginBottom: '8px' }}>{stat.label}</p>
              <p style={{ fontSize: '12px', color: '#6B7280', lineHeight: '1.6' }}>{stat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PANDUAN SECTION */}
      <section style={{ padding: '60px 80px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '500', marginBottom: '48px', color: '#1A1A1A' }}>
          Panduan pembuatan<br />laporan masyarakat
        </h2>
        <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'left' }}>
          {panduan.map((item) => (
            <div key={item.num} style={{ display: 'flex', gap: '16px', marginBottom: '24px', alignItems: 'flex-start' }}>
              <div style={{
                width: '36px',
                height: '36px',
                border: '2px solid #2A3239',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontSize: '14px',
                fontWeight: '600',
                color: '#2A3239',
              }}>
                {item.num}
              </div>
              <div>
                <span style={{ color: '#E33539', fontWeight: '600', fontSize: '15px' }}>{item.title} </span>
                <span style={{ color: '#4B5563', fontSize: '14px' }}>{item.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* STATISTIK KATEGORI SECTION */}
      <section style={{ padding: '40px 80px 80px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '500', marginBottom: '32px', textAlign: 'center', color: '#1A1A1A' }}>
          Statistik
        </h2>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
          {kategori.map((kat) => (
            <div key={kat.name} style={{
              position: 'relative',
              width: '280px',
              height: '180px',
              borderRadius: '8px',
              overflow: 'hidden',
            }}>
              <Image
                src={kat.img}
                alt={kat.name}
                fill
                style={{ objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(0,0,0,0.55)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
              }}>
                <p style={{ color: '#FFFFFF', fontSize: '28px', fontWeight: '700' }}>{kat.count}</p>
                <p style={{ color: '#FFFFFF', fontSize: '14px', fontWeight: '600' }}>{kat.name}</p>
                <p style={{ color: '#D1D5DB', fontSize: '12px' }}>{kat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}