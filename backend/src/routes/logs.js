const express = require('express');
const router = express.Router();
const { Client } = require('pg');
const auth = require('../middleware/auth');

async function getClient() {
  const client = new Client({
    host: 'aws-1-us-west-2.pooler.supabase.com',
    port: 6543,
    database: 'postgres',
    user: 'postgres.yeelljbqvotctzjochia',
    password: 'HbjsqwyddS25Bu8g',
    ssl: { rejectUnauthorized: false }
  });
  await client.connect();
  return client;
}

router.post('/', auth, async (req, res) => {
  const { cooked, amount_spent, meal_name } = req.body;
  const client = await getClient();
  try {
    const result = await client.query(
      'INSERT INTO logs (user_id, cooked, amount_spent, meal_name) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.id, cooked, amount_spent || 0, meal_name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  } finally {
    await client.end();
  }
});

router.get('/', auth, async (req, res) => {
  const client = await getClient();
  try {
    const result = await client.query(
      'SELECT * FROM logs WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  } finally {
    await client.end();
  }
});

router.get('/summary', auth, async (req, res) => {
  const client = await getClient();
  try {
    const result = await client.query(
      `SELECT 
        COUNT(*) as total_days,
        SUM(CASE WHEN cooked THEN 1 ELSE 0 END) as cooked_days,
        SUM(CASE WHEN NOT cooked THEN 1 ELSE 0 END) as ordered_days,
        COALESCE(SUM(amount_spent), 0) as total_spent,
        COALESCE(AVG(amount_spent), 0) as avg_spent
      FROM logs 
      WHERE user_id = $1 
      AND created_at >= NOW() - INTERVAL '7 days'`,
      [req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  } finally {
    await client.end();
  }
});

module.exports = router;