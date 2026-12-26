import { useEffect, useState } from 'react';

const CREST_SRC = '/src/assets/images/ks_golden_crest_1798226737876.jpg';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [progress, setProgress] = useState(14);
  const [crestFailed, setCrestFailed] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const duration = 2200;
    let finishTimer: number | null = null;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round(14 + (elapsed / duration) * 86));
      setProgress(pct);
      if (elapsed >= duration) {
        window.clearInterval(interval);
        finishTimer = window.setTimeout(onFinish, 180);
      }
    }, 45);

    return () => {
      window.clearInterval(interval);
      if (finishTimer !== null) window.clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col items-center justify-between px-6 py-8 bg-[#030508] text-white select-none">
      {/* Dramatic sweeping rotating spotlight cone beam matching recording 00:00-00:03 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className="ks-spotlight-beam w-[150vmax] h-[150vmax] opacity-40"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(245, 158, 11, 0.55) 18deg, transparent 42deg, transparent 120deg, rgba(34, 211, 238, 0.52) 142deg, transparent 168deg, transparent 245deg, rgba(168, 85, 247, 0.45) 268deg, transparent 294deg, transparent 360deg)',
            filter: 'blur(26px)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, rgba(3,5,8,0.18) 0%, rgba(3,5,8,0.68) 48%, rgba(3,5,8,0.96) 82%)',
          }}
        />
      </div>

      {/* Top row subtle corner skip trigger */}
      <div className="relative z-10 w-full flex items-center justify-between text-[11px] font-semibold tracking-[0.14em] text-amber-300/75 uppercase">
        <span>Khatu Shyam learning</span>
        <button
          type="button"
          onClick={onFinish}
          className="px-3 py-1.5 rounded-full border border-white/15 bg-white/5 text-slate-300 hover:text-white hover:border-amber-400/50 transition-colors cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* Center Glowing Logo + Metallic Gold Brand Title + Progress Bar */}
      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-sm">
        <div className="ks-crest-aura relative mb-7">
          <div className="w-[110px] h-[110px] rounded-full p-[3px] bg-gradient-to-br from-amber-300 via-yellow-500 to-cyan-400 shadow-[0_0_40px_rgba(245,158,11,0.45)]">
            {!crestFailed ? (
              <img
                src={CREST_SRC}
                alt="Khatu Shyam learning crest"
                referrerPolicy="no-referrer"
                onError={() => setCrestFailed(true)}
                className="w-full h-full rounded-full object-cover bg-[#07111f]"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-[#07111f] flex items-center justify-center font-display font-bold text-3xl text-amber-300">
                KS
              </div>
            )}
          </div>
        </div>

        <h1 className="font-sans font-extrabold text-[30px] sm:text-[36px] leading-[1.08] tracking-[0.1em] uppercase ks-gold-title text-balance">
          KHATU SHYAM
          <br />
          LEARNING
        </h1>

        <p className="mt-2.5 text-[11px] font-semibold tracking-[0.28em] text-slate-400 uppercase">
          ALL STUDY APPS IN ONE PLACE
        </p>

        {/* Sleek Horizontal Gold Progress Bar matching recording */}
        <div className="mt-8 w-full max-w-[230px]">
          <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.16em] text-amber-200/75 uppercase mb-2 tabular-nums">
            <span>Loading</span>
            <span>{progress}%</span>
          </div>
          <div className="h-[4px] w-full rounded-full overflow-hidden bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-100 ease-out"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #f59e0b 0%, #fde68a 55%, #22d3ee 100%)',
                boxShadow: '0 0 12px rgba(251, 191, 36, 0.7)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Right Minimal Brand Line */}
      <footer className="relative z-10 w-full flex items-center justify-end">
        <p className="text-[10px] font-semibold tracking-[0.2em] text-slate-500 uppercase">
          POWERED BY KHATU SHYAM LEARNING
        </p>
      </footer>
    </div>
  );
}
