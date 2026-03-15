import { useRef, useState, useEffect } from 'react';
import YouTube, { YouTubeProps } from 'react-youtube';
import { useVideoStore } from '@/store/videoStore';
import api from '@/lib/api';

export default function VideoPlayer() {
  const { currentVideo, markCompleted, autoNext } = useVideoStore();
  const playerRef = useRef<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lastSaved, setLastSaved] = useState(0);

  useEffect(() => {
    // Reset state when video changes
    setIsPlaying(false);
    setLastSaved(0);
  }, [currentVideo?.id]);

  useEffect(() => {
    // Auto save progress every 5 seconds if playing
    const interval = setInterval(async () => {
      if (isPlaying && playerRef.current && currentVideo) {
        const time = await playerRef.current.getCurrentTime();
        if (time - lastSaved > 5) {
          try {
            await api.post('/progress', {
              video_id: currentVideo.id,
              last_position_seconds: Math.floor(time),
              is_completed: false
            });
            setLastSaved(time);
          } catch (err) {
            console.error('Failed to sync progress');
          }
        }
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [isPlaying, currentVideo, lastSaved]);

  if (!currentVideo) return null;

  // Extract video ID from youtube URL
  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : '';
  };

  const videoId = getYouTubeId(currentVideo.youtube_url);

  const onReady: YouTubeProps['onReady'] = (event) => {
    playerRef.current = event.target;
  };

  const onStateChange: YouTubeProps['onStateChange'] = (event) => {
    if (event.data === YouTube.PlayerState.PLAYING) {
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  const onEnd: YouTubeProps['onEnd'] = async (event) => {
    const time = await playerRef.current.getCurrentTime();
    
    // Mark as completed locally and in DB
    markCompleted(currentVideo.id, Math.floor(time));
    try {
      await api.post('/progress', {
        video_id: currentVideo.id,
        last_position_seconds: Math.floor(time),
        is_completed: true
      });
      // Auto move to next unlocked video
      autoNext();
    } catch (err) {
      console.error('Failed to complete video');
    }
  };

  const opts = {
    height: '100%',
    width: '100%',
    playerVars: {
      autoplay: 1,
      start: currentVideo.last_position_seconds || 0,
      modestbranding: 1,
      rel: 0,
      showinfo: 0,
    },
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-2xl overflow-hidden shadow-2xl relative">
      {!videoId ? (
        <div className="flex-1 flex items-center justify-center text-slate-400">
          Invalid YouTube URL
        </div>
      ) : (
        <div className="flex-1 w-full bg-black">
          <YouTube 
            videoId={videoId} 
            opts={opts} 
            onReady={onReady}
            onStateChange={onStateChange}
            onEnd={onEnd}
            className="w-full h-full"
            iframeClassName="w-full h-full"
          />
        </div>
      )}
      <div className="absolute top-0 left-0 right-0 p-6 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <h1 className="text-2xl font-bold text-white drop-shadow-md">{currentVideo.title}</h1>
        <p className="text-slate-300 text-sm mt-2 max-w-2xl drop-shadow-md">{currentVideo.description}</p>
      </div>
    </div>
  );
}
