const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/auth');
const router = express.Router();

router.post('/', authenticateToken, async (req, res) => {
  const { video_id, last_position_seconds, is_completed } = req.body;
  const user_id = req.user.id;

  try {
    const [rows] = await db.execute('SELECT * FROM video_progress WHERE user_id = ? AND video_id = ?', [user_id, video_id]);
    
    if (rows.length > 0) {
      await db.execute('UPDATE video_progress SET last_position_seconds = ?, is_completed = MAX(is_completed, ?) WHERE user_id = ? AND video_id = ?', [last_position_seconds, is_completed ? 1 : 0, user_id, video_id]);
    } else {
      await db.execute('INSERT INTO video_progress (user_id, video_id, last_position_seconds, is_completed) VALUES (?, ?, ?, ?)', [user_id, video_id, last_position_seconds, is_completed ? 1 : 0]);
    }
    
    res.json({ message: 'Progress updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/summary', authenticateToken, async (req, res) => {
  const user_id = req.user.id;
  try {
    const [stats] = await db.execute(`
      SELECT 
        COUNT(v.id) as total_videos,
        SUM(IF(vp.is_completed = 1, 1, 0)) as completed_videos
      FROM enrollments e
      JOIN subjects s ON e.subject_id = s.id
      JOIN sections sec ON s.id = sec.subject_id
      JOIN videos v ON sec.id = v.section_id
      LEFT JOIN video_progress vp ON v.id = vp.video_id AND vp.user_id = ?
      WHERE e.user_id = ?
    `, [user_id, user_id]);
    
    const summary = stats[0];
    res.json({ summary });
  } catch(err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
