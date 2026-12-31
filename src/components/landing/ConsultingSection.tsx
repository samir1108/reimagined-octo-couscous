import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, Building2, Landmark, SearchCheck, ShieldCheck } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

const services = [
  {
    icon: Briefcase,
    title: "CEO & Executive Advisory",
    desc: "Confidential one-to-one consulting for CEOs, founders, and senior leaders navigating high-stakes decisions, pressure, and responsibility.",
  },
  {
    icon: Building2,
    title: "Corporate Consulting",
    desc: "Leadership alignment, decision quality, culture, and conscious performance for teams and organisations.",
  },
  {
    icon: Landmark,
    title: "Government & Institutions",
    desc: "Advisory for public leaders and institutions working through complexity, policy tension, and long-term consequence.",
  },
  {
    icon: SearchCheck,
    title: "Sources & Research Team",
    desc: "Every engagement is backed by our sources team — verified references, subject-matter input, and evidence prepared for the question at hand.",
  },
];

export default function ConsultingSection() {
  return (
    <section
      id="consulting"
      className="relative scroll-mt-28 px-4 py-16 sm:px-6 md:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          className="mx-auto mb-14 max-w-3xl text-center"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          custom={0}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-4 py-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span className="font-body text-sm text-primary">ConsciousOS Consulting</span>
          </div>
          <h2 className="mb-5 font-display text-4xl font-bold text-foreground md:text-5xl">
            Advisory for <span className="text-gradient-sunrise">CEOs, companies & government</span>
          </h2>
          <p className="mx-auto max-w-2xl font-body text-lg font-light leading-relaxed text-muted-foreground">
            We consult with CEOs, senior executives, and anyone facing a consequential decision.
            Our work spans private advisory, corporate leadership, and government institutions —
            with a research and sources team behind every engagement.
          </p>
        </motion.div>

        <div className="mb-12 grid gap-5 md:grid-cols-2">
          {services.map((service, i) => (
            <motion.div
              key={service.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={i + 1}
              className="rounded-2xl border border-border/40 bg-card/35 p-6 transition-colors hover:border-primary/35"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <service.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground">{service.title}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">
                {service.desc}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          custom={5}
          className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-primary/5 p-8 text-center md:p-10"
        >
          <p className="font-display text-xl font-medium text-foreground md:text-2xl">
            Corporate · Government · Private leadership
          </p>
          <p className="mx-auto mt-3 max-w-2xl font-body text-sm leading-relaxed text-muted-foreground">
            Tell us the question, decision, or situation. We will bring the right people from our
            consulting and sources team to the table.
          </p>
          <Link
            to="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-sunrise px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-95"
          >
            Request a consultation
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
