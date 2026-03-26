const db = require('../config/db');
const bcrypt = require('bcryptjs');

const createUser = async (userData) => {
  const { email, phone, password, first_name, last_name, company_name, role = 'customer' } = userData;
  const hashedPassword = await bcrypt.hash(password, 10);
  const query = `
    INSERT INTO users (email, phone, password_hash, first_name, last_name, company_name, role)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, email, phone, first_name, last_name, company_name, role, created_at
  `;
  const values = [email, phone, hashedPassword, first_name, last_name, company_name, role];
  const result = await db.query(query, values);
  return result.rows[0];
};

const findUserByEmail = async (email) => {
  const query = 'SELECT * FROM users WHERE email = $1';
  const result = await db.query(query, [email]);
  return result.rows[0];
};

const findUserById = async (id) => {
  const query = 'SELECT id, email, phone, first_name, last_name, company_name, role, credit_limit, email_verified, created_at FROM users WHERE id = $1';
  const result = await db.query(query, [id]);
  return result.rows[0];
};

const setVerificationToken = async (userId, token, expires) => {
  const query = `
    UPDATE users
    SET verification_token = $1, verification_token_expires = $2
    WHERE id = $3
  `;
  await db.query(query, [token, expires, userId]);
};

const findUserByVerificationToken = async (token) => {
  console.log('[DEBUG] Searching for token:', token);
  const query = 'SELECT * FROM users WHERE verification_token = $1 AND verification_token_expires > NOW()';
  const result = await db.query(query, [token]);
  console.log('[DEBUG] Found rows count:', result.rows.length);
  if (result.rows.length > 0) {
    console.log('[DEBUG] User id:', result.rows[0].id);
  } else {
    console.log('[DEBUG] No user found with this token');
  }
  return result.rows[0];
};

const verifyEmail = async (userId) => {
  const query = `
    UPDATE users
    SET email_verified = true, verification_token = NULL, verification_token_expires = NULL
    WHERE id = $1
    RETURNING id, email, role, email_verified
  `;
  const result = await db.query(query, [userId]);
  return result.rows[0];
};

const setResetToken = async (userId, token, expires) => {
  const query = `
    UPDATE users
    SET reset_token = $1, reset_token_expires = $2
    WHERE id = $3
  `;
  await db.query(query, [token, expires, userId]);
};

const findUserByResetToken = async (token) => {
  const query = 'SELECT * FROM users WHERE reset_token = $1 AND reset_token_expires > NOW()';
  const result = await db.query(query, [token]);
  return result.rows[0];
};

const updatePassword = async (userId, newHashedPassword) => {
  const query = `
    UPDATE users
    SET password_hash = $1, reset_token = NULL, reset_token_expires = NULL
    WHERE id = $2
  `;
  await db.query(query, [newHashedPassword, userId]);
};

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  setVerificationToken,
  findUserByVerificationToken,
  verifyEmail,
  setResetToken,
  findUserByResetToken,
  updatePassword,
};