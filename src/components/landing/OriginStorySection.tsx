import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const events = [
  {
    era: "In the beginning",
    title: "The first yogi",
    body: "Tradition names Shiva as Adiyogi, the first yogi and the first teacher. He sat in complete stillness in the Himalayas until seven seekers stayed long enough to be taught. Those seven, the Saptarishis, carried the science of inner life out into the world. The sources reach far back into prehistory and disagree on how far, so we hold this as an origin story.",
  },
  {
    era: "The oral age",
    title: "Teacher to student",
    body: "For a very long time yoga moved by direct transmission: one teacher, one student, and years of readiness. Nothing was written down because nothing could be passed on without the person in front of you. That kept the lineage precise, and it kept it small.",
  },
  {
    era: "Early traces",
    title: "Stillness in stone and verse",
    body: "Seated figures on Indus Valley seals, around 4,500 years old, are often linked to early yogic practice, though scholars debate it. The Upanishads, such as the Katha, begin to describe yoga as the steady mastery of senses and mind.",
  },
  {
    era: "Around 2,000 years ago",
    title: "Four paths, one map",
    body: "The Bhagavad Gita lays out knowledge, devotion and selfless action as roads to the same place. Patanjali's Yoga Sutras give the meditative path an exact structure of eight limbs. This is where Jnana, Bhakti, Karma and Raja become the four classical paths.",
  },
  {
    era: "The great teachers",
    title: "Observation and non-duality",
    body: "The Buddha taught the observation of mind and breath. Shankara and the Advaita tradition sharpened inquiry into who is the one that knows. Mystics such as Kabir, Mirabai and Rumi poured the same truth through devotion and poetry.",
  },
  {
    era: "The last two centuries",
    title: "Self-inquiry goes global",
    body: "Ramana Maharshi reduced the path to a single question, 'Who am I?' Vivekananda carried yoga to the West in 1893. Krishnamurti asked whether any method at all could free the mind. Yoga became known worldwide, though often shrunk to posture and stress relief.",
  },
  {
    era: "The gap",
    title: "Wisdom everywhere, access nowhere",
    body: "The knowledge is spread across thousands of texts, a handful of living teachers and costly retreats. Meanwhile the phone in your pocket is built to take your attention, by design. The people who most need a teacher at eleven at night do not have one.",
  },
  {
    era: "Now",
    title: "ConsciousOS",
    body: "We asked what it would take to carry the lineage without diluting it. The answer was to scale it, not simplify it: an eleven-band map of the inner journey, six dimensions that must stay in balance, 600+ loops with a way out, the four paths weighted as one system, 89 guides, and an AI that knows when to go quiet. The teaching stays in the lineage. The delivery is ours.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
};

export default function OriginStorySection() {
  return (
    <section id="origin" className="relative scroll-mt-28 px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto max-w-5xl">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-[10px] uppercase tracking-[0.24em] text-primary/80">
            <Sparkles className="h-3.5 w-3.5" /> The lineage
          </p>
          <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
            From the first yogi to the <span className="text-gradient-sunrise">device in your hand</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl font-body text-base leading-relaxed text-muted-foreground">
            Yoga is one of the oldest continuous inner sciences. This is the short story of how it travelled,
            and why we built ConsciousOS to carry it forward.
          </p>
        </motion.div>

        <div className="relative mt-14">
          <div className="absolute bottom-0 left-4 top-0 w-px bg-gradient-to-b from-primary/50 via-border/60 to-transparent md:left-1/2" />
          <div className="space-y-8">
            {events.map((event, index) => {
              const isNow = event.title === "ConsciousOS";
              const alignRight = index % 2 === 1;
              return (
                <motion.div
                  key={event.title}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.55, delay: 0.04 }}
                  className={
                    "relative pl-12 md:w-1/2 md:pl-0 " +
                    (alignRight
                      ? "md:ml-auto md:pl-12"
                      : "md:pr-12 md:text-right")
                  }
                >
                  <span
                    className={
                      "absolute left-[10px] top-2 h-3 w-3 rounded-full border-2 border-primary bg-background md:left-auto " +
                      (alignRight
                        ? "md:-left-[6px]"
                        : "md:-right-[6px]")
                    }
                  />
                  <div
                    className={
                      "rounded-2xl border p-5 transition-colors " +
                      (isNow
                        ? "border-primary/40 bg-primary/10"
                        : "border-border/40 bg-card/30 hover:border-primary/30")
                    }
                  >
                    <p className="text-[10px] uppercase tracking-[0.24em] text-primary/75">{event.era}</p>
                    <h3
                      className={
                        "mt-1 font-display text-xl font-semibold " +
                        (isNow ? "text-primary" : "text-foreground")
                      }
                    >
                      {event.title}
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">
                      {event.body}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border/40 bg-card/30 p-6">
            <h3 className="font-display text-xl font-semibold text-foreground">What we kept</h3>
            <ul className="mt-4 space-y-2.5">
              {[
                "Readiness before depth",
                "The four paths, held in balance",
                "Silence as a practice, not a gap",
                "The student's independence as the goal",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-foreground/85">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border/40 bg-card/30 p-6">
            <h3 className="font-display text-xl font-semibold text-foreground">What we added</h3>
            <ul className="mt-4 space-y-2.5">
              {[
                "A session shaped to you, every time",
                "Memory that notices patterns across weeks",
                "A crisis check before any guidance",
                "A teacher available at eleven at night",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-foreground/85">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mx-auto mt-10 max-w-3xl text-center font-display text-xl leading-relaxed text-foreground md:text-2xl">
          From one man in stillness to a quiet companion in your pocket.{" "}
          <span className="text-gradient-sunrise">The goal has never changed: you, needing it less.</span>
        </p>
        <p className="mt-4 text-center text-[11px] text-muted-foreground/70">
          Dates in the early periods come from tradition and are debated by scholars. We tell them as an
          origin story, not a calendar.
        </p>
      </div>
    </section>
  );
}
