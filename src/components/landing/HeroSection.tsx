import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { useLandingVideoPlaylist } from "@/hooks/useLandingVideoPlaylist";

const HeroSection = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { src: videoSrc, handleEnded } = useLandingVideoPlaylist();

  const enableSound = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.volume = 1;
    v.play().catch(() => {});
  }, []);

  const scrollToId = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }, []);

  // Try unmuted playback first; browsers require a gesture, so fall back to
  // muted autoplay and lift the mute on the first user interaction.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.volume = 1;
    const p = v.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        v.muted = true;
        v.play().catch(() => {});
        window.addEventListener("pointerdown", enableSound, { once: true });
        window.addEventListener("touchstart", enableSound, { once: true });
        window.addEventListener("keydown", enableSound, { once: true });
      });
    }
  }, [videoSrc, enableSound]);

  return (
    <section className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-black">
      <video
        ref={videoRef}
        src={videoSrc}
        className="absolute inset-0 z-0 w-full h-full object-cover"
        autoPlay
        playsInline
        preload="auto"
        onEnded={handleEnded}
      />

      <div className="absolute inset-0 bg-black/45" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, hsl(var(--background)) 0%, transparent 30%, transparent 55%, hsl(var(--background)) 100%)",
        }}
      />

      <div className="relative z-10 max-w-4xl px-4 pt-24 text-center sm:px-6 sm:pt-20">
        <motion.h1
          className="mb-4 font-display text-4xl font-bold leading-[1.02] text-white sm:text-5xl sm:leading-[0.95] md:text-7xl lg:text-8xl"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <span className="text-white">Consciousness Operation System</span>
        </motion.h1>

        <motion.p
          className="text-sm md:text-base font-body tracking-[0.3em] uppercase text-primary/80 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          The Yogic Companion
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.8 }}
        >
          <button
            onClick={() => navigate("/app")}
            className="group flex w-full items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3.5 font-display text-base font-medium tracking-wide text-white transition-all hover:bg-white/10 sm:w-auto sm:px-8 sm:py-4 sm:text-lg"
          >
            Go to App
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            type="button"
            onClick={() => scrollToId("cos-how")}
            className="px-6 py-3.5 rounded-full text-base font-body text-white/80 hover:text-white border border-white/20 hover:border-white/40 hover:bg-white/5 transition-all sm:py-4"
          >
            See how it works
          </button>
        </motion.div>
      </div>

      <motion.button
        type="button"
        aria-label="Scroll to mission"
        onClick={() => scrollToId("mission")}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1 text-white/60 transition-colors hover:text-white"
      >
        <span className="text-[9px] uppercase tracking-[0.28em]">Scroll</span>
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="h-5 w-5" />
        </motion.span>
      </motion.button>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default HeroSection;
