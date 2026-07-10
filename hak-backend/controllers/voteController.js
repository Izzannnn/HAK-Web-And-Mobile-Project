import pool from '../config/db.js';

// TOGGLE VOTE (like/unlike)
export const toggleVote = async (req, res) => {
  try {
    const [report] = await pool.query(
      'SELECT * FROM public_reports WHERE id = ?',
      [req.params.reportId]
    );

    if (report.length === 0) {
      return res.status(404).json({ message: 'Laporan tidak ditemukan' });
    }

    if (!report[0].is_public) {
      return res.status(403).json({ message: 'Laporan privat tidak bisa di-vote' });
    }

    // Cek udah vote belum
    const [existing] = await pool.query(
      'SELECT * FROM votes WHERE user_id = ? AND report_id = ?',
      [req.user.id, req.params.reportId]
    );

    if (existing.length > 0) {
      // Udah vote → unlike
      await pool.query(
        'DELETE FROM votes WHERE user_id = ? AND report_id = ?',
        [req.user.id, req.params.reportId]
      );
      return res.status(200).json({ message: 'Unlike berhasil', liked: false });
    } else {
      // Belum vote → like
      await pool.query(
        'INSERT INTO votes (user_id, report_id) VALUES (?, ?)',
        [req.user.id, req.params.reportId]
      );
      return res.status(201).json({ message: 'Like berhasil', liked: true });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET VOTE COUNT BY REPORT
export const getVoteCount = async (req, res) => {
  try {
    const [result] = await pool.query(
      'SELECT COUNT(*) as total_likes FROM votes WHERE report_id = ?',
      [req.params.reportId]
    );

    // Cek apakah user sudah like
    let isLiked = false;
    if (req.user) {
      const [userVote] = await pool.query(
        'SELECT * FROM votes WHERE user_id = ? AND report_id = ?',
        [req.user.id, req.params.reportId]
      );
      isLiked = userVote.length > 0;
    }

    res.status(200).json({
      total_likes: result[0].total_likes,
      is_liked: isLiked,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};