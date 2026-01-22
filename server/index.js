const express = require('express');
const bodyParser = require('body-parser');
const pool = require('./db');

const app = express();
app.use(bodyParser.json());

app.post('/members', async (req, res) => {
    try {
        const { name, phone } = req.body;
        const result = await pool.query(
            'INSERT INTO members (name, phone) VALUES ($1, $2) RETURNING *',
            [name, phone]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/members', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM members ORDER BY id');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/members/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM members WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Member not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/coffees', async (req, res) => {
    try {
        const { name, price } = req.body;
        const result = await pool.query(
            'INSERT INTO products (name, price) VALUES ($1, $2) RETURNING *',
            [name, price]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/coffees', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM products ORDER BY id');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/buy', async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const { member_id, product_id, quantity, points_to_redeem = 0 } = req.body;

        const memberResult = await client.query('SELECT * FROM members WHERE id = $1 FOR UPDATE', [member_id]);
        if (memberResult.rows.length === 0) {
            throw new Error('Member not found');
        }
        const member = memberResult.rows[0];

        const productResult = await client.query('SELECT * FROM products WHERE id = $1', [product_id]);
        if (productResult.rows.length === 0) {
            throw new Error('Product not found');
        }
        const product = productResult.rows[0];

        if (points_to_redeem > member.bonus_points) {
            throw new Error('Insufficient bonus points');
        }

        const original_price = parseFloat(product.price) * quantity;
        const discount_amount = Math.min(points_to_redeem, original_price);
        const final_price = Math.max(0, original_price - discount_amount);
        const points_earned = Math.floor(final_price / 50);

        const transactionResult = await client.query(
            `INSERT INTO transactions 
       (member_id, product_id, quantity, original_price, points_redeemed, discount_amount, final_price, points_earned) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [member_id, product_id, quantity, original_price, points_to_redeem, discount_amount, final_price, points_earned]
        );

        const new_bonus_points = member.bonus_points - points_to_redeem + points_earned;
        await client.query('UPDATE members SET bonus_points = $1 WHERE id = $2', [new_bonus_points, member_id]);

        await client.query('COMMIT');
        res.status(201).json(transactionResult.rows[0]);
    } catch (error) {
        await client.query('ROLLBACK');
        res.status(400).json({ error: error.message });
    } finally {
        client.release();
    }
});

app.get('/transactions', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM transactions ORDER BY id');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/transactions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM transactions WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = 8000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
