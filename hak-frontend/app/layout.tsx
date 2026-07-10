'use client';

import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { usePathname } from "next/navigation";
import Link from 'next/link';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isAuth = pathname === '/login' || pathname === '/register' || pathname ==='/laporan/buat' 
  || pathname === '/admin/dashboard' || pathname === '/admin/laporan' ||pathname === '/admin/history'
  || pathname === '/superadmin/kategori' || pathname === '/superadmin/user' || pathname.startsWith('/laporan/buat') ||
  pathname.startsWith('/admin') ||
  pathname.startsWith('/superadmin');
;

  return (
    <html lang="id">
      <body>
        {!isAuth && <Navbar />}
        {children}
        {!isAuth && <Footer />}
      </body>
    </html>
  );
}