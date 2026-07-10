import pool from '../config/db.js';

// GET COMMENTS BY REPORT ID
export const getCommentsByReport = async (req, res) => {
  try {
    const [comments] = await pool.query(`
      SELECT 
        cm.*,
        u.username,
        get_time_ago(cm.created_at) as time_ago
      FROM comments cm
      JOIN users u ON cm.user_id = u.id
      WHERE cm.report_id = ?
      ORDER BY cm.created_at DESC
    `, [req.params.reportId]);

    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// CREATE COMMENT
export const createComment = async (req, res) => {
  const { body } = req.body;

  try {
    const [report] = await pool.query(
      'SELECT * FROM public_reports WHERE id = ?',
      [req.params.reportId]
    );

    if (report.length === 0) {
      return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    }

    const [result] = await pool.query(
      'INSERT INTO comments (body, user_id, report_id) VALUES (?, ?, ?)',
      [body, req.user.id, req.params.reportId]
    );

    // Kirim notifikasi ke pemilik laporan
    if (report[0].user_id !== req.user.id) {
      await pool.query(
        'INSERT INTO notifications (user_id, title, message, type, report_id) VALUES (?, ?, ?, ?, ?)',
        [
          report[0].user_id,
          'Komentar Baru',
          `Ada komentar baru di laporan "${report[0].header}"`,
          'comment',
          req.params.reportId,
        ]
      );
    }

    res.status(201).json({
      message: 'Komentar berhasil dibuat',
      id: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// UPDATE COMMENT (pemilik komentar)
export const updateComment = async (req, res) => {
  const { body } = req.body;

  try {
    const [existing] = await pool.query(
      'SELECT * FROM comments WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Komentar tidak ditemukan' });
    }

    await pool.query(
      'UPDATE comments SET body = ? WHERE id = ?',
      [body, req.params.id]
    );

    res.status(200).json({ message: 'Komentar berhasil diupdate' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE COMMENT (pemilik komentar)
export const deleteComment = async (req, res) => {
  try {
    const [existing] = await pool.query(
      'SELECT * FROM comments WHERE id = ?',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Komentar tidak ditemukan' });
    }

    // Pemilik komentar atau admin bisa hapus
    if (existing[0].user_id !== req.user.id && !['admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Akses ditolak' });
    }

    await pool.query('DELETE FROM comments WHERE id = ?', [req.params.id]);

    res.status(200).json({ message: 'Komentar berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};