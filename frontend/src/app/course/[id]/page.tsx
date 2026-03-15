'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useVideoStore } from '@/store/videoStore';
import AuthGuard from '@/components/AuthGuard';
import Sidebar from '@/components/Sidebar';
import VideoPlayer from '@/components/VideoPlayer';

const getYouTubeId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : '';
};

export default function CoursePage() {
  const { id } = useParams();
  const { setTree, setCurrentVideo, currentVideo, sections } = useVideoStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTree = async () => {
      try {
        setLoading(true);
        setCurrentVideo(null as any); // Clear previous video
        
        const { data } = await api.get(`/subjects/${id}/tree`);
        console.log('API Response:', data);
        
        if (!data.tree || data.tree.length === 0) {
          console.error('Course tree is empty');
          setTree(data.subject, []);
          setLoading(false);
          return;
        }

        setTree(data.subject, data.tree);

        // Selection Logic
        let selectedVideo = null;
        
        // 1. Try to find first unlocked and incomplete video
        for (const section of data.tree) {
          for (const video of section.videos) {
            if (video.unlocked && !video.is_completed) {
              selectedVideo = video;
              break;
            }
          }
          if (selectedVideo) break;
        }

        // 2. If all completed, pick the first video of the first section
        if (!selectedVideo && data.tree[0].videos.length > 0) {
          selectedVideo = data.tree[0].videos[0];
        }

        console.log('Selected Video:', selectedVideo);
        if (selectedVideo) {
          setCurrentVideo(selectedVideo);
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Fetch Tree Error:', err);
        setLoading(false);
      }
    };
    if (id) fetchTree();
  }, [id, setTree, setCurrentVideo]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading Course...</div>;

  return (
    <AuthGuard>
      <div className="flex h-screen bg-slate-50 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col h-full bg-white relative overflow-y-auto">
          {currentVideo ? (
            <>
              {getYouTubeId(currentVideo.youtube_url) ? (
                <div className="flex-1 p-6 lg:p-12">
                  <VideoPlayer />
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl m-4">
                  <p className="font-medium text-slate-500">Video format not recognized</p>
                  <p className="text-xs mt-1">Source: {currentVideo.youtube_url || 'N/A'}</p>
                  <p className="text-xs mt-1">Video ID: {currentVideo.id}</p>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center space-y-4">
              <h2 className="text-xl text-slate-500 font-medium">Session initialized, but no video selected.</h2>
              <p className="text-sm text-slate-400">Course ID: {id} | Sections: {sections.length}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm transition"
              >
                Reload Content
              </button>
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  );
}
