import { ReactNode } from "react";
import { motion } from "framer-motion";

interface Props {
  icon?: ReactNode;
  title?: string;
  prompt?: string;
  done?: boolean;
  children: ReactNode;
}

/** Shared shell for every inline widget so they share rhythm with chat bubbles. */
export function WidgetShell({ icon, title, prompt, done, children }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative my-3 overflow-hidden rounded-[22px] border p-4 shadow-[inset_0_1px_0_hsl(var(--foreground)/0.05),0_24px_60px_-28px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-colors duration-500 md:p-5 ${
        done ? "border-primary/20 bg-card/80" : "border-primary/30 bg-card/85"
      }`}
    >
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-0 h-32 transition-opacity duration-500 ${
          done ? "opacity-40" : "opacity-100"
        }`}
        style={{
          background: "radial-gradient(120% 100% at 50% 0%, hsl(var(--primary)/0.16), transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
      />
      {(title || icon) && (
        <div className="relative mb-2.5 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-primary">
          {icon && (
            <span className="grid h-6 w-6 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary shadow-[0_0_18px_-8px_hsl(var(--primary)/0.9)]">
              {icon}
            </span>
          )}
          {title && <span className="tracking-[0.14em]">{title}</span>}
          {done && (
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[10px] tracking-[0.14em] text-primary/80">
              <span className="h-1 w-1 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.9)]" aria-hidden />
              complete
            </span>
          )}
        </div>
      )}
      {prompt && <p className="relative mb-3 text-sm leading-relaxed text-foreground/95 sm:text-[15px]">{prompt}</p>}
      <div className="relative">{children}</div>
    </motion.div>
  );
}
