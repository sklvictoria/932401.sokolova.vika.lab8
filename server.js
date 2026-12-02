const express = require('express');
const cors = require('cors');
const productsService = require('./productsService');
const db = require('./database');

const app = express();
const PORT = 4444;

app.use(cors());
app.use(express.json()); 
app.use(express.static('public')); 

// Получить все категории (для сайдбара)
app.get('/api/categories', async (req, res) => {
    try {
        db.all('SELECT * FROM categories', [], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows);
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/products (с фильтрацией, поиском и пагинацией)
app.get('/api/products', async (req, res) => {
    try {
        const filters = {
            categoryId: req.query.categoryId,
            minPrice: req.query.minPrice,
            maxPrice: req.query.maxPrice,
            search: req.query.search,
            limit: req.query.limit,
            offset: req.query.offset
        };
        const result = await productsService.getAll(filters);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/products
app.post('/api/products', async (req, res) => {
    try {
        const { name, description, price, stock, category_id } = req.body;
        if (!name || price === undefined || stock === undefined) {
            return res.status(400).json({ error: 'Name, price, and stock are required' });
        }
        if (isNaN(price) || isNaN(stock) || price < 0 || stock < 0) {
            return res.status(400).json({ error: 'Price and Stock must be valid non-negative numbers' });
        }

        const newProduct = await productsService.create({ name, description, price, stock, category_id });
        res.status(201).json(newProduct);
    } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ error: 'Product with this name already exists' });
        }
        res.status(500).json({ error: error.message });
    }
});

// PATCH /api/products/:id
app.patch('/api/products/:id', async (req, res) => {
    try {
        const { stock } = req.body;
        if (stock === undefined || isNaN(stock) || stock < 0) {
            return res.status(400).json({ error: 'Valid non-negative stock value is required' });
        }
        const result = await productsService.updateStock(req.params.id, stock);
        res.json(result);
    } catch (error) {
        res.status(error.statusCode || 500).json({ error: error.message });
    }
});

// DELETE /api/products/:id
app.delete('/api/products/:id', async (req, res) => {
    try {
        const result = await productsService.delete(req.params.id);
        res.json(result);
    } catch (error) {
        res.status(error.statusCode || 500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`RoomStore server running on http://localhost:${PORT}`);
});