import { pool } from '../utils/db.js';
import { sendRegistrationEmail } from '../utils/mailer.js';

export async function createUser(req, res) {
  try {
    const { name, email, phone } = req.body;
    if (!name || !email || !phone) {
      if (req.file) { /* uploaded file stays; we won't delete here to keep simple */ }
      return res.status(400).json({ error: 'name, email, phone are required' });
    }
    const profilePath = req.file ? `/uploads/${req.file.filename}` : null;

    // Insert into DB
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, phone, profile_picture) VALUES (?, ?, ?, ?)', 
      [name, email, phone, profilePath]
    );

    // Send email (best-effort, but don't fail the API if mail fails)
    try {
      await sendRegistrationEmail(email, name);
    } catch (mailErr) {
      console.error('Email error:', mailErr.message);
    }

    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function listUsers(req, res) {
  try {
    const [rows] = await pool.execute('SELECT * FROM users ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function getUser(req, res) {
  try {
    const id = req.params.id;
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function updateUser(req, res) {
  try {
    const id = req.params.id;
    const { name, email, phone } = req.body;

    // Fetch current
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    const current = rows[0];

    const newName = name ?? current.name;
    const newEmail = email ?? current.email;
    const newPhone = phone ?? current.phone;
    const newPP = req.file ? `/uploads/${req.file.filename}` : current.profile_picture;

    await pool.execute(
      'UPDATE users SET name = ?, email = ?, phone = ?, profile_picture = ? WHERE id = ?',
      [newName, newEmail, newPhone, newPP, id]
    );

    const [after] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    res.json(after[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function deleteUser(req, res) {
  try {
    const id = req.params.id;
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Not found' });

    await pool.execute('DELETE FROM users WHERE id = ?', [id]);
    res.json({ message: 'Deleted', id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}
