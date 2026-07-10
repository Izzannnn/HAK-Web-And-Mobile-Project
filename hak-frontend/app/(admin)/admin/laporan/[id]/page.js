'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { useParams } from 'next/navigation';
import api from '@/lib/axios';

const statusConfig = {
  pending: { icon: 'ri:hourglass-fill', color: '#EAB308', label: 'Pending' },
  approved: { icon: 'duo-icons:approved', color: '#22C55E', label: 'Approved' },
  rejected: { icon: 'marketeq:rejected-file-2', color: '#E33539', label: 'Rejected' },
  need_evidence: { icon: 'mdi:file-alert', color: '#F97316', label: 'Perlu Dilengkapi' },
};

const Sidebar = ({ active }) => {
  const role = typeof window !== 'undefined' ? document.cookie.match(/role=([^;]+)/)?.[1] : '';
  const isSuperAdmin = role === 'super_admin';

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

export default function AdminDetailLaporan() {
  const { id } = useParams();
  const [laporan, setLaporan] = useState(null);
  const [komentar, setKomentar] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetail();
    fetchKomentar();
  }, [id]);

  const fetchDetail = async () => {
    try {
      const res = await api.get(`/reports/${id}`);
      setLaporan(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchKomentar = async () => {
    try {
      const res = await api.get(`/comments/${id}`);
      setKomentar(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleHapusKomentar = async (komId) => {
    if (!confirm('Yakin mau hapus komentar ini?')) return;
    try {
      await api.delete(`/comments/${komId}`);
      fetchKomentar();
    } catch (error) {
      alert('Gagal hapus komentar');
    }
  };

  if (loading) return <div style={{ display:'flex', minHeight:'100vh' }}><Sidebar active="Laporan" /><p style={{ marginLeft:'280px', padding:'40px' }}>Memuat...</p></div>;
  if (!laporan) return <div style={{ display:'flex', minHeight:'100vh' }}><Sidebar active="Laporan" /><p style={{ marginLeft:'280px', padding:'40px' }}>Laporan tidak ditemukan.</p></div>;

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar active="Laporan" />
      <div style={{ marginLeft:'260px', flex:1, padding:'40px' }}>

        <Link href="/admin/laporan" style={{ display:'inline-block', marginBottom:'20px', color:'#E33539' }}>
          <Icon icon="weui:back-filled" style={{ fontSize:'24px' }} />
        </Link>

        <h1 style={{ fontSize:'18px', fontWeight:'700', marginBottom:'24px', color:'#1A1A1A' }}>DETAIL LAPORAN</h1>

        <div style={{ display:'flex', gap:'40px', alignItems:'flex-start' }}>

          {/* KIRI */}
          <div style={{ flex:'0 0 52%' }}>
            <div style={{ position:'relative', width:'100%', height:'220px', borderRadius:'4px', overflow:'hidden', marginBottom:'16px', background:'#F5F5F5' }}>
              {laporan.image
                ? <Image src={`http://localhost:5000/uploads/${laporan.image}`} alt={laporan.header} fill unoptimized={true} style={{ objectFit:'cover' }} />
                : <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%' }}><Icon icon="material-symbols:image" style={{ fontSize:'60px', color:'#D1D5DB' }} /></div>
              }
            </div>
            <hr style={{ border:'none', borderTop:'1px solid #E5E7EB', marginBottom:'12px' }} />
            <p style={{ fontSize:'14px', color:'#1A1A1A', marginBottom:'12px' }}>{laporan.header}</p>
            <hr style={{ border:'none', borderTop:'1px solid #E5E7EB', marginBottom:'12px' }} />
            <div style={{ marginBottom:'12px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'6px' }}>
                <Icon icon="mdi:tag" style={{ fontSize:'16px', color:'#2A3239' }} />
                <span style={{ fontWeight:'700', fontSize:'14px' }}>{laporan.category_name}</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                <Icon icon={statusConfig[laporan.status]?.icon} style={{ fontSize:'16px', color:statusConfig[laporan.status]?.color }} />
                <span style={{ fontSize:'14px', color:statusConfig[laporan.status]?.color }}>{statusConfig[laporan.status]?.label}</span>
              </div>
            </div>
            <hr style={{ border:'none', borderTop:'1px solid #E5E7EB', marginBottom:'12px' }} />
            <div style={{ marginBottom:'12px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'8px' }}>
                <Icon icon="mdi:map-marker" style={{ color:'#E33539', fontSize:'16px' }} />
                <span style={{ fontSize:'14px' }}>{laporan.location}</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                <Icon icon="lets-icons:date-fill" style={{ color:'#E33539', fontSize:'16px' }} />
                <span style={{ fontSize:'14px' }}>{laporan.incident_date?.split('T')[0]}</span>
              </div>
            </div>
            <hr style={{ border:'none', borderTop:'1px solid #E5E7EB', marginBottom:'12px' }} />
            <p style={{ fontSize:'14px', color:'#4B5563', lineHeight:'1.8', marginBottom:'12px' }}>{laporan.body}</p>
            <hr style={{ border:'none', borderTop:'1px solid #E5E7EB', marginBottom:'12px' }} />
            <div style={{ display:'flex', alignItems:'center', gap:'20px', marginBottom:'12px' }}>
              {laporan.is_public===1 && (
                <div style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'14px', color:'#4B5563' }}>
                  <Icon icon="mdi:like" style={{ fontSize:'18px' }} />{laporan.total_likes}
                </div>
              )}
              <div style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'14px', color:'#4B5563' }}>
                <Icon icon={laporan.is_public===1 ? 'weui:eyes-on-filled' : 'weui:eyes-off-filled'} style={{ fontSize:'18px' }} />
                {laporan.is_public===1 ? 'Publik' : 'Privat'}
              </div>
            </div>
            {laporan.responses && laporan.responses.length > 0 && (
              <div style={{ padding:'12px', background:'#F9FAFB', borderRadius:'6px' }}>
                <p style={{ fontSize:'13px', fontWeight:'600', marginBottom:'8px' }}>Respon Admin:</p>
                {laporan.responses.map((r, i) => (
                  <div key={i} style={{ marginBottom:'6px' }}>
                    <p style={{ fontSize:'13px', color:'#4B5563' }}>{r.message}</p>
                    <p style={{ fontSize:'11px', color:'#6B7280' }}>— {r.admin_name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* KANAN - KOMENTAR */}
          <div style={{ flex:1, background:'#F9FAFB', borderRadius:'8px', padding:'20px', position:'sticky', top:'80px' }}>
            <p style={{ fontWeight:'600', fontSize:'14px', marginBottom:'16px', color:'#1A1A1A' }}>Komentar({komentar.length})</p>
            {komentar.length === 0 ? (
              <p style={{ fontSize:'13px', color:'#6B7280' }}>Belum ada komentar.</p>
            ) : (
              komentar.map((kom) => (
                <div key={kom.id} style={{ display:'flex', gap:'10px', marginBottom:'16px' }}>
                  <div style={{ width:'32px', height:'32px', borderRadius:'50%', background:'#D1D5DB', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <Icon icon="gg:profile" style={{ fontSize:'20px', color:'#6B7280' }} />
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'4px' }}>
                      <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
                        <span style={{ fontSize:'12px', fontWeight:'600', color:'#1A1A1A' }}>@{kom.username}</span>
                        <span style={{ fontSize:'11px', color:'#22C55E' }}>{kom.time_ago}</span>
                      </div>
                      <button onClick={() => handleHapusKomentar(kom.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'#E33539' }}>
                        <Icon icon="mdi:close-circle" style={{ fontSize:'16px' }} />
                      </button>
                    </div>
                    <p style={{ fontSize:'12px', color:'#4B5563', lineHeight:'1.6' }}>{kom.body}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}