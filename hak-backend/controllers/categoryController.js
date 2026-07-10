import pool from '../config/db.js';

// GET ALL CATEGORIES
export const getCategories = async (req, res) => {
  try {
    const [categories] = await pool.query('SELECT * FROM categories');
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET CATEGORY BY ID
export const getCategoryById = async (req, res) => {
  try {
    const [categories] = await pool.query(
      'SELECT * FROM categories WHERE id = ?',
      [req.params.id]
    );

    if (categories.length === 0) {
      return res.status(404).json({ message: 'Kategori tidak ditemukan' });
    }

    res.status(200).json(categories[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// CREATE CATEGORY
export const createCategory = async (req, res) => {
  const { category_name } = req.body;

  try {
    const [result] = await pool.query(
      'INSERT INTO categories (category_name) VALUES (?)',
      [category_name]
    );

    res.status(201).json({
      message: 'Kategori berhasil dibuat',
      id: result.insertId,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// UPDATE CATEGORY
export const updateCategory = async (req, res) => {
  const { category_name } = req.body;

  try {
    const [existing] = await pool.query(
      'SELECT * FROM categories WHERE id = ?',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Kategori tidak ditemukan' });
    }

    await pool.query(
      'UPDATE categories SET category_name = ? WHERE id = ?',
      [category_name, req.params.id]
    );

    res.status(200).json({ message: 'Kategori berhasil diupdate' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE CATEGORY
export const deleteCategory = async (req, res) => {
  try {
    const [existing] = await pool.query(
      'SELECT * FROM categories WHERE id = ?',
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Kategori tidak ditemukan' });
    }

    await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);

    res.status(200).json({ message: 'Kategori berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};