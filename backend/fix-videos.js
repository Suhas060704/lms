const db = require('./db');
require('dotenv').config();

async function fixVideos() {
  try {
    // 1. Rename Advanced TypeScript to match user's term
    await db.execute('UPDATE subjects SET title = ? WHERE slug = ?', ['Advance Scripting Language', 'advanced-typescript']);

    // 2. Clear existing videos for courses 2 and 3 to re-populate with valid ones
    await db.execute('DELETE FROM videos WHERE section_id IN (SELECT id FROM sections WHERE subject_id IN (2, 3))');
    await db.execute('DELETE FROM sections WHERE subject_id IN (2, 3)');

    // 3. Re-seed React Design Patterns
    const [reactSub] = await db.execute('SELECT id FROM subjects WHERE slug = ?', ['react-design-patterns']);
    const reactId = reactSub[0].id;

    const [rSec1] = await db.execute('INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)', [reactId, 'Core Patterns', 1]);
    const rSec1Id = rSec1.insertId;
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      rSec1Id, 'Compound Component Pattern', 'Learn how to build expressive components.', 'https://www.youtube.com/watch?v=hEGg027K8Gs', 1, 900
    ]);
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      rSec1Id, 'Control Props Pattern', 'Building flexible state control.', 'https://www.youtube.com/watch?v=VnoV7n9V6V0', 2, 720
    ]);

    const [rSec2] = await db.execute('INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)', [reactId, 'Modern Hooks', 2]);
    const rSec2Id = rSec2.insertId;
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      rSec2Id, 'Custom Hooks Masterclass', 'Stop repeating logic.', 'https://www.youtube.com/watch?v=J-g9ZJQQ8QA', 1, 1100
    ]);

    // 4. Re-seed Advance Scripting Language
    const [tsSub] = await db.execute('SELECT id FROM subjects WHERE slug = ?', ['advanced-typescript']);
    const tsId = tsSub[0].id;

    const [tSec1] = await db.execute('INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)', [tsId, 'Advanced Concepts', 1]);
    const tSec1Id = tSec1.insertId;
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      tSec1Id, 'TypeScript Generics Pro', 'The power of <T>.', 'https://www.youtube.com/watch?v=nVi59iL60m0', 1, 850
    ]);
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      tSec1Id, 'Mapped & Conditional Types', 'Logic inside your types.', 'https://www.youtube.com/watch?v=Z5iWr6Sqz_8', 2, 950
    ]);

    console.log('Courses updated with valid YouTube videos and titles renamed.');
  } catch (err) {
    console.error('Error fixing courses:', err);
  }
}

fixVideos();
