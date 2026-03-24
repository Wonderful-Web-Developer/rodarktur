const db = require('../config/db');
const bcrypt = require('bcryptjs');

class UserController {
  // Получить всех пользователей (только для админа)
  async getAll(req, res) {
    try {
      const users = await db.query(`
        SELECT id, email, phone, first_name, last_name, company_name, role, credit_limit, created_at
        FROM users
        ORDER BY id
      `);
      res.json(users.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  }

  async getById(req, res) {
    try {
      const { id } = req.params;
      const user = await db.query(
        `SELECT id, email, phone, first_name, last_name, company_name, role, credit_limit, created_at
        FROM users WHERE id = $1`,
        [id]
      );
      if (user.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }
      res.json(user.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  }

  // Создать нового пользователя (админ)
  async create(req, res) {
    try {
      const { email, password, phone, first_name, last_name, company_name, role, credit_limit } = req.body;
      
      // Проверяем, существует ли уже пользователь с таким email
      const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length > 0) {
        return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await db.query(
        `INSERT INTO users (email, password_hash, phone, first_name, last_name, company_name, role, credit_limit)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, email, phone, first_name, last_name, company_name, role, credit_limit`,
        [email, hashedPassword, phone, first_name, last_name, company_name, role || 'customer', credit_limit || 0]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  }

  // Обновить данные пользователя (админ)
  async update(req, res) {
    try {
      const { id } = req.params;
      const { email, phone, first_name, last_name, company_name, role, credit_limit } = req.body;

      // Проверяем, что пользователь существует
      const user = await db.query('SELECT id FROM users WHERE id = $1', [id]);
      if (user.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      const result = await db.query(
        `UPDATE users
         SET email = COALESCE($1, email),
             phone = COALESCE($2, phone),
             first_name = COALESCE($3, first_name),
             last_name = COALESCE($4, last_name),
             company_name = COALESCE($5, company_name),
             role = COALESCE($6, role),
             credit_limit = COALESCE($7, credit_limit),
             updated_at = NOW()
         WHERE id = $8
         RETURNING id, email, phone, first_name, last_name, company_name, role, credit_limit`,
        [email, phone, first_name, last_name, company_name, role, credit_limit, id]
      );
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  }

  // Удалить пользователя (админ)
  async delete(req, res) {
    try {
      const { id } = req.params;
      const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }
      res.json({ message: 'Пользователь удалён' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  }

  // Обновить только роль пользователя (используется в админке)
  async updateRole(req, res) {
    try {
      const { userId } = req.params;
      const { role } = req.body;

      const result = await db.query(
        'UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2 RETURNING id, role',
        [role, userId]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }
      res.json({ message: 'Роль обновлена', user: result.rows[0] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  }

  // Обновить кредитный лимит (только для компаний)
  async updateCreditLimit(req, res) {
    try {
      const { userId } = req.params;
      const { credit_limit } = req.body;

      // Проверяем, существует ли пользователь и имеет ли он роль b2b
      const user = await db.query('SELECT role FROM users WHERE id = $1', [userId]);
      if (user.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      if (user.rows[0].role !== 'b2b') {
        return res.status(400).json({ message: 'Кредитный лимит можно установить только для компаний (B2B)' });
      }

      const result = await db.query(
        'UPDATE users SET credit_limit = $1, updated_at = NOW() WHERE id = $2 RETURNING id, credit_limit',
        [credit_limit, userId]
      );
      res.json({ message: 'Кредитный лимит обновлён', user: result.rows[0] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  }
}

module.exports = new UserController();