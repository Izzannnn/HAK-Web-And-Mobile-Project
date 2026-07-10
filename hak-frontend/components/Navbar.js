'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Icon } from '@iconify/react';
import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import api from '@/lib/axios';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [unread, setUnread] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const token = Cookies.get('token');
    setIsLoggedIn(!!token);

    if (token) {
      api.get('/notifications/unread')
        .then(res => setUnread(res.data.unread))
        .catch(() => {});
    }
  }, [pathname]);

  const handleLogout = () => {
    Cookies.remove('token');
    Cookies.remove('role');
    Cookies.remove('username');
    setIsLoggedIn(false);
    router.push('/');
  };

  const navLinks = [
    { href: '/dashboard', label: 'HOME' },
    { href: '/tentang', label: 'TENTANG' },
    { href: '/statistik', label: 'STATISTIK' },
    { href: '/forum', label: 'FORUM' },
  ];

  const navLinksPublic = [
    { href: '/', label: 'BERANDA' },
    { href: '/tentang', label: 'TENTANG' },
    { href: '/statistik', label: 'STATISTIK' },
    { href: '/forum', label: 'FORUM' },
  ];

  // Hindari hydration mismatch
  if (!mounted) return (
    <nav style={{
      background: '#FFFFFF', borderBottom: '1px solid #E5E7EB',
      padding: '0 40px', height: '72px', display: 'flex',
      alignItems: 'center', justifyContent: 'space-between',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <Image src="/images/logo.png" alt="HAK Logo" width={120} height={70} style={{ objectFit: 'contain' }} />
    </nav>
  );

  const links = isLoggedIn ? navLinks : navLinksPublic;

  return (
    <nav style={{
      background: '#FFFFFF', borderBottom: '1px solid #E5E7EB',
      padding: '0 40px', height: '72px', display: 'flex',
      alignItems: 'center', justifyContent: 'space-between',
      position: 'sticky', top: 0, zIndex: 100,
    }}>

      <Link href={isLoggedIn ? '/dashboard' : '/'}>
        <Image src="/images/logo.png" alt="HAK Logo" width={120} height={70} style={{ objectFit: 'contain' }} />
      </Link>

      <div style={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link key={link.href} href={link.href} style={{
              textDecoration: 'none',
              color: isActive ? '#E33539' : '#2A3239',
              fontWeight: isActive ? '600' : '400',
              fontSize: '14px', letterSpacing: '0.05em',
              paddingBottom: '4px', position: 'relative',
            }}>
              {link.label}
              <span style={{
                position: 'absolute', bottom: 0, left: 0,
                height: '2px', width: isActive ? '100%' : '0%',
                background: '#E33539', transition: 'width 0.3s ease',
              }} />
            </Link>
          );
        })}
      </div>

      {isLoggedIn ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Link href="/profile" style={{ position: 'relative', cursor: 'pointer' }}>
            <Icon icon="iconamoon:notification-fill" style={{ fontSize: '28px', color: '#EAB308' }} />
            {unread > 0 && (
              <span style={{
                position: 'absolute', top: '-4px', right: '-4px',
                background: '#E33539', color: '#FFFFFF',
                fontSize: '10px', fontWeight: '700',
                width: '16px', height: '16px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{unread}</span>
            )}
          </Link>
          <Link href="/profile">
            <Icon icon="gg:profile" style={{ fontSize: '36px', color: '#2A3239', cursor: 'pointer' }} />
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Link href="/login">
            <button style={{
              background: '#E33539', color: '#FFFFFF', border: 'none',
              padding: '10px 24px', fontWeight: '600', fontSize: '14px',
              letterSpacing: '0.05em', cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
            }}>LOGIN</button>
          </Link>
          <Link href="/register">
            <button style={{
              background: '#FFFFFF', color: '#2A3239', border: '2px solid #2A3239',
              padding: '10px 24px', fontWeight: '600', fontSize: '14px',
              letterSpacing: '0.05em', cursor: 'pointer', fontFamily: 'Poppins, sans-serif',
            }}>REGISTER</button>
          </Link>
        </div>
      )}
    </nav>
  );
}