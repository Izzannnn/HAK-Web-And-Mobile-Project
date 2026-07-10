import pool from '../config/db.js';
import fs from 'fs';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendNotificationEmail = async (email, subject, message) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject,
      html: `<p>${message}</p>`,
    });
  } catch (error) {
    console.log('Email error:', error.message);
  }
};

// GET ALL REPORTS (public - untuk forum)
export const getPublicReports = async (req, res) => {
  try {
    const [reports] = await pool.query(`
      SELECT 
        pr.*,
        u.username,
        c.category_name,
        COUNT(DISTINCT v.id) as total_likes,
        COUNT(DISTINCT cm.id) as total_comments,
        get_time_ago(pr.created_at) as time_ago
      FROM public_reports pr
      JOIN users u ON pr.user_id = u.id
      JOIN categories c ON pr.category_id = c.id
      LEFT JOIN votes v ON pr.id = v.report_id
      LEFT JOIN comments cm ON pr.id = cm.report_id
      WHERE pr.is_public = TRUE 
      GROUP BY pr.id
      ORDER BY total_likes DESC
    `);
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET ALL REPORTS (admin - semua laporan)
export const getAllReports = async (req, res) => {
  try {
    const [reports] = await pool.query(`
      SELECT 
        pr.*,
        u.username,
        u.email,
        c.category_name,
        COUNT(DISTINCT v.id) as total_likes,
        COUNT(DISTINCT cm.id) as total_comments,
        get_time_ago(pr.created_at) as time_ago
      FROM public_reports pr
      JOIN users u ON pr.user_id = u.id
      JOIN categories c ON pr.category_id = c.id
      LEFT JOIN votes v ON pr.id = v.report_id
      LEFT JOIN comments cm ON pr.id = cm.report_id
      GROUP BY pr.id
      ORDER BY pr.created_at DESC
    `);
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET MY REPORTS (user - laporan milik sendiri)
export const getMyReports = async (req, res) => {
  try {
    const [reports] = await pool.query(`
      SELECT 
        pr.*,
        c.category_name,
        COUNT(DISTINCT v.id) as total_likes,
        COUNT(DISTINCT cm.id) as total_comments,
        get_time_ago(pr.created_at) as time_ago
      FROM public_reports pr
      JOIN categories c ON pr.category_id = c.id
      LEFT JOIN votes v ON pr.id = v.report_id
      LEFT JOIN comments cm ON pr.id = cm.report_id
      WHERE pr.user_id = ?
      GROUP BY pr.id
      ORDER BY pr.created_at DESC
    `, [req.user.id]);
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET REPORT BY ID
export const getReportById = async (req, res) => {
  try {
    const [reports] = await pool.query(`
      SELECT 
        pr.*,
        u.username,
        u.email,
        c.category_name,
        COUNT(DISTINCT v.id) as total_likes,
        COUNT(DISTINCT cm.id) as total_comments,
        get_time_ago(pr.created_at) as time_ago
      FROM public_reports pr
      JOIN users u ON pr.user_id = u.id
      JOIN categories c ON pr.category_id = c.id
      LEFT JOIN votes v ON pr.id = v.report_id
      LEFT JOIN comments cm ON pr.id = cm.report_id
      WHERE pr.id = ?
      GROUP BY pr.id
    `, [req.params.id]);

    if (reports.length === 0) {
      return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    }

    // Ambil responses dari admin
    const [responses] = await pool.query(`
      SELECT rr.*, u.username as admin_name
      FROM report_responses rr
      JOIN users u ON rr.admin_id = u.id
      WHERE rr.report_id = ?
      ORDER BY rr.created_at DESC
    `, [req.params.id]);

    res.status(200).json({ ...reports[0], responses });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// CREATE REPORT
export const createReport = async (req, res) => {
  const { header, body, location, incident_date, category_id, is_public } = req.body;
  const image = req.file ? req.file.filename : null;

  try {
    const [result] = await pool.query(
      `INSERT INTO public_reports 
        (header, body, location, incident_date, image, is_public, user_id, category_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [header, body, location, incident_date, image, is_public === 'true', req.user.id, category_id]
    );

    res.status(201).json({
      message: 'Laporan berhasil dibuat',
      id: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// UPDATE REPORT
export const updateReport = async (req, res) => {
  const { header, body, location, incident_date, category_id, is_public } = req.body;

  try {
    const [existing] = await pool.query(
      'SELECT * FROM public_reports WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    }

    if (existing[0].status === 'approved') {
      return res.status(403).json({ message: 'Laporan yang sudah approved tidak bisa diedit' });
    }

    let image = existing[0].image;
    if (req.file) {
      // Hapus gambar lama
      if (image) fs.unlinkSync(`uploads/${image}`);
      image = req.file.filename;
    }

    await pool.query(
      `UPDATE public_reports 
       SET header = ?, body = ?, location = ?, incident_date = ?, image = ?, is_public = ?, category_id = ?
       WHERE id = ?`,
      [header, body, location, incident_date, image, is_public === 'true', category_id, req.params.id]
    );

    res.status(200).json({ message: 'Laporan berhasil diupdate' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE REPORT
export const deleteReport = async (req, res) => {
  try {
    const [existing] = await pool.query(
      'SELECT * FROM public_reports WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    }

    if (existing[0].image) {
      try { fs.unlinkSync(`uploads/${existing[0].image}`); } catch (e) {}
    }

    await pool.query('DELETE FROM public_reports WHERE id = ?', [req.params.id]);

    res.status(200).json({ message: 'Laporan berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// RESPOND REPORT (admin)
export const respondReport = async (req, res) => {
  const { status, message } = req.body;

  try {
    const [existing] = await pool.query(
      'SELECT pr.*, u.email, u.username FROM public_reports pr JOIN users u ON pr.user_id = u.id WHERE pr.id = ?',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    }

    // Update status laporan
    await pool.query(
      'UPDATE public_reports SET status = ? WHERE id = ?',
      [status, req.params.id]
    );

    // Simpan response admin
    await pool.query(
      'INSERT INTO report_responses (report_id, admin_id, status, message) VALUES (?, ?, ?, ?)',
      [req.params.id, req.user.id, status, message]
    );

    // Simpan notifikasi in-app
    const notifMessage = status === 'approved'
      ? `Laporan "${existing[0].header}" telah disetujui`
      : status === 'rejected'
      ? `Laporan "${existing[0].header}" telah ditolak. Alasan: ${message}`
      : `Laporan "${existing[0].header}" membutuhkan bukti tambahan. ${message}`;

    await pool.query(
      'INSERT INTO notifications (user_id, title, message, type, report_id) VALUES (?, ?, ?, ?, ?)',
      [existing[0].user_id, `Laporan ${status}`, notifMessage, status, req.params.id]
    );

    // Kirim email notifikasi
    const subject = status === 'approved' ? 'Laporan Disetujui' :
                    status === 'rejected' ? 'Laporan Ditolak' : 'Laporan Perlu Dilengkapi';
    await sendNotificationEmail(existing[0].email, subject, notifMessage);

    res.status(200).json({ message: 'Response berhasil dikirim' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// BAN REPORT FROM FORUM (admin)
export const banReport = async (req, res) => {
  try {
    const [existing] = await pool.query(
      'SELECT * FROM public_reports WHERE id = ?',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    }

    await pool.query(
      'UPDATE public_reports SET is_public = FALSE WHERE id = ?',
      [req.params.id]
    );

    res.status(200).json({ message: 'Laporan berhasil di-ban dari forum' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET HISTORY (admin - laporan approved/rejected)
export const getHistory = async (req, res) => {
  try {
    const [reports] = await pool.query(`
      SELECT 
        pr.*,
        u.username,
        c.category_name,
        get_time_ago(pr.created_at) as time_ago
      FROM public_reports pr
      JOIN users u ON pr.user_id = u.id
      JOIN categories c ON pr.category_id = c.id
      WHERE pr.status IN ('approved', 'rejected')
      ORDER BY pr.updated_at DESC
    `);
    res.status(200).json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET STATISTIK
export const getStatistik = async (req, res) => {
  try {
    const [total] = await pool.query('SELECT COUNT(*) as total FROM public_reports');
    const [approved] = await pool.query("SELECT COUNT(*) as total FROM public_reports WHERE status = 'approved'");
    const [pending] = await pool.query("SELECT COUNT(*) as total FROM public_reports WHERE status = 'pending'");
    const [rejected] = await pool.query("SELECT COUNT(*) as total FROM public_reports WHERE status = 'rejected'");
    const [perKategori] = await pool.query(`
      SELECT c.category_name, COUNT(pr.id) as total
      FROM categories c
      LEFT JOIN public_reports pr ON c.id = pr.category_id
      GROUP BY c.id, c.category_name
    `);

    res.status(200).json({
      total: total[0].total,
      approved: approved[0].total,
      pending: pending[0].total,
      rejected: rejected[0].total,
      per_kategori: perKategori,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};