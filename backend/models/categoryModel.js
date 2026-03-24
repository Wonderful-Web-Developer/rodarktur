const db = require('../config/db');

const getAllCategories = async () => {
  const query = 'SELECT * FROM categories ORDER BY name';
  const result = await db.query(query);
  return result.rows;
};

const getCategoryById = async (id) => {
  const query = 'SELECT * FROM categories WHERE id = $1';
  const result = await db.query(query, [id]);
  return result.rows[0];
};

const createCategory = async (name, slug, parent_id, image) => {
  const query = `
    INSERT INTO categories (name, slug, parent_id, image)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `;
  const values = [name, slug, parent_id, image];
  const result = await db.query(query, values);
  return result.rows[0];
};

const updateCategory = async (id, fields) => {
  const { name, slug, parent_id, image } = fields;
  const query = `
    UPDATE categories
    SET name = COALESCE($1, name),
        slug = COALESCE($2, slug),
        parent_id = COALESCE($3, parent_id),
        image = COALESCE($4, image)
    WHERE id = $5
    RETURNING *
  `;
  const values = [name, slug, parent_id, image, id];
  const result = await db.query(query, values);
  return result.rows[0];
};

const deleteCategory = async (id) => {
  const query = 'DELETE FROM categories WHERE id = $1 RETURNING id';
  const result = await db.query(query, [id]);
  return result.rows[0];
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};