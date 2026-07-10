'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import Cookies from 'js-cookie';

export default function Login() {
  const [keepLogged, setKeepLogged] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token, user } = res.data;

      Cookies.set('token', token, { expires: 7 });
      Cookies.set('role', user.role, { expires: 7 });
      Cookies.set('username', user.username, { expires: 7 });

      if (user.role === 'user') router.push('/dashboard');
      else if (user.role === 'admin') router.push('/admin/dashboard');
      else if (user.role === 'super_admin') router.push('/admin/dashboard');

    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal');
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
        <div style={{ marginBottom: '32px', textAlign: 'center' }}>
          <Image
            src="/images/logo.png"
            alt="HAK Logo"
            width={120}
            height={70}
            style={{ objectFit: 'contain' }}
          />
        </div>

        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '400', marginBottom: '8px', color: '#1A1A1A' }}>Login</h1>
          <p style={{ fontSize: '13px', color: '#6B7280', lineHeight: '1.6' }}>
            Welcome back! Enter your email/username and<br />password bellow to sign in.
          </p>
        </div>

        {/* Form */}
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '13px', fontWeight: '700', color: '#1A1A1A', display: 'block', marginBottom: '6px' }}>
              Email
            </label>
            <input
              type="email"
              placeholder="Enter your Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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

          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '13px', fontWeight: '700', color: '#1A1A1A', display: 'block', marginBottom: '6px' }}>
              Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

          {/* Error message */}
          {error && (
            <p style={{ color: '#E33539', fontSize: '13px', marginBottom: '12px' }}>
              {error}
            </p>
          )}

          {/* Keep logged in & Forgot password */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={keepLogged}
                onChange={() => setKeepLogged(!keepLogged)}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              Keep me logged in
            </label>
            <span style={{ fontSize: '13px', color: '#6B7280', cursor: 'pointer' }}>Forgot password?</span>
          </div>

          {/* Tombol Masuk */}
          <button
            onClick={handleLogin}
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
            {loading ? 'Loading...' : 'Masuk'}
          </button>

          <Link href="/register">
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
              Sign In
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