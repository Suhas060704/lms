const db = require('./db');
require('dotenv').config();

async function addRelatedVideos() {
  try {
    const relatedContent = [
      {
        slug: 'nextjs-masterclass',
        videos: [
          { title: 'Mastering Server Actions', url: 'https://www.youtube.com/watch?v=R9KmeE8L5U4', duration: 840 },
          { title: 'Authentication with NextAuth', url: 'https://www.youtube.com/watch?v=MNm1XhDjX1s', duration: 1200 }
        ]
      },
      {
        slug: 'react-design-patterns',
        videos: [
          { title: 'React Performance Tips', url: 'https://www.youtube.com/watch?v=Qwb-Za6GBe4', duration: 600 },
          { title: 'Modern State Management', url: 'https://www.youtube.com/watch?v=-He_T76OIs8', duration: 900 }
        ]
      },
      {
        slug: 'advanced-typescript',
        videos: [
          { title: 'TypeScript 5.0 Overview', url: 'https://www.youtube.com/watch?v=nVi59iL60m0', duration: 550 },
          { title: 'Type-Safe APIs with Zod', url: 'https://www.youtube.com/watch?v=L6BEPVfeYv0', duration: 780 }
        ]
      },
      {
        slug: 'node-backend-mastery',
        videos: [
          { title: 'Security Best Practices', url: 'https://www.youtube.com/watch?v=1738-B9jGSk', duration: 1050 },
          { title: 'Dockerizing Node.js Apps', url: 'https://www.youtube.com/watch?v=9zU9hJBSidg', duration: 1300 }
        ]
      }
    ];

    for (const item of relatedContent) {
      // Find subject
      const [subjects] = await db.execute('SELECT id FROM subjects WHERE slug = ?', [item.slug]);
      if (subjects.length === 0) continue;
      
      const subjectId = subjects[0].id;

      // Find highest order_index for sections
      const [sections] = await db.execute('SELECT MAX(order_index) as max_order FROM sections WHERE subject_id = ?', [subjectId]);
      const nextOrder = (sections[0].max_order || 0) + 1;

      // Add "Related Resources" section
      const [sec] = await db.execute('INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)', [subjectId, 'Related Resources', nextOrder]);
      const secId = sec.insertId;

      for (let i = 0; i < item.videos.length; i++) {
        const v = item.videos[i];
        await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
          secId, v.title, `Supplemental video for ${v.title}`, v.url, i + 1, v.duration
        ]);
      }
      console.log(`Added related videos to: ${item.slug}`);
    }

    console.log('All related videos added successfully.');
  } catch (err) {
    console.error('Error adding related videos:', err);
  }
}

addRelatedVideos();
