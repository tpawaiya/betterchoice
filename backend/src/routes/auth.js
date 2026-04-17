const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Client } = require('pg');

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

// Register
router.post('/register', async (req, res) => {
  const { name, email, password, weekly_budget } = req.body;
  const client = await getClient();
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await client.query(
      'INSERT INTO users (name, email, password, weekly_budget) VALUES ($1, $2, $3, $4) RETURNING id, name, email, weekly_budget',
      [name, email, hashedPassword, weekly_budget || 50]
    );
    const user = result.rows[0];
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.status(201).json({ token, user });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(400).json({ message: err.message });
  } finally {
    await client.end();
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const client = await getClient();
  try {
    const result = await client.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    const user = result.rows[0];
    if (!user) return res.status(404).json({ message: 'User not found' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid password' });

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        weekly_budget: user.weekly_budget
      }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: err.message });
  } finally {
    await client.end();
  }
});

module.exports = router;