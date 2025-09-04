import React, { useEffect, useRef, useState } from 'react';
import { proxyUrl } from '../utils/proxy';
import type { EpisodeData, Subtitle } from '../types';

// FIX: Declare Hls as a global variable to fix TypeScript errors.
// This is necessary because Hls.js is likely loaded via a <script> tag in the HTML.
declare const Hls: any;

interface VideoPlayerProps {
  episodeData: EpisodeData | null;
  poster?: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ episodeData, poster }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<any>(null);
  const [availableSubtitles, setAvailableSubtitles] = useState<Subtitle[]>([]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Clean up previous HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    // Remove old tracks
    Array.from(video.querySelectorAll('track')).forEach(track => track.remove());
    setAvailableSubtitles([]);


    if (episodeData?.sources && episodeData.sources.length > 0) {
      const defaultSource = episodeData.sources.find(s => s.quality === '1080p') || episodeData.sources[0];
      const sourceUrl = proxyUrl(defaultSource.url);

      if (typeof Hls !== 'undefined' && Hls.isSupported()) {
        const hls = new Hls();
        hlsRef.current = hls;
        hls.loadSource(sourceUrl);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          // video.play().catch(e => console.error("Autoplay was blocked:", e));
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = sourceUrl;
      }
    }
    
    // Add subtitle tracks
    if (episodeData?.subtitles) {
        setAvailableSubtitles(episodeData.subtitles);
        episodeData.subtitles.forEach((sub, index) => {
            const track = document.createElement('track');
            track.kind = 'subtitles';
            track.label = sub.label || sub.lang;
            track.srclang = sub.lang;
            track.src = proxyUrl(sub.url);
            if (index === 0) { // Set first subtitle as default
                track.default = true;
            }
            video.appendChild(track);
        });

        // After a delay, set the default track to showing.
        setTimeout(() => {
          if (!video) return;
          // FIX: The TextTrack object does not have a `track` property, and the `default` property exists on the HTMLTrackElement.
          // To find the default track, we iterate over the <track> elements, find the one with the `default` attribute,
          // and then enable its corresponding TextTrack object.
          const trackElements = video.getElementsByTagName('track');
          for (let i = 0; i < trackElements.length; i++) {
            const trackElement = trackElements[i];
            if (trackElement.default && trackElement.track) {
              trackElement.track.mode = 'showing';
              break;
            }
          }
        }, 500);
    }


    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [episodeData]);
  
  const handleQualityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const qualityUrl = e.target.value;
    if (!qualityUrl || !hlsRef.current) return;
    
    const currentTime = videoRef.current?.currentTime || 0;
    
    hlsRef.current.loadSource(proxyUrl(qualityUrl));
    hlsRef.current.once(Hls.Events.LEVEL_LOADED, () => {
      if (videoRef.current) {
        videoRef.current.currentTime = currentTime;
        // videoRef.current.play();
      }
    });
  };
  
  const handleSubtitleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const selectedLang = e.target.value;
    for (let i = 0; i < video.textTracks.length; i++) {
        const track = video.textTracks[i];
        track.mode = track.language === selectedLang ? 'showing' : 'disabled';
    }
  };

  const sortedSources = episodeData?.sources.sort((a,b) => (parseInt(b.quality) || 0) - (parseInt(a.quality) || 0)) || [];

  return (
    <div className="w-full">
        <video
            ref={videoRef}
            className="w-full aspect-video bg-black rounded-lg shadow-2xl shadow-black/50"
            controls
            crossOrigin="anonymous"
            poster={poster}
        />
        <div className="bg-slate-800/50 rounded-b-lg p-2 mt-[-8px] flex items-center justify-end space-x-4">
            {sortedSources.length > 1 && (
                 <select 
                    onChange={handleQualityChange} 
                    className="bg-slate-700 text-white border-none rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    defaultValue={sortedSources.find(s => s.quality === '1080p')?.url || sortedSources[0]?.url}
                  >
                    {sortedSources.map(source => (
                        <option key={source.quality} value={source.url}>
                            {source.quality}
                        </option>
                    ))}
                </select>
            )}
            {availableSubtitles.length > 0 && (
                 <select defaultValue={availableSubtitles[0]?.lang || ''} onChange={handleSubtitleChange} className="bg-slate-700 text-white border-none rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                    <option value="">No Subtitles</option>
                     {availableSubtitles.map(sub => (
                        <option key={sub.lang} value={sub.lang}>
                            {sub.label || sub.lang.toUpperCase()}
                        </option>
                    ))}
                </select>
            )}
        </div>
    </div>
  );
};

export default VideoPlayer;
