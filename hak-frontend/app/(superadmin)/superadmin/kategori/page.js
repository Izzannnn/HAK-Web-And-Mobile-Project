'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import api from '@/lib/axios';

const Sidebar = ({ active }) => (
  <div style={{ width:'260px', background:'#F5F5F5', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'32px 20px', position:'fixed', top:0, left:0, height:'100vh' }}>
    <div>
      <div style={{ marginBottom:'40px', textAlign:'center' }}>
        <Image src="/images/logo.png" alt="HAK Logo" width={120} height={70} style={{ objectFit:'contain' }} />
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:'8px' }}>
        {[
          { href:'/admin/dashboard', icon:'material-symbols:dashboard', label:'Dashboard' },
          { href:'/admin/laporan', icon:'ic:baseline-report', label:'Laporan' },
          { href:'/admin/history', icon:'material-symbols:history', label:'History' },
          { href:'/superadmin/user', icon:'fluent:people-list-24-filled', label:'Management Users' },
          { href:'/superadmin/kategori', icon:'material-symbols:category', label:'Management Category' },
        ].map((item) => (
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
        <p style={{ fontWeight:'700', fontSize:'14px', color:'#1A1A1A', marginTop:'8px' }}>Super Admin</p>
      </div>
    </div>
  </div>
);

export default function ManagementKategori() {
  const [kategori, setKategori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editKat, setEditKat] = useState(null);
  const [showHapusModal, setShowHapusModal] = useState(false);
  const [hapusId, setHapusId] = useState(null);
  const [form, setForm] = useState({ category_name:'' });

  useEffect(() => { fetchKategori(); }, []);

  const fetchKategori = async () => {
    try {
      const res = await api.get('/categories');
      setKategori(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const openTambah = () => {
    setEditKat(null);
    setForm({ category_name:'' });
    setShowModal(true);
  };

  const openEdit = (kat) => {
    setEditKat(kat);
    setForm({ category_name: kat.category_name });
    setShowModal(true);
  };

  const handleSubmit = async () => {
    try {
      if (editKat) {
        await api.put(`/categories/${editKat.id}`, form);
      } else {
        await api.post('/categories', form);
      }
      setShowModal(false);
      fetchKategori();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal simpan kategori');
    }
  };

  const handleHapus = async () => {
    try {
      await api.delete(`/categories/${hapusId}`);
      setShowHapusModal(false);
      fetchKategori();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal hapus kategori');
    }
  };

  const modalStyle = { position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999 };
  const modalBoxStyle = { background:'#FFFFFF', borderRadius:'8px', padding:'32px', width:'400px' };

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar active="Management Category" />
      <div style={{ marginLeft:'260px', flex:1, padding:'40px' }}>
        <h2 style={{ fontSize:'18px', fontWeight:'700', marginBottom:'16px', color:'#1A1A1A' }}>Daftar Kategori</h2>
        <button onClick={openTambah} style={{ padding:'10px 20px', background:'#2A3239', color:'#FFFFFF', border:'none', borderRadius:'6px', fontSize:'14px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif', marginBottom:'32px' }}>
          + Tambah Kategori
        </button>
        {loading ? <p style={{ color:'#6B7280' }}>Memuat...</p> : kategori.map((kat) => (
          <div key={kat.id}>
            <div style={{ marginBottom:'12px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'4px' }}>
                <Icon icon="material-symbols:category" style={{ fontSize:'20px', color:'#2A3239' }} />
                <span style={{ fontSize:'15px', fontWeight:'600', color:'#1A1A1A' }}>{kat.category_name}</span>
              </div>
              <div style={{ display:'flex', gap:'10px', marginTop:'10px' }}>
                <button onClick={() => openEdit(kat)} style={{ padding:'8px 24px', background:'#2A3239', color:'#FFFFFF', border:'none', borderRadius:'4px', fontSize:'13px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Edit</button>
                <button onClick={() => { setHapusId(kat.id); setShowHapusModal(true); }} style={{ padding:'8px 24px', background:'#E33539', color:'#FFFFFF', border:'none', borderRadius:'4px', fontSize:'13px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Hapus</button>
              </div>
            </div>
            <hr style={{ border:'none', borderTop:'1px solid #1A1A1A', marginBottom:'16px' }} />
          </div>
        ))}
      </div>

      {showModal && (
        <div style={modalStyle}>
          <div style={modalBoxStyle}>
            <h2 style={{ fontSize:'18px', fontWeight:'700', marginBottom:'20px', color:'#1A1A1A' }}>{editKat ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
            <div style={{ marginBottom:'20px' }}>
              <label style={{ fontSize:'13px', fontWeight:'600', display:'block', marginBottom:'6px' }}>Nama Kategori</label>
              <input type="text" placeholder="Masukkan nama kategori" value={form.category_name} onChange={(e) => setForm({ category_name: e.target.value })}
                style={{ width:'100%', padding:'10px 14px', border:'1px solid #D1D5DB', borderRadius:'6px', fontSize:'13px', fontFamily:'Poppins, sans-serif', outline:'none' }} />
            </div>
            <div style={{ display:'flex', gap:'10px' }}>
              <button onClick={handleSubmit} style={{ flex:1, padding:'12px', background:'#2A3239', color:'#FFFFFF', border:'none', borderRadius:'6px', fontSize:'14px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>
                {editKat ? 'Simpan' : 'Tambah'}
              </button>
              <button onClick={() => setShowModal(false)} style={{ flex:1, padding:'12px', background:'#E5E7EB', color:'#1A1A1A', border:'none', borderRadius:'6px', fontSize:'14px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Batal</button>
            </div>
          </div>
        </div>
      )}

      {showHapusModal && (
        <div style={modalStyle}>
          <div style={{ ...modalBoxStyle, textAlign:'center' }}>
            <p style={{ fontSize:'16px', fontWeight:'600', marginBottom:'24px', color:'#1A1A1A' }}>Yakin mau hapus kategori ini?</p>
            <div style={{ display:'flex', gap:'10px' }}>
              <button onClick={handleHapus} style={{ flex:1, padding:'12px', background:'#E33539', color:'#FFFFFF', border:'none', borderRadius:'6px', fontSize:'14px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Ya, Hapus</button>
              <button onClick={() => setShowHapusModal(false)} style={{ flex:1, padding:'12px', background:'#E5E7EB', color:'#1A1A1A', border:'none', borderRadius:'6px', fontSize:'14px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Batal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}