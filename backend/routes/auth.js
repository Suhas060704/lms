const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const router = express.Router();
require('dotenv').config();

const ACCESS_MAX_AGE = 15 * 60; // 15 minutes
const REFRESH_MAX_AGE = 30 * 24 * 60 * 60; // 30 days

const generateTokens = (userId, email) => {
  const accessToken = jwt.sign({ id: userId, email }, process.env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_MAX_AGE });
  const refreshToken = jwt.sign({ id: userId, email }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_MAX_AGE });
  return { accessToken, refreshToken };
};

router.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Missing fields' });
  
  try {
    const password_hash = await bcrypt.hash(password, 10);
    const [result] = await db.execute('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)', [email, password_hash, name]);
    res.status(201).json({ message: 'User registered', userId: result.insertId });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) return res.status(409).json({ message: 'Email exists' });
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
    
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    
    const { accessToken, refreshToken } = generateTokens(user.id, user.email);
    
    const expiresAt = new Date(Date.now() + REFRESH_MAX_AGE * 1000);
    const tokenHash = await bcrypt.hash(refreshToken, 10);
    
    await db.execute('INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)', [user.id, tokenHash, expiresAt]);
    
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: REFRESH_MAX_AGE * 1000
    });
    
    res.json({ accessToken, user: { id: user.id, email: user.email, name: user.name } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.post('/refresh', async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });
  
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    const [rows] = await db.execute('SELECT * FROM refresh_tokens WHERE user_id = ? AND revoked_at IS NULL AND expires_at > CURRENT_TIMESTAMP', [decoded.id]);
    
    let validTokenFound = false;
    for (let row of rows) {
      const match = await bcrypt.compare(refreshToken, row.token_hash);
      if (match) {
        validTokenFound = true;
        break;
      }
    }
    
    if (!validTokenFound) return res.status(403).json({ message: 'Invalid or revoked refresh token' });
    
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(decoded.id, decoded.email);
    
    const newExpiresAt = new Date(Date.now() + REFRESH_MAX_AGE * 1000);
    const newTokenHash = await bcrypt.hash(newRefreshToken, 10);
    await db.execute('INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)', [decoded.id, newTokenHash, newExpiresAt]);
    
    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: REFRESH_MAX_AGE * 1000
    });
    
    res.json({ accessToken });
  } catch (err) {
    res.status(403).json({ message: 'Invalid token' });
  }
});

router.post('/logout', async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) return res.status(204).send();
  
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, { ignoreExpiration: true });
    
    const [rows] = await db.execute('SELECT * FROM refresh_tokens WHERE user_id = ? AND revoked_at IS NULL', [decoded.id]);
    
    for (let row of rows) {
      const match = await bcrypt.compare(refreshToken, row.token_hash);
      if (match) {
        await db.execute('UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP WHERE user_id = ? AND token_hash = ?', [decoded.id, row.token_hash]);
        break;
      }
    }
  } catch (err) {
    console.error('Logout error updating DB:', err);
  }
  
  res.clearCookie('refreshToken', { httpOnly: true, sameSite: 'strict' });
  res.status(200).json({ message: 'Logged out' });
});

module.exports = router;
