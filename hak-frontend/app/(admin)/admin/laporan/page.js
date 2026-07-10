'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import api from '@/lib/axios';

const statusConfig = {
  pending: { icon: 'ri:hourglass-fill', color: '#EAB308', label: 'Pending' },
  approved: { icon: 'duo-icons:approved', color: '#22C55E', label: 'Approved' },
  rejected: { icon: 'marketeq:rejected-file-2', color: '#E33539', label: 'Rejected' },
  need_evidence: { icon: 'mdi:file-alert', color: '#F97316', label: 'Perlu Dilengkapi' },
};

const kategoriList = ['Infrastruktur','Kebersihan','Keamanan','Sosial','Fasilitas Umum','Administrasi','Korupsi','Lainnya'];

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

export default function AdminLaporan() {
  const [laporan, setLaporan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [kategori, setKategori] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [showStatus, setShowStatus] = useState(false);
  const [showSort, setShowSort] = useState(false);

  useEffect(() => { fetchLaporan(); }, []);

  const fetchLaporan = async () => {
    try {
      const res = await api.get('/reports');
      setLaporan(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (id, status) => {
    const message = status !== 'approved' ? prompt(`Masukkan alasan:`) : '';
    try {
      await api.post(`/reports/${id}/respond`, { status, message });
      fetchLaporan();
    } catch (error) {
      alert('Gagal respond laporan');
    }
  };

  const handleBan = async (id) => {
    if (!confirm('Yakin mau ban laporan ini dari forum?')) return;
    try {
      await api.put(`/reports/${id}/ban`);
      fetchLaporan();
    } catch (error) {
      alert('Gagal ban laporan');
    }
  };

  const filtered = laporan
    .filter(l => l.header.toLowerCase().includes(search.toLowerCase()))
    .filter(l => kategori ? l.category_name === kategori : true)
    .filter(l => filterStatus ? l.status === filterStatus : true)
    .sort((a, b) => {
      if (sortBy === 'likes') return b.total_likes - a.total_likes;
      if (sortBy === 'terbaru') return b.id - a.id;
      if (sortBy === 'terlama') return a.id - b.id;
      return 0;
    });

  const popupStyle = { position:'absolute', top:'48px', left:0, background:'#FFFFFF', border:'1px solid #E5E7EB', borderRadius:'8px', padding:'12px', zIndex:99, minWidth:'160px', boxShadow:'0 4px 12px rgba(0,0,0,0.1)' };

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar active="Laporan" />

      <div style={{ marginLeft:'260px', flex:1, padding:'40px' }}>

        {/* SEARCH */}
        <div style={{ position:'relative', marginBottom:'20px' }}>
          <input type="text" placeholder="Cari laporan . . . ." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width:'100%', padding:'14px 48px 14px 20px', border:'none', borderRadius:'8px', fontSize:'14px', fontFamily:'Poppins, sans-serif', outline:'none', background:'#E5E7EB' }} />
          <Icon icon="mdi:magnify" style={{ position:'absolute', right:'16px', top:'50%', transform:'translateY(-50%)', fontSize:'22px', color:'#2A3239' }} />
        </div>

        {/* FILTER BUTTONS */}
        <div style={{ display:'flex', gap:'12px', marginBottom:'24px' }}>
          <div style={{ position:'relative' }}>
            <button onClick={() => { setShowFilter(!showFilter); setShowStatus(false); setShowSort(false); }}
              style={{ display:'flex', alignItems:'center', gap:'8px', padding:'10px 20px', border:'1px solid #E5E7EB', borderRadius:'8px', background:'#FFFFFF', fontSize:'14px', fontWeight:'500', cursor:'pointer', fontFamily:'Poppins, sans-serif', color:'#2A3239' }}>
              <Icon icon="carbon:global-filters" style={{ fontSize:'18px' }} /> FILTERS
            </button>
            {showFilter && (
              <div style={popupStyle}>
                <p style={{ fontSize:'12px', fontWeight:'600', marginBottom:'8px', color:'#6B7280' }}>VISIBILITAS</p>
                {['Semua','Publik','Privat'].map((f) => (
                  <div key={f} onClick={() => setShowFilter(false)} style={{ padding:'8px', fontSize:'13px', cursor:'pointer', borderRadius:'4px', color:'#1A1A1A' }}>{f}</div>
                ))}
              </div>
            )}
          </div>
          <div style={{ position:'relative' }}>
            <button onClick={() => { setShowStatus(!showStatus); setShowFilter(false); setShowSort(false); }}
              style={{ display:'flex', alignItems:'center', gap:'8px', padding:'10px 20px', border:'1px solid #E5E7EB', borderRadius:'8px', background:'#FFFFFF', fontSize:'14px', fontWeight:'500', cursor:'pointer', fontFamily:'Poppins, sans-serif', color:'#2A3239' }}>
              <Icon icon="mdi:list-status" style={{ fontSize:'18px' }} /> STATUS
            </button>
            {showStatus && (
              <div style={popupStyle}>
                {['Semua','pending','approved','rejected','need_evidence'].map((s) => (
                  <div key={s} onClick={() => { setFilterStatus(s==='Semua' ? '' : s); setShowStatus(false); }}
                    style={{ padding:'8px', fontSize:'13px', cursor:'pointer', borderRadius:'4px', color:'#1A1A1A', background: filterStatus===s ? '#F5F5F5' : 'transparent' }}>{s}</div>
                ))}
              </div>
            )}
          </div>
          <div style={{ position:'relative' }}>
            <button onClick={() => { setShowSort(!showSort); setShowFilter(false); setShowStatus(false); }}
              style={{ display:'flex', alignItems:'center', gap:'8px', padding:'10px 20px', border:'1px solid #E5E7EB', borderRadius:'8px', background:'#FFFFFF', fontSize:'14px', fontWeight:'500', cursor:'pointer', fontFamily:'Poppins, sans-serif', color:'#2A3239' }}>
              <Icon icon="tdesign:textformat-shorter" style={{ fontSize:'18px' }} /> SHORT
            </button>
            {showSort && (
              <div style={popupStyle}>
                {['Terbaru','Terlama','Likes Terbanyak'].map((s) => (
                  <div key={s} onClick={() => { setSortBy(s==='Terbaru' ? 'terbaru' : s==='Terlama' ? 'terlama' : 'likes'); setShowSort(false); }}
                    style={{ padding:'8px', fontSize:'13px', cursor:'pointer', borderRadius:'4px', color:'#1A1A1A' }}>{s}</div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* KATEGORI */}
        <div style={{ marginBottom:'24px' }}>
          <p style={{ fontSize:'13px', fontWeight:'600', marginBottom:'8px', color:'#1A1A1A' }}>Kategori</p>
          <div style={{ position:'relative', maxWidth:'400px' }}>
            <select value={kategori} onChange={(e) => setKategori(e.target.value)}
              style={{ width:'100%', padding:'12px 40px 12px 14px', border:'1px solid #D1D5DB', borderRadius:'6px', fontSize:'13px', fontFamily:'Poppins, sans-serif', outline:'none', appearance:'none', background:'#FFFFFF' }}>
              <option value="">Pilih Kategori</option>
              {kategoriList.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
            <Icon icon="mdi:chevron-down" style={{ position:'absolute', right:'12px', top:'50%', transform:'translateY(-50%)', fontSize:'20px', color:'#6B7280', pointerEvents:'none' }} />
          </div>
        </div>

        {/* LIST */}
        {loading ? <p style={{ color:'#6B7280' }}>Memuat...</p> : filtered.map((item) => (
          <div key={item.id}>
            <h3 style={{ fontWeight:'700', fontSize:'16px', marginBottom:'10px', color:'#1A1A1A' }}>{item.category_name}</h3>
            <div style={{ display:'flex', gap:'16px', marginBottom:'8px' }}>
              <div style={{ position:'relative', width:'280px', height:'160px', flexShrink:0, borderRadius:'4px', overflow:'hidden', background:'#F5F5F5' }}>
                {item.image
                  ? <Image src={`http://localhost:5000/uploads/${item.image}`} alt={item.header} fill unoptimized={true} style={{ objectFit:'cover' }} />
                  : <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%' }}><Icon icon="material-symbols:image" style={{ fontSize:'40px', color:'#D1D5DB' }} /></div>
                }
              </div>
              <div style={{ flex:1 }}>
                <p style={{ fontWeight:'500', fontSize:'14px', marginBottom:'8px', color:'#1A1A1A' }}>{item.header}</p>
                <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'6px' }}>
                  <Icon icon="mdi:map-marker" style={{ color:'#E33539', fontSize:'16px' }} />
                  <span style={{ fontSize:'13px', color:'#4B5563' }}>{item.location}</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'10px' }}>
                  <Icon icon="lets-icons:date-fill" style={{ color:'#E33539', fontSize:'16px' }} />
                  <span style={{ fontSize:'13px', color:'#4B5563' }}>{item.incident_date?.split('T')[0]}</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'16px', marginBottom:'10px' }}>
                  {item.is_public===1 && (
                    <div style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'13px', color:'#4B5563' }}>
                      <Icon icon="mdi:like" style={{ fontSize:'16px' }} />{item.total_likes}
                    </div>
                  )}
                  <div style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'13px', color:'#4B5563' }}>
                    <Icon icon="material-symbols:comment-outline-rounded" style={{ fontSize:'16px' }} />{item.total_comments}
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'13px', color: statusConfig[item.status]?.color }}>
                    <Icon icon={statusConfig[item.status]?.icon} style={{ fontSize:'16px' }} />
                    {statusConfig[item.status]?.label}
                  </div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'12px', fontSize:'13px', color:'#6B7280' }}>
                  <Icon icon={item.is_public===1 ? 'weui:eyes-on-filled' : 'weui:eyes-off-filled'} style={{ fontSize:'16px' }} />
                  {item.is_public===1 ? 'Publik' : 'Privat'}
                </div>
                <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                  <Link href={`/admin/laporan/${item.id}`}>
                    <button style={{ padding:'7px 14px', background:'#2A3239', color:'#FFFFFF', border:'none', borderRadius:'4px', fontSize:'12px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Detail laporan</button>
                  </Link>
                  {item.is_public===1 && (
                    <button onClick={() => handleBan(item.id)} style={{ padding:'7px 14px', background:'#E33539', color:'#FFFFFF', border:'none', borderRadius:'4px', fontSize:'12px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Ban Forum</button>
                  )}
                  {item.status==='pending' && (
                    <>
                      <button onClick={() => handleRespond(item.id, 'approved')} style={{ padding:'7px 14px', background:'#22C55E', color:'#FFFFFF', border:'none', borderRadius:'4px', fontSize:'12px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Approved</button>
                      <button onClick={() => handleRespond(item.id, 'rejected')} style={{ padding:'7px 14px', background:'#E33539', color:'#FFFFFF', border:'none', borderRadius:'4px', fontSize:'12px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Rejected</button>
                      <button onClick={() => handleRespond(item.id, 'need_evidence')} style={{ padding:'7px 14px', background:'#F97316', color:'#FFFFFF', border:'none', borderRadius:'4px', fontSize:'12px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Perlu Dilengkapi</button>
                    </>
                  )}
                </div>
              </div>
            </div>
            <hr style={{ border:'none', borderTop:'1px solid #E5E7EB', marginBottom:'16px' }} />
          </div>
        ))}
      </div>
    </div>
  );
}