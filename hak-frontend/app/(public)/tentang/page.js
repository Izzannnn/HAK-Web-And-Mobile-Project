'use client';

import Image from 'next/image';
import { Icon } from '@iconify/react';
import { useEffect, useRef } from 'react';

function useAnimateOnScroll() {
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return ref;
}

export default function Tentang() {
  const refApaItu = useAnimateOnScroll();
  const refVisi = useAnimateOnScroll();
  const refMisi = useAnimateOnScroll();

  const fitur = [
    { icon: 'entypo:chat', label: 'Forum' },
    { icon: 'ic:baseline-report', label: 'Laporan' },
    { icon: 'iconamoon:notification-fill', label: 'Notifikasi' },
    { icon: 'mdi:like', label: 'Vote' },
    { icon: 'akar-icons:statistic-up', label: 'Statistic' },
  ];

  return (
    <>
      <style>{`
        .animate-up {
          opacity: 0;
          transform: translateY(30px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .animate-left {
          opacity: 0;
          transform: translateX(-60px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .animate-right {
          opacity: 0;
          transform: translateX(60px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .visible {
          opacity: 1 !important;
          transform: translate(0) !important;
        }
      `}</style>

      <main style={{ padding: '60px 80px' }}>

        {/* APA ITU HAK */}
        <section
          ref={refApaItu}
          className="animate-up"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '60px',
            marginBottom: '80px',
          }}
        >
          <div style={{
            width: '380px',
            height: '220px',
            background: '#F5F5F5',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Image
              src="/images/logo.png"
              alt="HAK Logo"
              width={200}
              height={120}
              style={{ objectFit: 'contain', width: 'auto', height: 'auto' }}
            />
          </div>
          <div>
            <h2 style={{ fontSize: '28px', fontWeight: '500', marginBottom: '20px', color: '#1A1A1A' }}>
              Apa Itu HAK?
            </h2>
            <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: '1.8', maxWidth: '400px' }}>
              HAK (Hub Aduan Kita) adalah platform pengaduan masyarakat digital yang dirancang untuk menjembatani komunikasi antara warga dan pihak berwenang secara transparan, efisien, dan akuntabel. Melalui HAK, setiap warga dapat menyampaikan keluhan, melaporkan masalah di lingkungan sekitar, dan memantau perkembangan laporannya secara real-time tanpa harus datang langsung ke kantor.
            </p>
          </div>
        </section>

        {/* VISI & MISI */}
        <section style={{
          display: 'flex',
          gap: '40px',
          marginBottom: '80px',
          textAlign: 'center',
        }}>
          <div
            ref={refVisi}
            className="animate-left"
            style={{ flex: 1 }}
          >
            <h2 style={{ fontSize: '24px', fontWeight: '500', marginBottom: '24px', color: '#1A1A1A' }}>VISI</h2>
            <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: '1.8' }}>
              Menjadi platform pengaduan masyarakat digital terpercaya yang mendorong transparansi, partisipasi aktif warga, dan pelayanan publik yang lebih baik.
            </p>
          </div>
          <div
            ref={refMisi}
            className="animate-right"
            style={{ flex: 1 }}
          >
            <h2 style={{ fontSize: '24px', fontWeight: '500', marginBottom: '24px', color: '#1A1A1A' }}>MISI</h2>
            <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: '1.8' }}>
              Menyediakan platform pengaduan masyarakat yang mudah diakses, cepat, aman, dan transparan untuk membantu masyarakat menyampaikan laporan serta meningkatkan kualitas pelayanan publik melalui teknologi digital.
            </p>
          </div>
        </section>

        {/* FITUR UTAMA */}
        <section style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: '600', letterSpacing: '0.1em', marginBottom: '48px', color: '#1A1A1A' }}>
            FITUR UTAMA
          </h2>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '20px' }}>
            {fitur.map((f) => (
              <div key={f.label} style={{
                background: '#2A3239',
                color: '#FFFFFF',
                padding: '20px 32px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                minWidth: '180px',
              }}>
                <Icon icon={f.icon} style={{ fontSize: '28px', color: '#FFFFFF' }} />
                <span style={{ fontSize: '16px', fontWeight: '500' }}>{f.label}</span>
              </div>
            ))}
          </div>
        </section>

      </main>
    </>
  );
}