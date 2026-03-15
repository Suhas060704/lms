'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import AuthGuard from '@/components/AuthGuard';

interface Subject {
  id: number;
  title: string;
  slug: string;
  description: string;
}

export default function DashboardPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [summary, setSummary] = useState({ total_videos: 0, completed_videos: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subRes, sumRes] = await Promise.all([
          api.get('/subjects'),
          api.get('/progress/summary')
        ]);
        setSubjects(subRes.data);
        setSummary(sumRes.data.summary);
      } catch (err) {
        console.error('Failed to fetch data');
      }
    };
    fetchData();
  }, []);

  return (
    <AuthGuard>
      <div className="max-w-7xl mx-auto p-8">
        <header className="mb-12">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 uppercase tracking-tighter italic">Student Dashboard</h1>
            <div className="flex gap-4">
               <div className="bg-slate-100 px-6 py-2 rounded-2xl border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Overall Rank</p>
                  <p className="text-slate-900 font-black">BEGINNER</p>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-600 p-8 rounded-[2rem] text-white shadow-2xl shadow-blue-500/20 relative overflow-hidden group">
               <div className="relative z-10">
                  <p className="text-blue-100 text-xs font-bold uppercase tracking-widest mb-2 opacity-80">Learning Journey</p>
                  <h3 className="text-5xl font-black tracking-tighter mb-4">{summary.total_videos ? Math.round((summary.completed_videos / summary.total_videos) * 100) : 0}%</h3>
                  <div className="w-full bg-blue-400/30 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-white h-full transition-all duration-1000" 
                      style={{ width: `${summary.total_videos ? (summary.completed_videos / summary.total_videos) * 100 : 0}%` }}
                    />
                  </div>
               </div>
               <div className="absolute -right-4 -bottom-4 text-9xl font-black text-white/10 group-hover:scale-110 transition-transform duration-700">🏆</div>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-center">
               <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Modules Finished</p>
               <h3 className="text-4xl font-black text-slate-900 italic">{summary.completed_videos}</h3>
               <p className="text-slate-400 text-sm mt-2">Target: {summary.total_videos} lessons</p>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-center border-l-4 border-l-blue-600">
               <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Active Streak</p>
               <h3 className="text-4xl font-black text-slate-900 italic">2 DAYS</h3>
               <p className="text-green-500 text-sm mt-2 font-bold uppercase tracking-tight">Keep going! 🚀</p>
            </div>
          </div>
        </header>

        <section>
          <h2 className="text-xl font-semibold mb-6 flex items-center space-x-2">
            <span>Available Courses</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects.map(subject => {
              // Simple way to get a thumbnail for the course (mock or first video)
              // For demo, we'll use a placeholder or derived thumbnail
              const thumbnails: any = {
                1: 'https://img.youtube.com/vi/wm5gMKuwSYk/maxresdefault.jpg',
                2: 'https://img.youtube.com/vi/DLX62G4nw40/maxresdefault.jpg',
                3: 'https://img.youtube.com/vi/F2JCjVSZ9G0/maxresdefault.jpg',
                4: 'https://img.youtube.com/vi/8aGhZQkoFbQ/maxresdefault.jpg',
                5: 'https://img.youtube.com/vi/3elGSZSW864/maxresdefault.jpg',
                6: 'https://img.youtube.com/vi/r7Dtus7N4pI/maxresdefault.jpg',
                7: 'https://img.youtube.com/vi/mFFXuXjVgkU/maxresdefault.jpg'
              };

              return (
                <div key={subject.id} className="bg-white rounded-[2rem] shadow-sm hover:shadow-2xl transition-all border border-slate-100 group overflow-hidden flex flex-col">
                  <div className="h-56 w-full overflow-hidden relative">
                     <img 
                       src={thumbnails[subject.id] || 'https://via.placeholder.com/400x225'} 
                       alt={subject.title} 
                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                     />
                     <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="text-lg font-bold mb-2 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{subject.title}</h3>
                    <p className="text-slate-500 mb-6 text-sm line-clamp-2 flex-1">{subject.description}</p>
                    <Link href={`/course/${subject.id}`} className="inline-block bg-slate-900 text-white text-center py-3 rounded-xl text-sm font-bold hover:bg-blue-600 shadow-lg shadow-slate-900/10 transition-all uppercase tracking-widest">
                      Enter Course
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AuthGuard>
  );
}
