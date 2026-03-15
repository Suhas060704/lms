const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT id, title, slug, description FROM subjects WHERE is_published = TRUE');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.get('/:id/tree', authenticateToken, async (req, res) => {
  const subjectId = req.params.id;
  const userId = req.user.id;
  
  try {
    const [subjectRows] = await db.execute('SELECT * FROM subjects WHERE id = ?', [subjectId]);
    if (subjectRows.length === 0) return res.status(404).json({ message: 'Subject not found' });
    
    // Enroll if not enrolled? The prompt says "Deliver a working LMS where students can enroll"
    await db.execute('INSERT OR IGNORE INTO enrollments (user_id, subject_id) VALUES (?, ?)', [userId, subjectId]);
    
    // Fetch sections and their videos
    const [sections] = await db.execute('SELECT * FROM sections WHERE subject_id = ? ORDER BY order_index ASC', [subjectId]);
    const sectionIds = sections.map(s => s.id);
    
    let allVideos = [];
    let progressMap = {};
    
    if (sectionIds.length > 0) {
      const placeholders = sectionIds.map(() => '?').join(',');
      const [videos] = await db.execute(`SELECT * FROM videos WHERE section_id IN (${placeholders}) ORDER BY section_id, order_index ASC`, sectionIds);
      allVideos = videos;
      
      const videoIds = allVideos.map(v => v.id);
      if (videoIds.length > 0) {
        const pPlaceholders = videoIds.map(() => '?').join(',');
        const queryParams = [userId, ...videoIds];
        const [progress] = await db.execute(`SELECT video_id, last_position_seconds, is_completed FROM video_progress WHERE user_id = ? AND video_id IN (${pPlaceholders})`, queryParams);
        
        progress.forEach(p => {
          progressMap[p.video_id] = p;
        });
      }
    }
    
    let previousCompleted = true; // First video is always unlocked
    
    const tree = sections.map(section => {
      const secVideos = allVideos
        .filter(v => v.section_id === section.id)
        .sort((a, b) => a.order_index - b.order_index)
        .map(v => {
          const p = progressMap[v.id] || { is_completed: false, last_position_seconds: 0 };
          const unlocked = previousCompleted;
          previousCompleted = p.is_completed;
          return {
            ...v,
            is_completed: p.is_completed,
            last_position_seconds: p.last_position_seconds,
            unlocked
          };
        });
        
      return {
        ...section,
        videos: secVideos
      };
    });
    
    const subject = subjectRows[0];
    res.json({ subject, tree });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
