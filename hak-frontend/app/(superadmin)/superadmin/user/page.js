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

export default function ManagementUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [showHapusModal, setShowHapusModal] = useState(false);
  const [hapusId, setHapusId] = useState(null);
  const [form, setForm] = useState({ username:'', email:'', password:'', role:'user' });

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filtered = users
    .filter(u => u.username.toLowerCase().includes(search.toLowerCase()))
    .filter(u => filterRole ? u.role === filterRole : true);

  const openTambah = () => {
    setEditUser(null);
    setForm({ username:'', email:'', password:'', role:'user' });
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditUser(user);
    setForm({ username:user.username, email:user.email, password:'', role:user.role });
    setShowModal(true);
  };

  const handleSubmit = async () => {
    try {
      if (editUser) {
        await api.put(`/users/${editUser.id}`, form);
      } else {
        await api.post('/users', form);
      }
      setShowModal(false);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal simpan user');
    }
  };

  const handleHapus = async () => {
    try {
      await api.delete(`/users/${hapusId}`);
      setShowHapusModal(false);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal hapus user');
    }
  };

  const modalStyle = { position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999 };
  const modalBoxStyle = { background:'#FFFFFF', borderRadius:'8px', padding:'32px', width:'400px' };

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      <Sidebar active="Management Users" />
      <div style={{ marginLeft:'260px', flex:1, padding:'40px' }}>
        <div style={{ position:'relative', marginBottom:'20px' }}>
          <input type="text" placeholder="Cari user . . . ." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width:'100%', padding:'14px 48px 14px 20px', border:'none', borderRadius:'8px', fontSize:'14px', fontFamily:'Poppins, sans-serif', outline:'none', background:'#E5E7EB' }} />
          <Icon icon="mdi:magnify" style={{ position:'absolute', right:'16px', top:'50%', transform:'translateY(-50%)', fontSize:'22px', color:'#2A3239' }} />
        </div>
        <div style={{ marginBottom:'20px' }}>
          <p style={{ fontSize:'13px', fontWeight:'600', marginBottom:'8px', color:'#1A1A1A' }}>Filter Role</p>
          <div style={{ position:'relative', maxWidth:'400px' }}>
            <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}
              style={{ width:'100%', padding:'12px 40px 12px 14px', border:'1px solid #D1D5DB', borderRadius:'6px', fontSize:'13px', fontFamily:'Poppins, sans-serif', outline:'none', appearance:'none', background:'#FFFFFF' }}>
              <option value="">Pilih Role</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <Icon icon="mdi:chevron-down" style={{ position:'absolute', right:'12px', top:'50%', transform:'translateY(-50%)', fontSize:'20px', color:'#6B7280', pointerEvents:'none' }} />
          </div>
        </div>
        <button onClick={openTambah} style={{ padding:'10px 20px', background:'#E33539', color:'#FFFFFF', border:'none', borderRadius:'6px', fontSize:'14px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif', marginBottom:'24px' }}>
          + Tambah Users
        </button>
        {loading ? <p style={{ color:'#6B7280' }}>Memuat...</p> : filtered.map((user) => (
          <div key={user.id}>
            <div style={{ marginBottom:'12px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'4px' }}>
                <Icon icon="gg:profile" style={{ fontSize:'20px', color:'#2A3239' }} />
                <span style={{ fontSize:'15px', fontWeight:'600', color:'#1A1A1A' }}>{user.username}</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'4px', paddingLeft:'4px' }}>
                <Icon icon="garden:email-fill-16" style={{ fontSize:'16px', color:'#2A3239' }} />
                <span style={{ fontSize:'14px', color:'#4B5563' }}>{user.email}</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'4px', paddingLeft:'4px' }}>
                <Icon icon="mdi:account-circle" style={{ fontSize:'16px', color:'#2A3239' }} />
                <span style={{ fontSize:'14px', color:'#4B5563' }}>{user.role}</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'12px', paddingLeft:'4px' }}>
                <Icon icon="lets-icons:date-fill" style={{ fontSize:'16px', color:'#E33539' }} />
                <span style={{ fontSize:'14px', color:'#4B5563' }}>Bergabung: {user.created_at?.split('T')[0]}</span>
              </div>
              <div style={{ display:'flex', gap:'10px' }}>
                <button onClick={() => openEdit(user)} style={{ padding:'8px 24px', background:'#2A3239', color:'#FFFFFF', border:'none', borderRadius:'4px', fontSize:'13px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Edit</button>
                {user.role !== 'super_admin' && (
                  <button onClick={() => { setHapusId(user.id); setShowHapusModal(true); }} style={{ padding:'8px 24px', background:'#E33539', color:'#FFFFFF', border:'none', borderRadius:'4px', fontSize:'13px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Hapus</button>
                )}
              </div>
            </div>
            <hr style={{ border:'none', borderTop:'1px solid #1A1A1A', marginBottom:'16px' }} />
          </div>
        ))}
      </div>

      {showModal && (
        <div style={modalStyle}>
          <div style={modalBoxStyle}>
            <h2 style={{ fontSize:'18px', fontWeight:'700', marginBottom:'20px', color:'#1A1A1A' }}>{editUser ? 'Edit User' : 'Tambah User'}</h2>
            {[
              { label:'Username', key:'username', type:'text', placeholder:'Masukkan username' },
              { label:'Email', key:'email', type:'email', placeholder:'Masukkan email' },
              { label:'Password', key:'password', type:'password', placeholder:'Masukkan password' },
            ].map((field) => (
              <div key={field.key} style={{ marginBottom:'14px' }}>
                <label style={{ fontSize:'13px', fontWeight:'600', display:'block', marginBottom:'6px' }}>{field.label}</label>
                <input type={field.type} placeholder={field.placeholder} value={form[field.key]} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  style={{ width:'100%', padding:'10px 14px', border:'1px solid #D1D5DB', borderRadius:'6px', fontSize:'13px', fontFamily:'Poppins, sans-serif', outline:'none' }} />
              </div>
            ))}
            <div style={{ marginBottom:'20px' }}>
              <label style={{ fontSize:'13px', fontWeight:'600', display:'block', marginBottom:'6px' }}>Role</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
                style={{ width:'100%', padding:'10px 14px', border:'1px solid #D1D5DB', borderRadius:'6px', fontSize:'13px', fontFamily:'Poppins, sans-serif', outline:'none' }}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div style={{ display:'flex', gap:'10px' }}>
              <button onClick={handleSubmit} style={{ flex:1, padding:'12px', background:'#2A3239', color:'#FFFFFF', border:'none', borderRadius:'6px', fontSize:'14px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>
                {editUser ? 'Simpan' : 'Tambah'}
              </button>
              <button onClick={() => setShowModal(false)} style={{ flex:1, padding:'12px', background:'#E5E7EB', color:'#1A1A1A', border:'none', borderRadius:'6px', fontSize:'14px', fontWeight:'600', cursor:'pointer', fontFamily:'Poppins, sans-serif' }}>Batal</button>
            </div>
          </div>
        </div>
      )}

      {showHapusModal && (
        <div style={modalStyle}>
          <div style={{ ...modalBoxStyle, textAlign:'center' }}>
            <p style={{ fontSize:'16px', fontWeight:'600', marginBottom:'24px', color:'#1A1A1A' }}>Yakin mau hapus user ini?</p>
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