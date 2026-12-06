import React, { useEffect, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  animate,
} from 'motion/react';

interface LoadingScreenProps {
  key?: React.Key;
  onLoadingComplete?: () => void;
  durationMs?: number;
}

export default function LoadingScreen({
  onLoadingComplete,
  durationMs = 3400,
}: LoadingScreenProps) {
  const [isFinished, setIsFinished] = useState(false);

  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 90,
    damping: 22,
    restDelta: 0.01,
  });
  const clipPath = useTransform(
    smoothProgress,
    (value) => `inset(0 ${Math.max(0, 100 - value).toFixed(2)}% 0 0)`
  );

  useEffect(() => {
    const fillDurationSec = Math.max(0.3, (durationMs - 220) / 1000);

    const controls = animate(rawProgress, 100, {
      duration: fillDurationSec,
      ease: 'easeInOut',
    });

    const completionTimeout = setTimeout(() => {
      setIsFinished(true);
      onLoadingComplete?.();
    }, durationMs);

    return () => {
      controls.stop();
      clearTimeout(completionTimeout);
    };
  }, [durationMs, onLoadingComplete, rawProgress]);

  return (
    <AnimatePresence>
      {!isFinished && (
        <motion.div
          key="loading-fill-text-screen"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617] select-none cursor-wait overflow-hidden px-4"
        >
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-sky-500/10 rounded-full blur-[100px] pointer-events-none" />

          {/* Motion Fill Text Loading Animation */}
          <div className="relative inline-block">
            {/* Background Faded Track */}
            <div
              aria-hidden="true"
              className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight text-slate-200/20 leading-none"
            >
              Loading
            </div>

            {/* Foreground Fill Text Revealed Left-to-Right */}
            <motion.div
              style={{ clipPath }}
              className="absolute inset-0 text-5xl sm:text-7xl md:text-8xl font-black tracking-tight text-sky-400 leading-none will-change-[clip-path]"
            >
              Loading
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

