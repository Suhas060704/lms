import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="bg-slate-50 min-h-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight mb-8">
          Master Your Skills with <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Sequential Learning</span>
        </h1>
        <p className="max-w-2xl mx-auto text-xl text-slate-500 mb-10">
          A modern LMS designed to guide you step-by-step. Learn efficiently without skipping the fundamentals. Video based, structured, and focused.
        </p>
        <div className="flex justify-center flex-wrap gap-4">
          <Link href="/register" className="px-8 py-3 text-lg font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/30 transition-all">
            Start Learning for Free
          </Link>
          <Link href="/dashboard" className="px-8 py-3 text-lg font-medium rounded-xl text-slate-700 bg-white border border-slate-200 hover:border-slate-300 shadow-sm transition-all">
            View Courses
          </Link>
        </div>
      </div>
      
      <div className="max-w-5xl mx-auto px-4 mt-8 pb-20">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-2xl overflow-hidden glassmorphism relative">
          <div className="absolute top-0 right-0 p-32 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-0 p-32 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
             <div>
               <div className="flex items-center justify-center w-12 h-12 bg-blue-100 text-blue-600 rounded-lg mb-4 mx-auto">
                 <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
               </div>
               <h3 className="font-bold text-lg mb-2">Video-first Learning</h3>
               <p className="text-slate-500 text-sm">High-quality YouTube integrated video player that tracks your progress automatically.</p>
             </div>
             <div>
               <div className="flex items-center justify-center w-12 h-12 bg-indigo-100 text-indigo-600 rounded-lg mb-4 mx-auto">
                 <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
               </div>
               <h3 className="font-bold text-lg mb-2">Sequential Unlocking</h3>
               <p className="text-slate-500 text-sm">Strict ordered learning prevents skipping, ensuring you master prerequisites first.</p>
             </div>
             <div>
               <div className="flex items-center justify-center w-12 h-12 bg-emerald-100 text-emerald-600 rounded-lg mb-4 mx-auto">
                 <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
               </div>
               <h3 className="font-bold text-lg mb-2">Progress Tracking</h3>
               <p className="text-slate-500 text-sm">Visual progress bars and resume-where-you-left-off functionality means you never get lost.</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
