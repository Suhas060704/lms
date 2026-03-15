import { useVideoStore } from '@/store/videoStore';
import { PlayCircle, CheckCircle, Lock, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function Sidebar() {
  const { subject, sections, currentVideo, setCurrentVideo } = useVideoStore();

  if (!subject) return null;

  return (
    <aside className="w-80 bg-slate-900 text-white flex flex-col h-full border-r border-slate-800 shrink-0">
      <div className="p-6 border-b border-slate-800">
        <Link href="/dashboard" className="flex items-center text-slate-400 hover:text-white transition-colors mb-4 text-sm font-medium">
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Dashboard
        </Link>
        <h2 className="text-xl font-bold text-white line-clamp-2">{subject.title}</h2>
      </div>

      <div className="flex-1 overflow-y-auto w-full custom-scrollbar">
        {sections.map((section, idx) => (
          <div key={section.id} className="border-b border-slate-800/50">
            <div className="px-6 py-4 bg-slate-800/20">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                Section {idx + 1}
              </h3>
              <p className="text-sm font-medium text-slate-200">{section.title}</p>
            </div>
            
            <div className="flex flex-col">
              {section.videos.map(video => {
                const isCurrent = currentVideo?.id === video.id;
                let Icon = PlayCircle;
                let iconColor = 'text-slate-500';

                if (video.is_completed) {
                  Icon = CheckCircle;
                  iconColor = 'text-emerald-400';
                } else if (!video.unlocked) {
                  Icon = Lock;
                  iconColor = 'text-slate-600';
                } else if (isCurrent) {
                  Icon = PlayCircle;
                  iconColor = 'text-blue-400';
                }

                return (
                  <button
                    key={video.id}
                    disabled={!video.unlocked}
                    onClick={() => setCurrentVideo(video)}
                    className={`w-full text-left px-6 py-4 flex items-start space-x-3 transition-colors ${
                      isCurrent 
                        ? 'bg-blue-600/10 border-l-2 border-blue-500' 
                        : video.unlocked 
                          ? 'hover:bg-slate-800 border-l-2 border-transparent' 
                          : 'opacity-50 cursor-not-allowed border-l-2 border-transparent'
                    }`}
                  >
                    <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${isCurrent ? 'text-blue-400' : 'text-slate-300'}`}>
                        {video.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {Math.floor(video.duration_seconds / 60)}:{(video.duration_seconds % 60).toString().padStart(2, '0')}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
