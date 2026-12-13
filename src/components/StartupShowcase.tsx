import React, { useEffect, useRef, useState } from 'react';

export interface StartupType {
  id: string;
  name: string;
  /** One line, ~5–6 words */
  tagline: string;
  /** Self-hosted, faststart mp4 */
  video: string;
  /** First-frame image shown instantly (no black box) */
  poster: string;
  /** Small label above the name, e.g. "Startup" or "Pitch" */
  label?: string;
  myRole?: string;
  /** Short bullets, ~5–6 words each */
  contributions?: string[];
}

interface StartupShowcaseProps {
  startups: StartupType[];
}

const StartupShowcase: React.FC<StartupShowcaseProps> = ({ startups }) => (
  <div className="w-full flex flex-col gap-12 md:gap-16">
    {startups.map((startup) => (
      <StartupRow key={startup.id} startup={startup} />
    ))}
  </div>
);

const StartupRow: React.FC<{ startup: StartupType }> = ({ startup }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  // Start buffering well before the row is on screen, so playback is instant
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '800px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="flex flex-col md:flex-row gap-6 md:gap-12 items-center w-full">
      <div className="w-full md:w-1/2 aspect-video rounded-2xl overflow-hidden bg-zinc-100 border border-black/10 shadow-[0_8px_30px_rgba(0,0,0,0.12)] shrink-0">
        <video
          src={startup.video}
          poster={startup.poster}
          preload={near ? 'auto' : 'none'}
          controls
          playsInline
          className="w-full h-full object-cover bg-zinc-100"
        />
      </div>

      <div className="w-full md:w-1/2 flex flex-col justify-center" style={{ fontFamily: "'League Spartan', sans-serif" }}>
        <p
          className="text-[0.65rem] font-semibold tracking-[0.12em] uppercase mb-2"
          style={{ color: '#E57373', fontFamily: 'Inter, system-ui, sans-serif' }}
        >
          {startup.label ?? 'Startup'}
        </p>
        <h3 className="text-3xl md:text-4xl font-bold text-black tracking-tight mb-1">{startup.name}</h3>
        <p className="text-neutral-500 text-lg mb-5">{startup.tagline}</p>

        {startup.myRole && (
          <p className="text-sm font-semibold text-black mb-2">{startup.myRole}</p>
        )}
        {startup.contributions && startup.contributions.length > 0 && (
          <ul className="space-y-1.5">
            {startup.contributions.map((c, i) => (
              <li key={i} className="flex gap-2 text-[15px] text-neutral-700">
                <span className="mt-[8px] shrink-0 w-1.5 h-1.5 rounded-full bg-red-500" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default StartupShowcase;
