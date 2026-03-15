const db = require('./db');
require('dotenv').config();

async function seedDB() {
  try {
    // Check if subject exists
    const [rows] = await db.execute('SELECT * FROM subjects WHERE slug = ?', ['nextjs-masterclass']);
    if (rows.length > 0) {
      console.log('Database already seeded!');
      return;
    }

    const [subject] = await db.execute('INSERT INTO subjects (title, slug, description, is_published) VALUES (?, ?, ?, ?)', [
      'Next.js 14 Masterclass',
      'nextjs-masterclass',
      'Learn Next.js 14 App Router, Server Actions, React Server Components and more in this comprehensive course.',
      1
    ]);
    const subjectId = subject.insertId;

    const [sec1] = await db.execute('INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)', [subjectId, 'Getting Started', 1]);
    const sec1Id = sec1.insertId;

    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      sec1Id, 'Introduction to Next.js', 'What is Next.js and why should you use it?', 'https://www.youtube.com/watch?v=wm5gMKuwSYk', 1, 600
    ]);
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      sec1Id, 'App Router vs Pages Router', 'Understanding the transition from Pages to App Router.', 'https://www.youtube.com/watch?v=gT8B2hIfg0w', 2, 750
    ]);

    const [sec2] = await db.execute('INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)', [subjectId, 'Routing & Layouts', 2]);
    const sec2Id = sec2.insertId;
    
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      sec2Id, 'Nested Layouts', 'How to share UI between multiple routes.', 'https://www.youtube.com/watch?v=Yf1weDABzXQ', 1, 900
    ]);
    await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
      sec2Id, 'Dynamic Routes', 'Creating dynamic segments in Next.js.', 'https://www.youtube.com/watch?v=JjFhA1UerM8', 2, 1200
    ]);

    console.log('Mock course seeded successfully!');
  } catch (err) {
    console.error('Seed error:', err);
  }
}

seedDB();
