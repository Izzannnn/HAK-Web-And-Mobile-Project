'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';

export default function BuatLaporan() {
  const router = useRouter();
  const [form, setForm] = useState({
    judul: '',
    kategori: '',
    lokasi: '',
    tanggal: '',
    deskripsi: '',
    visibilitas: 'Publik',
  });
  const [preview, setPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [imageFile, setImageFile] = useState(null);

  const kategoriList = [
    'Infrastruktur', 'Kebersihan', 'Keamanan',
    'Sosial', 'Fasilitas Umum', 'Administrasi', 'Korupsi', 'Lainnya'
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
const handleImage = (file) => {
  if (file) {
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setPreview(url);
  }
};
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleImage(file);
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 14px',
    border: '1px solid #D1D5DB',
    borderRadius: '6px',
    fontSize: '13px',
    fontFamily: 'Poppins, sans-serif',
    outline: 'none',
    color: '#1A1A1A',
    background: '#FFFFFF',
  };

  const labelStyle = {
    fontSize: '12px',
    fontWeight: '600',
    color: '#1A1A1A',
    display: 'block',
    marginBottom: '6px',
  };

  const handleSubmit = async () => {
  if (!form.judul || !form.kategori || !form.lokasi || !form.tanggal || !form.deskripsi) {
    alert('Mohon isi semua field!');
    return;
  }

  try {
    // Ambil category_id dari nama kategori
    const kategoriMap = {
      'Infrastruktur': 1,
      'Kebersihan': 2,
      'Keamanan': 3,
      'Sosial': 4,
      'Fasilitas Umum': 5,
      'Administrasi': 6,
      'Korupsi': 7,
      'Lainnya': 8,
    };

    const formData = new FormData();
    formData.append('header', form.judul);
    formData.append('body', form.deskripsi);
    formData.append('location', form.lokasi);
    formData.append('incident_date', form.tanggal);
    formData.append('category_id', kategoriMap[form.kategori]);
    formData.append('is_public', form.visibilitas === 'Publik' ? 'true' : 'false');
    if (imageFile) formData.append('image', imageFile);

    await api.post('/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    alert('Laporan berhasil dikirim!');
    router.push('/dashboard');

  } catch (error) {
    alert(error.response?.data?.message || 'Gagal mengirim laporan');
  }
};

  return (
    <div>
      {/* NAVBAR SIMPEL */}
      <nav style={{
        background: '#FFFFFF',
        borderBottom: '1px solid #E5E7EB',
        padding: '0 40px',
        height: '72px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <Image src="/images/logo.png" alt="HAK Logo" width={120} height={70} style={{ objectFit: 'contain' }} />
        <Link href="/dashboard">
          <Icon icon="mdi:close-circle" style={{ fontSize: '36px', color: '#E33539', cursor: 'pointer' }} />
        </Link>
      </nav>

      {/* KONTEN */}
      <main style={{ padding: '40px 80px 80px' }}>
        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '20px', fontWeight: '700', color: '#1A1A1A', marginBottom: '4px' }}>Buat Laporan Baru</h1>
          <p style={{ fontSize: '14px', color: '#6B7280' }}>Sampaikan aduanmu kepada kami</p>
        </div>

        {/* Form */}
        <div style={{
          maxWidth: '560px',
          margin: '0 auto',
          background: '#FFFFFF',
          border: '1px solid #E5E7EB',
          borderRadius: '8px',
          padding: '32px',
        }}>
          {/* Judul */}
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Judul Laporan</label>
            <input
              type="text"
              name="judul"
              placeholder="Masukkan Judul"
              value={form.judul}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>

          {/* Kategori */}
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Kategori</label>
            <div style={{ position: 'relative' }}>
              <select
                name="kategori"
                value={form.kategori}
                onChange={handleChange}
                style={{ ...inputStyle, appearance: 'none', paddingRight: '40px' }}
              >
                <option value="">Pilih Kategori</option>
                {kategoriList.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
              <Icon icon="mdi:chevron-down" style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '20px',
                color: '#6B7280',
                pointerEvents: 'none',
              }} />
            </div>
          </div>

          {/* Lokasi */}
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Lokasi Kejadian</label>
            <input
              type="text"
              name="lokasi"
              placeholder="Masukkan Lokasi"
              value={form.lokasi}
              onChange={handleChange}
              style={inputStyle}
            />
          </div>

          {/* Tanggal */}
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Tanggal Kejadian</label>
            <div style={{ position: 'relative' }}>
              <input
                type="date"
                name="tanggal"
                value={form.tanggal}
                onChange={handleChange}
                style={{ ...inputStyle, paddingRight: '40px' }}
              />
              <Icon icon="lets-icons:date-fill" style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '20px',
                color: '#6B7280',
                pointerEvents: 'none',
              }} />
            </div>
          </div>

          {/* Deskripsi */}
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Dekskripsi</label>
            <textarea
              name="deskripsi"
              placeholder="....."
              value={form.deskripsi}
              onChange={handleChange}
              rows={6}
              style={{ ...inputStyle, resize: 'none' }}
            />
          </div>

          {/* Upload Gambar */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => document.getElementById('fileInput').click()}
            style={{
              border: `2px dashed ${dragOver ? '#E33539' : '#D1D5DB'}`,
              borderRadius: '6px',
              padding: '32px',
              textAlign: 'center',
              cursor: 'pointer',
              marginBottom: '16px',
              background: dragOver ? '#FEF2F2' : '#FFFFFF',
            }}
          >
            {preview ? (
              <div style={{ position: 'relative', width: '100%', height: '160px' }}>
                <Image src={preview} alt="Preview" fill style={{ objectFit: 'contain' }} />
              </div>
            ) : (
              <>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <Icon icon="material-symbols:image" style={{ fontSize: '32px', color: '#6B7280', marginBottom: '8px' }} />
              <p style={{ fontSize: '13px', color: '#4B5563' }}>
                Drop your <span style={{ color: '#E33539' }}>image</span> here,<br />or Drag
              </p>
            </div>
              </>
            )}
            <input
              id="fileInput"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => handleImage(e.target.files[0])}
            />
          </div>

          {/* Visibilitas */}
          <div style={{ marginBottom: '24px' }}>
            <label style={labelStyle}>Visibiltas</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {['Publik', 'Privat'].map((v) => (
                <label key={v} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="visibilitas"
                    value={v}
                    checked={form.visibilitas === v}
                    onChange={handleChange}
                    style={{ cursor: 'pointer' }}
                  />
                  {v}
                </label>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
          onClick={handleSubmit}
           style={{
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
            Kirim Laporan
          </button>
        </div>
      </main>
    </div>
  );
}