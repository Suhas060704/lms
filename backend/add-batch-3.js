const db = require('./db');
require('dotenv').config();

async function addBatch3() {
  try {
    const newCourses = [
      {
        title: 'Modern CSS & Tailwind Mastery',
        slug: 'tailwind-mastery',
        description: 'Master utility-first CSS, modern layouts with Grid/Flexbox, and building premium UIs with Tailwind CSS.',
        sections: [
          {
            title: 'Layout Foundations',
            videos: [
              { title: 'Flexbox vs Grid', url: 'https://www.youtube.com/watch?v=3elGSZSW864', duration: 720 },
              { title: 'The Tailwind Mindset', url: 'https://www.youtube.com/watch?v=mr15Xzb1Ook', duration: 600 }
            ]
          },
          {
            title: 'Advanced Styling',
            videos: [
              { title: 'Animation & Transitions', url: 'https://www.youtube.com/watch?v=q6O7hIIn00k', duration: 850 }
            ]
          },
          {
            title: 'Related Resources',
            videos: [
              { title: 'Building a SaaS UI', url: 'https://www.youtube.com/watch?v=M97Q0mCHsO0', duration: 1200 }
            ]
          }
        ]
      },
      {
        title: 'Python for Developers',
        slug: 'python-dev',
        description: 'Clean code Python practices, data structures, and building scalable automation scripts.',
        sections: [
          {
            title: 'Python Core',
            videos: [
              { title: 'Decorators Explained', url: 'https://www.youtube.com/watch?v=r7Dtus7N4pI', duration: 900 },
              { title: 'Context Managers', url: 'https://www.youtube.com/watch?v=-aKF9vY-N5I', duration: 780 }
            ]
          },
          {
            title: 'Related Resources',
            videos: [
              { title: 'FastAPI Introduction', url: 'https://www.youtube.com/watch?v=tLKKmouUams', duration: 1100 }
            ]
          }
        ]
      },
      {
        title: 'DevOps & Deployment',
        slug: 'devops-basics',
        description: 'Ship code like a pro. Learn Docker, Github Actions, and Cloud hosting strategies.',
        sections: [
          {
            title: 'Containerization',
            videos: [
              { title: 'Docker in 100 Seconds', url: 'https://www.youtube.com/watch?v=Gjnup-PuquQ', duration: 100 },
              { title: 'Dockerizing Full Stack Apps', url: 'https://www.youtube.com/watch?v=3xDI9V28J0A', duration: 1400 }
            ]
          },
          {
            title: 'Related Resources',
            videos: [
              { title: 'GitHub Actions Guide', url: 'https://www.youtube.com/watch?v=mFFXuXjVgkU', duration: 900 }
            ]
          }
        ]
      }
    ];

    for (const course of newCourses) {
      const [existing] = await db.execute('SELECT id FROM subjects WHERE slug = ?', [course.slug]);
      if (existing.length > 0) continue;

      const [sub] = await db.execute('INSERT INTO subjects (title, slug, description, is_published) VALUES (?, ?, ?, ?)', [
        course.title, course.slug, course.description, 1
      ]);
      const subId = sub.insertId;

      for (let i = 0; i < course.sections.length; i++) {
        const sec = course.sections[i];
        const [section] = await db.execute('INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)', [subId, sec.title, i + 1]);
        const secId = section.insertId;

        for (let j = 0; j < sec.videos.length; j++) {
          const v = sec.videos[j];
          await db.execute('INSERT INTO videos (section_id, title, description, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)', [
            secId, v.title, `Learn: ${v.title}`, v.url, j + 1, v.duration
          ]);
        }
      }
      console.log(`Added course: ${course.title}`);
    }
  } catch (err) {
    console.error(err);
  }
}

addBatch3();
