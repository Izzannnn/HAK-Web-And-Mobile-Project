import Image from 'next/image';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer>
      {/* Main Footer */}
      <div style={{
        background: '#D6D3D3',
        padding: '50px 80px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
      }}>
        
        {/* Kolom 1 - Logo */}
        <div>
          <Image
            src="/images/logo.png"
            alt="HAK Logo"
            width={250}
            height={90}
            style={{ objectFit: 'contain' }}
          />
        
        </div>

        {/* Kolom 2 - Navigasi Tautan */}
        <div>
          <p style={{
            fontWeight: '600',
            fontSize: '15px',
            color: '#1A1A1A',
            marginBottom: '16px',
          }}>Navigasi Tautan</p>
          {['Beranda', 'Tentang', 'Statistik', 'Forum'].map((item) => (
            <Link
              key={item}
              href={item === 'Beranda' ? '/' : `/${item.toLowerCase()}`}
              style={{
                display: 'block',
                color: '#6B7280',
                fontSize: '14px',
                textDecoration: 'none',
                marginBottom: '10px',
              }}
            >
              {item}
            </Link>
          ))}
        </div>

        {/* Kolom 3 - Akun */}
        <div>
          <p style={{
            fontWeight: '600',
            fontSize: '15px',
            color: '#1A1A1A',
            marginBottom: '16px',
          }}>Akun</p>
          {[
            { label: 'Masuk', href: '/login' },
            { label: 'Daftar', href: '/register' },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              style={{
                display: 'block',
                color: '#6B7280',
                fontSize: '14px',
                textDecoration: 'none',
                marginBottom: '10px',
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Kolom 4 - Kontak */}
        <div>
          <p style={{
            fontWeight: '600',
            fontSize: '15px',
            color: '#1A1A1A',
            marginBottom: '16px',
          }}>Kontak Hubungi Kami</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '16px' }}>✉️</span>
              <a href="mailto:hak@hubaduan.id" style={{
                color: '#1A1A1A',
                fontSize: '14px',
                textDecoration: 'underline',
              }}>hak@hubaduan.id</a>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '16px' }}>📞</span>
              <span style={{ color: '#1A1A1A', fontSize: '14px' }}>(021) 1234-5678</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '16px' }}>📍</span>
              <span style={{ color: '#1A1A1A', fontSize: '14px' }}>Jakarta, Indonesia</span>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright Bar */}
      <div style={{
        background: '#D9D9D9',
        padding: '16px',
        textAlign: 'center',
        fontSize: '13px',
        color: '#1A1A1A',
      }}>
        © 2025 HAK - Hub Aduan Kita. All Rights Reserved.
      </div>
    </footer>
  );
}