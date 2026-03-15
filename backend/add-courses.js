const db = require('./db');
require('dotenv').config();

async function addMoreCourses() {
  try {
    const courses = [
      {
        title: 'React Design Patterns',
        slug: 'react-design-patterns',
        description: 'Master advanced React patterns like HOCs, Render Props, Compound Components, and Hooks to build scalable UIs.',
        sections: [
          {
            title: 'Foundations',
            order: 1,
            videos: [
              { title: 'Introduction to Patterns', url: 'https://www.youtube.com/watch?v=VnoV7n9V6V0', duration: 480 },
              { title: 'The Component Lifecycle Revisited', url: 'https://www.youtube.com/watch?v=O6P86uwfdRE', duration: 720 }
            ]
          },
          {
            title: 'Advanced Patterns',
            order: 2,
            videos: [
              { title: 'Compound Components', url: 'https://www.youtube.com/watch?v=hEGg027K8Gs', duration: 900 }
            ]
          }
        ]
      },
      {
        title: 'Advanced TypeScript',
        slug: 'advanced-typescript',
        description: 'Go beyond the basics with generics, mapped types, conditional types, and utility types for robust type-safe code.',
        sections: [
          {
            title: 'Type Mastery',
            order: 1,
            videos: [
              { title: 'Generic Constraints', url: 'https://www.youtube.com/watch?v=nVi59iL60m0', duration: 600 }
            ]
          }
        ]
      },
      {
        title: 'Node.js Backend Mastery',
        slug: 'node-backend-mastery',
        description: 'Deep dive into Node.js internals, Express middleware, authentication strategies, and database optimization.',
        sections: [
          {
            title: 'Core Node.js',
            order: 1,
            videos: [
              { title: 'The Event Loop Explained', url: 'https://www.youtube.com/watch?v=8aGhZQkoFbQ', duration: 1100 }
            ]
          }
        ]
      }
    ];

    for (const course of courses) {
      // Check if exists
      const [existing] = await db.execute('SELECT id FROM subjects WHERE slug = ?', [course.slug]);
      if (existing.length > 0) {
        console.log(`Course "${course.title}" already exists, skipping.`);
        continue;
      }

      const [subject] = await db.execute('INSERT INTO subjects (title, slug, description, is_published) VALUES (?, ?, ?, ?)', [
        course.title, course.slug, course.description, 1
      ]);
      const subjectId = subject.insertId;

      for (const section of course.sections) {
        const [sec] = await db.execute('INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)', [subjectId, section.title, section.order]);
        const secId = sec.insertId;

        for (let i = 0; i < section.videos.length; i++) {
          const v = section.videos[i];
          await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
            secId, v.title, `Learn about ${v.title}`, v.url, i + 1, v.duration
          ]);
        }
      }
      console.log(`Added course: ${course.title}`);
    }

    console.log('All additional courses processed.');
  } catch (err) {
    console.error('Error adding courses:', err);
  }
}

addMoreCourses();
