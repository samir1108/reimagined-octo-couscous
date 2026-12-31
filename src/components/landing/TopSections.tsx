import { motion } from "framer-motion";
import { ArrowRight, Compass, HeartHandshake, Landmark, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Link } from "react-router-dom";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.75, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

const principles = [
  {
    icon: Compass,
    title: "Clarity before action",
    desc: "We help people and institutions see clearly before they decide, lead, or act.",
  },
  {
    icon: HeartHandshake,
    title: "Human development is infrastructure",
    desc: "Inner intelligence belongs in daily life, leadership, companies, and public institutions.",
  },
  {
    icon: ShieldCheck,
    title: "Evidence with honesty",
    desc: "Practices, research, and consulting are held to a standard of clarity and integrity.",
  },
];

const audiences = [
  {
    icon: Sparkles,
    title: "For individuals",
    kicker: "Daily practice",
    desc: "Adaptive practices, self-awareness, and AI-guided reflection for the life you are actually living.",
    action: "Enter the app",
    href: "/app",
  },
  {
    icon: Users,
    title: "For CEOs & corporate teams",
    kicker: "Leadership & consulting",
    desc: "Private advisory, leadership alignment, decision quality, and a sources team behind every engagement.",
    action: "Explore consulting",
    href: "#consulting",
  },
  {
    icon: Landmark,
    title: "For government & institutions",
    kicker: "Public leadership",
    desc: "Confidential advisory for public leaders navigating complexity, policy tension, and long-term consequence.",
    action: "Talk to us",
    href: "/contact",
  },
];

export function MissionSection() {
  return (
    <section id="mission" className="scroll-mt-28 px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto max-w-6xl">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          custom={0}
        >
          <p className="mb-4 text-[10px] uppercase tracking-[0.32em] text-primary/80">
            Our Mission
          </p>
          <h2 className="font-display text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
            Consciousness should not be a luxury. It should be <span className="text-gradient-sunrise">infrastructure.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl font-body text-base leading-relaxed text-muted-foreground md:text-lg">
            ConsciousOS exists to make inner intelligence practical — for individuals building a daily practice,
            for CEOs and teams making consequential decisions, and for institutions shaping public life.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {principles.map((item, i) => (
            <motion.div
              key={item.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={i + 1}
              className="rounded-2xl border border-border/40 bg-card/30 p-5"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground">{item.title}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AudiencesSection() {
  return (
    <section id="audiences" className="scroll-mt-28 px-4 py-10 sm:px-6 md:py-16">
      <div className="mx-auto max-w-6xl">
        <motion.div
          className="mb-10 text-center"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          custom={0}
        >
          <p className="text-[10px] uppercase tracking-[0.32em] text-primary/80">Who it's for</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-foreground md:text-4xl">
            One system. Three levels of work.
          </h2>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-3">
          {audiences.map((item, i) => {
            const href = item.href.startsWith("#") ? item.href : undefined;
            const content = (
              <>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <item.icon className="h-5 w-5" />
                </div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-primary/75">{item.kicker}</p>
                <h3 className="mt-1.5 font-display text-xl font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 flex-1 font-body text-sm leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  {item.action} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </>
            );

            return (
              <motion.div
                key={item.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i + 1}
                className="flex flex-col rounded-2xl border border-border/40 bg-card/35 p-6 transition-colors hover:border-primary/40"
              >
                {href ? (
                  <a href={href} className="flex h-full flex-col">
                    {content}
                  </a>
                ) : (
                  <Link to={item.href} className="flex h-full flex-col">
                    {content}
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const corporatePoints = [
  "CEO and founder advisory",
  "Leadership team alignment",
  "Decision support under pressure",
  "Conscious performance and culture",
  "Sources and research desk",
];

const governmentPoints = [
  "Leadership advisory for public institutions",
  "Policy and decision clarity",
  "Ethical and long-term consequence mapping",
  "Confidential research support",
  "Cross-sector collaboration",
];

export function CorporateGovernmentSection() {
  return (
    <section id="corporate-government" className="scroll-mt-28 px-4 py-10 sm:px-6 md:py-20">
      <div className="mx-auto max-w-6xl">
        <motion.div
          className="mb-10 text-center"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          custom={0}
        >
          <p className="text-[10px] uppercase tracking-[0.32em] text-primary/80">Advisory practice</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-foreground md:text-4xl">
            Corporate & <span className="text-gradient-sunrise">government</span>
          </h2>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-2">
          <motion.div
            id="corporate"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={1}
            className="scroll-mt-28 rounded-3xl border border-border/40 bg-card/35 p-7"
          >
            <p className="text-[10px] uppercase tracking-[0.26em] text-primary/75">Corporate</p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-foreground">
              For CEOs, founders, and leadership teams
            </h3>
            <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
              We work with senior leaders and companies on the hardest questions — where clarity, judgment,
              and human sustainability matter most.
            </p>
            <ul className="mt-5 space-y-2">
              {corporatePoints.map((point) => (
                <li key={point} className="flex items-start gap-2 text-sm text-foreground/85">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {point}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            id="government"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            custom={2}
            className="scroll-mt-28 rounded-3xl border border-border/40 bg-card/35 p-7"
          >
            <p className="text-[10px] uppercase tracking-[0.26em] text-primary/75">Government</p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-foreground">
              For public leaders and institutions
            </h3>
            <p className="mt-3 font-body text-sm leading-relaxed text-muted-foreground">
              Confidential advisory for institutions working through complex decisions with long-term
              consequences for people and public trust.
            </p>
            <ul className="mt-5 space-y-2">
              {governmentPoints.map((point) => (
                <li key={point} className="flex items-start gap-2 text-sm text-foreground/85">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {point}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/15"
          >
            Start a confidential conversation <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
