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
  const query = 'SELECT id, email, phone, first_name, last_name, company_name, role, credit_limit, created_at FROM users WHERE id = $1';
  const result = await db.query(query, [id]);
  return result.rows[0];
};

module.exports = { createUser, findUserByEmail, findUserById };