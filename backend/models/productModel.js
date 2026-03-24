const db = require('../config/db');

const getProducts = async (filters) => {
  const { category, minPrice, maxPrice, search, inStock, page = 1, limit = 20 } = filters;
  const offset = (page - 1) * limit;

  let query = `
    SELECT p.*, c.name as category_name 
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE 1=1
  `;
  const values = [];
  let paramIndex = 1;

  if (category) {
    query += ` AND p.category_id = $${paramIndex}`;
    values.push(category);
    paramIndex++;
  }
  if (minPrice) {
    query += ` AND p.price >= $${paramIndex}`;
    values.push(minPrice);
    paramIndex++;
  }
  if (maxPrice) {
    query += ` AND p.price <= $${paramIndex}`;
    values.push(maxPrice);
    paramIndex++;
  }
  if (search) {
    query += ` AND (p.name ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
    values.push(`%${search}%`);
    paramIndex++;
  }
  if (inStock === 'true') {
    query += ` AND p.stock > 0`;
  }

  const countQuery = `SELECT COUNT(*) FROM products p WHERE 1=1 ${query.split('WHERE 1=1')[1]}`;
  const countResult = await db.query(countQuery, values);
  const total = parseInt(countResult.rows[0].count);

  query += ` ORDER BY p.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  values.push(limit, offset);
  const result = await db.query(query, values);

  return {
    products: result.rows,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
};

const getProductById = async (id) => {
  const query = `
    SELECT p.*, c.name as category_name 
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = $1
  `;
  const result = await db.query(query, [id]);
  return result.rows[0];
};

const createProduct = async (productData) => {
  const { name, description, price, old_price, category_id, stock, sku, images } = productData;
  // Преобразуем пустую строку или "null" в null
  const oldPriceValue = (old_price === '' || old_price === 'null') ? null : old_price;
  const query = `
    INSERT INTO products (name, description, price, old_price, category_id, stock, sku, images)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *
  `;
  const values = [name, description, price, oldPriceValue, category_id, stock, sku, images];
  const result = await db.query(query, values);
  return result.rows[0];
};

const updateProduct = async (id, productData) => {
  const { name, description, price, old_price, category_id, stock, sku, images } = productData;
  const oldPriceValue = (old_price === '' || old_price === 'null') ? null : old_price;
  const query = `
    UPDATE products
    SET name = $1, description = $2, price = $3, old_price = $4, category_id = $5, stock = $6, sku = $7, images = $8, updated_at = NOW()
    WHERE id = $9
    RETURNING *
  `;
  const values = [name, description, price, oldPriceValue, category_id, stock, sku, images, id];
  const result = await db.query(query, values);
  return result.rows[0];
};

const deleteProduct = async (id) => {
  const query = 'DELETE FROM products WHERE id = $1 RETURNING id';
  const result = await db.query(query, [id]);
  return result.rows[0];
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};