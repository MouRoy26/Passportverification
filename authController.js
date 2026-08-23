// =====================================================================
// Auth Controller - registration & login for applicants and admins
// =====================================================================
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });
}

// ---------------------------------------------------------------------
// POST /api/auth/register  -> new applicant registers
// ---------------------------------------------------------------------
exports.registerApplicant = async (req, res) => {
  try {
    const {
      full_name, email, password, phone, date_of_birth,
      gender, address, city, state, pincode, aadhaar_number
    } = req.body;

    if (!full_name || !email || !password || !phone || !date_of_birth) {
      return res.status(400).json({ message: 'Missing required fields.' });
    }

    const [existing] = await pool.query(
      'SELECT applicant_id FROM applicants WHERE email = ?', [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO applicants
       (full_name, email, password_hash, phone, date_of_birth, gender, address, city, state, pincode, aadhaar_number)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [full_name, email, password_hash, phone, date_of_birth, gender, address, city, state, pincode, aadhaar_number]
    );

    const token = signToken({ id: result.insertId, role: 'applicant', email });
    res.status(201).json({
      message: 'Registration successful.',
      token,
      user: { id: result.insertId, full_name, email, role: 'applicant' }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

// ---------------------------------------------------------------------
// POST /api/auth/login  -> applicant login
// ---------------------------------------------------------------------
exports.loginApplicant = async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query(
      'SELECT * FROM applicants WHERE email = ?', [email]
    );
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const applicant = rows[0];
    const match = await bcrypt.compare(password, applicant.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken({ id: applicant.applicant_id, role: 'applicant', email });
    res.json({
      message: 'Login successful.',
      token,
      user: { id: applicant.applicant_id, full_name: applicant.full_name, email, role: 'applicant' }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during login.' });
  }
};

// ---------------------------------------------------------------------
// POST /api/auth/admin/login  -> admin/officer login
// ---------------------------------------------------------------------
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query(
      'SELECT * FROM admins WHERE email = ?', [email]
    );
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const admin = rows[0];
    const match = await bcrypt.compare(password, admin.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken({ id: admin.admin_id, role: 'admin', email });
    res.json({
      message: 'Login successful.',
      token,
      user: { id: admin.admin_id, full_name: admin.full_name, email, role: 'admin' }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during login.' });
  }
};
