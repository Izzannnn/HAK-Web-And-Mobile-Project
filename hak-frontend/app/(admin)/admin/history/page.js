'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import api from '@/lib/axios';

const statusConfig = {
  approved: { icon: 'duo-icons:approved', color: '#22C55E', label: 'Approved' },
  rejected: { icon: 'marketeq:rejected-file-2', color: '#E33539', label: 'Rejected' },
};

const Sidebar = ({ active }) => {
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    const role = document.cookie.match(/role=([^;]+)/)?.[1];
    setIsSuperAdmin(role === 'super_admin');
  }, []);

  const menus = [
    { href:'/admin/dashboard', icon:'material-symbols:dashboard', label:'Dashboard' },
    { href:'/admin/laporan', icon:'ic:baseline-report', label:'Laporan' },
    { href:'/admin/history', icon:'material-symbols:history', label:'History' },
    ...(isSuperAdmin ? [
      { href:'/superadmin/user', icon:'fluent:people-list-24-filled', label:'Management Users' },
      { href:'/superadmin/kategori', icon:'material-symbols:category', label:'Management Category' },
    ] : []),
  ];

  return (
    <div style={{ width:'260px', background:'#F5F5F5', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'32px 20px', position:'fixed', top:0, left:0, height:'100vh' }}>
      <div>
        <div style={{ marginBottom:'40px', textAlign:'center' }}>
          <Image src="/images/logo.png" alt="HAK Logo" width={120} height={70} style={{ objectFit:'contain' }} />
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
          {menus.map((item) => (
            <Link key={item.href} href={item.href} style={{ textDecoration:'none' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'10px', padding:'12px 16px', borderRadius:'8px', background: active===item.label ? '#2A3239' : 'transparent', color: active===item.label ? '#FFFFFF' : '#1A1A1A', fontSize:'15px', fontWeight:'500' }}>
                <Icon icon={item.icon} style={{ fontSize:'20px' }} />
                {item.label}
              </div>
            </Link>
          ))}
        </div>
      </div>
  <div>
<div
  onClick={() => {
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'username=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    window.location.href = '/';
  }}
  style={{ display:'flex', alignItems:'center', gap:'10px', padding:'12px 16px', borderRadius:'8px', color:'#E33539', fontSize:'15px', fontWeight:'500', cursor:'pointer', marginBottom:'20px' }}
>
  <Icon icon="mdi:logout" style={{ fontSize:'20px' }} />
  Log Out
</div>
  <div style={{ textAlign:'center' }}>
    <Icon icon="gg:profile" style={{ fontSize:'48px', color:'#2A3239' }} />
    <p style={{ fontWeight:'700', fontSize:'14px', color:'#1A1A1A', marginTop:'8px' }}>
      {isSuperAdmin ? 'Super Admin' : 'Admin'}
    </p>
  </div>
</div>
    </div>
  );
};

export default function AdminHistory() {
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/reports/admin/history');
        setHistoryData(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const filtered = historyData.filter(l =>
    l.header.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar active="History" />
      <div style={{ marginLeft:'260px', flex:1, padding:'40px' }}>
        <h2 style={{ fontSize:'18px', fontWeight:'700', marginBottom:'20px', color:'#1A1A1A' }}>HISTORY</h2>
        <div style={{ position:'relative', marginBottom:'24px', maxWidth:'500px' }}>
          <input type="text" placeholder="Cari laporan . . . ." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width:'100%', padding:'14px 48px 14px 20px', border:'1px solid #D1D5DB', borderRadius:'8px', fontSize:'14px', fontFamily:'Poppins, sans-serif', outline:'none', background:'#FFFFFF' }} />
          <Icon icon="mdi:magnify" style={{ position:'absolute', right:'16px', top:'50%', transform:'translateY(-50%)', fontSize:'22px', color:'#2A3239' }} />
        </div>
        {loading ? <p style={{ color:'#6B7280' }}>Memuat...</p> : filtered.length === 0 ? <p style={{ color:'#6B7280' }}>Belum ada history.</p> : filtered.map((laporan) => (
          <div key={laporan.id}>
            <h3 style={{ fontWeight:'700', fontSize:'16px', marginBottom:'10px', color:'#1A1A1A' }}>{laporan.category_name}</h3>
            <div style={{ display:'flex', gap:'16px', marginBottom:'12px' }}>
              <div style={{ position:'relative', width:'360px', height:'180px', flexShrink:0, borderRadius:'4px', overflow:'hidden', background:'#F5F5F5' }}>
                {laporan.image
                  ? <Image src={`http://localhost:5000/uploads/${laporan.image}`} alt={laporan.header} fill unoptimized={true} style={{ objectFit:'cover' }} />
                  : <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%' }}><Icon icon="material-symbols:image" style={{ fontSize:'40px', color:'#D1D5DB' }} /></div>
                }
              </div>
              <div style={{ flex:1 }}>
                <p style={{ fontWeight:'500', fontSize:'14px', marginBottom:'12px', color:'#1A1A1A' }}>{laporan.header}</p>
                <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'8px' }}>
                  <Icon icon="mdi:map-marker" style={{ color:'#E33539', fontSize:'16px' }} />
                  <span style={{ fontSize:'13px', color:'#4B5563' }}>{laporan.location}</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'8px' }}>
                  <Icon icon="lets-icons:date-fill" style={{ color:'#E33539', fontSize:'16px' }} />
                  <span style={{ fontSize:'13px', color:'#4B5563' }}>{laporan.incident_date?.split('T')[0]}</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'12px' }}>
                  <Icon icon={statusConfig[laporan.status]?.icon} style={{ fontSize:'16px', color:statusConfig[laporan.status]?.color }} />
                  <span style={{ fontSize:'13px', color:statusConfig[laporan.status]?.color, fontWeight:'600' }}>{statusConfig[laporan.status]?.label}</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'16px', fontSize:'13px', color:'#6B7280' }}>
                  <Icon icon={laporan.is_public===1 ? 'weui:eyes-on-filled' : 'weui:eyes-off-filled'} style={{ fontSize:'16px' }} />
                  {laporan.is_public===1 ? 'Publik' : 'Privat'}
                </div>
                <Link href={`/admin/laporan/${laporan.id}`}>
                  <button style={{ padding:'8px 20px', background:'#2A3239', color:'#FFFFFF', border:'none', borderRadius:'4px', fontSize:'13px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif', marginRight:'10px' }}>
                    Detail laporan
                  </button>
                </Link>
                <button style={{ padding:'8px 20px', background:statusConfig[laporan.status]?.color, color:'#FFFFFF', border:'none', borderRadius:'4px', fontSize:'13px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>
                  {statusConfig[laporan.status]?.label}
                </button>
              </div>
            </div>
            <hr style={{ border:'none', borderTop:'1px solid #1A1A1A', marginBottom:'16px' }} />
          </div>
        ))}
      </div>
    </div>
  );
}