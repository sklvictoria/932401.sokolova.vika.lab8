const db = require('./database');

const dbAll = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows));
});

const dbRun = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
        err ? reject(err) : resolve({ lastID: this.lastID, changes: this.changes });
    });
});

const productsService = {
    getAll: async (filters = {}) => {
        let query = `SELECT p.id, p.name, p.description, p.price, p.stock, p.category_id, c.name as category_name 
                     FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1`;
        const params = [];
        
        if (filters.categoryId) {
            query += ' AND p.category_id = ?';
            params.push(filters.categoryId);
        }
        if (filters.minPrice !== undefined) {
            query += ' AND p.price >= ?';
            params.push(filters.minPrice);
        }
        if (filters.maxPrice !== undefined) {
            query += ' AND p.price <= ?';
            params.push(filters.maxPrice);
        }
        if (filters.search) {
            query += ' AND p.name LIKE ?';
            params.push(`%${filters.search}%`);
        }

        // Пагинация
        const limit = parseInt(filters.limit) || 10;
        const offset = parseInt(filters.offset) || 0;
        query += ' ORDER BY p.id DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const items = await dbAll(query, params);
        
        // Получаем общее количество для пагинации
        let countQuery = `SELECT COUNT(*) as total FROM products WHERE 1=1`;
        const countParams = [];
        if (filters.categoryId) { countQuery += ' AND category_id = ?'; countParams.push(filters.categoryId); }
        if (filters.minPrice !== undefined) { countQuery += ' AND price >= ?'; countParams.push(filters.minPrice); }
        if (filters.maxPrice !== undefined) { countQuery += ' AND price <= ?'; countParams.push(filters.maxPrice); }
        if (filters.search) { countQuery += ' AND name LIKE ?'; countParams.push(`%${filters.search}%`); }
        
        const countResult = await dbAll(countQuery, countParams);
        
        return { items, total: countResult[0].total };
    },

    create: async (data) => {
        const { name, description, price, stock, category_id } = data;
        const sql = 'INSERT INTO products (name, description, price, stock, category_id) VALUES (?, ?, ?, ?, ?)';
        const result = await dbRun(sql, [name, description, price, stock, category_id]);
        return { id: result.lastID, name, description, price, stock, category_id };
    },

    updateStock: async (id, stock) => {
        const sql = 'UPDATE products SET stock = ? WHERE id = ?';
        const result = await dbRun(sql, [stock, id]);
        if (result.changes === 0) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }
        return { message: 'Stock updated successfully' };
    },

    delete: async (id) => {
        const sql = 'DELETE FROM products WHERE id = ?';
        const result = await dbRun(sql, [id]);
        if (result.changes === 0) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }
        return { message: 'Product deleted successfully' };
    }
};

module.exports = productsService;