const db = require('./db');
require('dotenv').config();

async function fixVideosFinal() {
  try {
    // Clear existing videos/sections for courses 2 and 3 again
    await db.execute('DELETE FROM videos WHERE section_id IN (SELECT id FROM sections WHERE subject_id IN (2, 3))');
    await db.execute('DELETE FROM sections WHERE subject_id IN (2, 3)');

    // Course 2: React Design Patterns
    const [reactSub] = await db.execute('SELECT id FROM subjects WHERE slug = ?', ['react-design-patterns']);
    const reactId = reactSub[0].id;
    const [rSec1] = await db.execute('INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)', [reactId, 'Core Design Patterns', 1]);
    const rSec1Id = rSec1.insertId;
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      rSec1Id, '7 React Design Patterns', 'Master common design patterns in React.', 'https://www.youtube.com/watch?v=DLX62G4nw40', 1, 600
    ]);
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      rSec1Id, 'Advanced Design Patterns', 'Advanced techniques for clean code.', 'https://www.youtube.com/watch?v=309beuG0T7w', 2, 900
    ]);

    // Course 3: Advance Scripting Language
    const [tsSub] = await db.execute('SELECT id FROM subjects WHERE slug = ?', ['advanced-typescript']);
    const tsId = tsSub[0].id;
    const [tSec1] = await db.execute('INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)', [tsId, 'Deep Dive TS', 1]);
    const tSec1Id = tSec1.insertId;
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      tSec1Id, 'Advanced TypeScript Patterns', 'TypeScript for pro developers.', 'https://www.youtube.com/watch?v=F2JCjVSZ9G0', 1, 800
    ]);
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      tSec1Id, 'Top 10 TS Features', 'Secret features you should know.', 'https://www.youtube.com/watch?v=m9Y79id6-3I', 2, 700
    ]);

    console.log('Failsafe videos added for React and Scripting.');
  } catch (err) {
    console.error('Error fixing courses:', err);
  }
}

fixVideosFinal();
