'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    konfirmasi: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    setError('');

    if (form.password !== form.konfirmasi) {
      setError('Password tidak sama');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/register', {
        username: form.username,
        email: form.email,
        password: form.password,
      });

      router.push('/login');

    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>

      {/* KIRI - FORM */}
      <div style={{
        flex: '0 0 50%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 80px',
        position: 'relative',
        overflowY: 'auto',
      }}>

        {/* Back Button */}
        <Link href="/" style={{
          position: 'absolute',
          top: '24px',
          left: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          textDecoration: 'none',
          color: '#2A3239',
          fontSize: '13px',
          fontWeight: '500',
        }}>
          <Icon icon="weui:back-filled" style={{ fontSize: '20px' }} />
        </Link>

        {/* Logo */}
        <div style={{ marginBottom: '24px', textAlign: 'center' }}>
          <Image
            src="/images/logo.png"
            alt="HAK Logo"
            width={120}
            height={70}
            style={{ objectFit: 'contain' }}
          />
        </div>

        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '400', marginBottom: '8px', color: '#1A1A1A' }}>Register</h1>
          <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: '1.6' }}>
            Welcome back! Enter your email/username and<br />password bellow to sign in.
          </p>
        </div>

        {/* Form */}
        <div style={{ width: '100%', maxWidth: '400px' }}>
          {[
            { label: 'Username', key: 'username', type: 'text', placeholder: 'Enter your Username' },
            { label: 'Email', key: 'email', type: 'email', placeholder: 'Enter your Email' },
            { label: 'Password', key: 'password', type: 'password', placeholder: 'Enter your password' },
            { label: 'Konfirmasi Password', key: 'konfirmasi', type: 'password', placeholder: 'Enter your back password' },
          ].map((field) => (
            <div key={field.key} style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '13px', fontWeight: '700', color: '#1A1A1A', display: 'block', marginBottom: '6px' }}>
                {field.label}
              </label>
              <input
                type={field.type}
                placeholder={field.placeholder}
                value={form[field.key]}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontFamily: 'Poppins, sans-serif',
                  outline: 'none',
                  color: '#1A1A1A',
                }}
              />
            </div>
          ))}

          {/* Error */}
          {error && (
            <p style={{ color: '#E33539', fontSize: '13px', marginBottom: '12px' }}>
              {error}
            </p>
          )}

          {/* Sudah punya akun */}
          <div style={{ marginBottom: '20px', fontSize: '13px', color: '#1A1A1A' }}>
            Sudah punya akun?
            <Link href="/login" style={{ color: '#E33539', textDecoration: 'none', fontWeight: '500', marginLeft: '4px' }}>
              Masuk
            </Link>
          </div>

          {/* Tombol Daftar */}
          <button
            onClick={handleRegister}
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              background: loading ? '#6B7280' : '#E33539',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '6px',
              fontSize: '15px',
              fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'Poppins, sans-serif',
              marginBottom: '12px',
            }}
          >
            {loading ? 'Loading...' : 'Daftar'}
          </button>

          <Link href="/login">
            <button style={{
              width: '100%',
              padding: '14px',
              background: '#E33539',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '6px',
              fontSize: '15px',
              fontWeight: '700',
              cursor: 'pointer',
              fontFamily: 'Poppins, sans-serif',
            }}>
              Login
            </button>
          </Link>
        </div>
      </div>

      {/* KANAN - GAMBAR */}
      <div style={{ flex: '0 0 50%', position: 'relative' }}>
        <Image
          src="/images/reformasi-bg.jpg"
          alt="Background"
          fill
          style={{ objectFit: 'cover' }}
        />
      </div>

    </div>
  );
}