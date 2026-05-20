import React, { useState } from 'react';
import ReactPlayer from 'react-player';
import { Loader2, MonitorPlay, ExternalLink } from 'lucide-react';

interface VideoPlayerProps {
  url: string;
  poster?: string;
}

const Player = ReactPlayer as any;

export function VideoPlayer({ url, poster }: VideoPlayerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  if (!url) {
    return (
      <div className="w-full h-full bg-subtle/20 flex flex-col items-center justify-center border-2 border-dashed border-premium-border/30 rounded-3xl">
        <MonitorPlay className="w-12 h-12 text-text-muted/10 mb-4" />
        <span className="text-[10px] font-black text-text-muted/20 uppercase tracking-[0.4em] italic">No Media Source Bound</span>
      </div>
    );
  }

  // Helper to detect and format YouTube URLs
  const getEmbedUrl = (inputUrl: string) => {
    const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
    const match = inputUrl.match(youtubeRegex);
    
    if (match && match[1]) {
      return `https://www.youtube-nocookie.com/embed/${match[1]}?autoplay=0&rel=0&modestbranding=1`;
    }
    return null;
  };

  const embedUrl = getEmbedUrl(url);
  const isYouTube = !!embedUrl;
  const isDirectFile = url.startsWith('data:') || url.match(/\.(mp4|webm|ogg)$/i);

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center">
      {isLoading && !hasError && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-secondary/80 backdrop-blur-sm">
          <Loader2 className="w-10 h-10 text-accent animate-spin mb-4" />
          <span className="text-[10px] font-black text-accent uppercase tracking-[0.4em] italic">Initializing Stream...</span>
        </div>
      )}

      {hasError ? (
        <div className="text-center p-8">
          <MonitorPlay className="w-12 h-12 text-text-muted/20 mx-auto mb-4" />
          <h3 className="text-text font-black uppercase text-sm mb-2">Signal Interrupted</h3>
          <p className="text-text-muted text-xs mb-6 max-w-xs">Failed to initialize media stream. The source might be private or restricted.</p>
          <a 
            href={url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all"
          >
            <ExternalLink size={14} />
            View External Source
          </a>
        </div>
      ) : isYouTube ? (
        <iframe
          src={embedUrl!}
          onLoad={() => setIsLoading(false)}
          onError={() => setHasError(true)}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="Video Player"
        />
      ) : (
        <Player
          url={url}
          className="react-player"
          width="100%"
          height="100%"
          controls
          playing={false}
          light={poster} // Uses thumbnail as poster if provided
          onReady={() => setIsLoading(false)}
          onError={() => setHasError(true)}
          config={{
            file: {
              attributes: {
                controlsList: 'nodownload'
              }
            }
          } as any}
        />
      )}
    </div>
  );
}
