import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/* ───────────────────────── Scroll-reveal hook ───────────────────────── */
function useInView(threshold = 0.2) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.unobserve(el);
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return [ref, inView];
}

/* ───────────────────────── Animated counter ───────────────────────── */
function Counter({ target, suffix = "", duration = 1400 }) {
  const [ref, inView] = useInView(0.4);
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }, [inView, target, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ───────────────────────── Reveal-on-scroll wrapper ───────────────────────── */
function Reveal({ children, delay = 0, className = "" }) {
  const [ref, inView] = useInView(0.15);
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ───────────────────────── Icons ───────────────────────── */
const Icon = {
  Truck: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M1 3h13v13H1z" />
      <path d="M14 8h4l3 3v5h-7" />
      <circle cx="5.5" cy="18.5" r="1.5" />
      <circle cx="17.5" cy="18.5" r="1.5" />
    </svg>
  ),
  Recycle: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5" />
      <path d="M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12" />
      <path d="M14 16l-3 3 3 3" />
      <path d="M8.293 13.596 7.196 9.5l4.696-1.5" />
      <path d="M16.504 9.5 12.5 2.5l4.696 1.5" />
    </svg>
  ),
  MapPin: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 1 1 18 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Bell: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  ),
  Leaf: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M11 20A7 7 0 0 1 4 13c0-6 7-13 13-13 0 6-1 9-4 13a7 7 0 0 1-2 7Z" />
      <path d="M4 13c5 0 9-1 13-5" />
    </svg>
  ),
  Calendar: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  ),
  CheckCircle: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M21.801 10A10 10 0 1 1 17 3.335" />
      <path d="m9 11 3 3L22 4" />
    </svg>
  ),
  ArrowRight: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  ),
};

/* ───────────────────────── Feature card ───────────────────────── */
function FeatureCard({ icon: I, title, desc, delay }) {
  return (
    <Reveal delay={delay}>
      <div className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 p-7">
        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-emerald-700 group-hover:text-white transition-all duration-300">
          <I className="w-6 h-6" />
        </div>
        <h3 className="font-heading text-xl font-semibold text-emerald-950 mb-2">
          {title}
        </h3>
        <p className="font-body text-sm text-gray-500 leading-relaxed">{desc}</p>
      </div>
    </Reveal>
  );
}

/* ───────────────────────── Step item ───────────────────────── */
function Step({ number, icon: I, title, desc, delay }) {
  return (
    <Reveal delay={delay} className="relative flex-1">
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-5">
          <div className="w-16 h-16 rounded-full bg-emerald-700 text-white flex items-center justify-center shadow-lg shadow-emerald-900/20">
            <I className="w-7 h-7" />
          </div>
          <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-emerald-950 text-white text-xs font-bold flex items-center justify-center border-2 border-white font-body">
            {number}
          </span>
        </div>
        <h3 className="font-heading text-lg font-semibold text-emerald-950 mb-1.5">
          {title}
        </h3>
        <p className="font-body text-sm text-gray-500 max-w-[200px]">{desc}</p>
      </div>
    </Reveal>
  );
}

/* ───────────────────────── Main Home Page ───────────────────────── */
export default function Home() {
  const { user } = useAuth();

  const heroCTA = !user
    ? [
        { to: "/request-pickup", label: "Request Pickup", primary: true },
        { to: "/track-request", label: "Track Request", primary: false },
      ]
    : user.role === "resident"
      ? [
          { to: "/request-pickup", label: "Request Pickup", primary: true },
          { to: "/track-request", label: "Track Request", primary: false },
        ]
      : user.role === "admin"
        ? [{ to: "/admin", label: "Go to Admin Panel", primary: true }]
        : [{ to: "/collector", label: "Go to Collector Panel", primary: true }];

  return (
    <div className="overflow-hidden">
      {/* ───────────── HERO ───────────── */}
      <section className="relative bg-[#062c1e]">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <div className="flex flex-col items-center text-center py-24 lg:py-32">
            <Reveal>
              <span className="inline-flex items-center gap-2 bg-emerald-900/60 text-emerald-300 text-xs font-semibold tracking-wide uppercase px-4 py-2 rounded-full mb-8 font-body border border-emerald-800/40">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live in Kathmandu Valley
              </span>
            </Reveal>

            <Reveal delay={100}>
              <h1 className="font-heading text-[clamp(2.5rem,5.5vw,4.5rem)] font-semibold text-white leading-[1.1] mb-6 max-w-3xl">
                Keep our city{" "}
                <br className="hidden sm:block" />
                <span className="italic text-emerald-400">clean and green.</span>
              </h1>
            </Reveal>

            <Reveal delay={200}>
              <p className="font-body text-emerald-100/60 text-base sm:text-lg leading-relaxed mb-10 max-w-xl">
                A smarter way to manage waste and recycling for a cleaner, healthier tomorrow. Schedule pickups, track collection, and measure your environmental impact.
              </p>
            </Reveal>

            <Reveal delay={300}>
              <div className="flex flex-wrap items-center justify-center gap-4">
                {heroCTA.map((cta) => (
                  <Link
                    key={cta.to}
                    to={cta.to}
                    className={`font-body inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold text-sm transition-all duration-200 ${
                      cta.primary
                        ? "bg-emerald-600 text-white hover:bg-emerald-500 hover:scale-[1.03] shadow-lg shadow-emerald-900/40"
                        : "border border-emerald-700/60 text-emerald-100 hover:bg-emerald-900/40 hover:border-emerald-600"
                    }`}
                  >
                    {cta.label}
                    {cta.primary && <Icon.ArrowRight className="w-4 h-4" />}
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </div>

        {/* Decorative glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-600/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-64 h-64 bg-emerald-500/3 rounded-full blur-3xl pointer-events-none" />
      </section>

      {/* ───────────── STATS STRIP ───────────── */}
      <section className="bg-[#041f15] py-12 border-t border-emerald-900/30">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { value: 3000, suffix: "+", label: "Pickups Completed" },
            { value: 700, suffix: "+", label: "Active Residents" },
            { value: 10, suffix: "+", label: "Collectors on Duty" },
            { value: 98, suffix: "%", label: "On-Time Rate" },
          ].map((s) => (
            <Reveal key={s.label}>
              <p className="font-heading text-3xl sm:text-4xl font-semibold text-white mb-1">
                <Counter target={s.value} suffix={s.suffix} />
              </p>
              <p className="font-body text-xs sm:text-sm text-emerald-400/70 uppercase tracking-wide">
                {s.label}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────── FEATURES ───────────── */}
      <section className="bg-[#FAFAF8] py-24">
        <div className="max-w-6xl mx-auto px-6">
          <Reveal>
            <p className="font-body text-center text-emerald-700 text-sm font-semibold uppercase tracking-wider mb-3">
              Why GreenCycle
            </p>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-emerald-950 text-center mb-14">
              Everything you need to manage waste,{" "}
              <span className="italic text-emerald-700">simply.</span>
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={Icon.Calendar}
              title="Easy Scheduling"
              desc="Book a pickup in under a minute — pick your waste type, weight, and preferred time slot."
              delay={0}
            />
            <FeatureCard
              icon={Icon.MapPin}
              title="Live Tracking"
              desc="Follow your collector's progress in real time, from confirmation to doorstep arrival."
              delay={100}
            />
            <FeatureCard
              icon={Icon.Truck}
              title="Verified Collectors"
              desc="Every collector is vetted and zone-assigned, so the right person always shows up."
              delay={200}
            />
            <FeatureCard
              icon={Icon.Recycle}
              title="Real Impact"
              desc="See your contribution to the Valley's recycling rate, pickup after pickup."
              delay={300}
            />
          </div>
        </div>
      </section>

      {/* ───────────── HOW IT WORKS ───────────── */}
      <section className="bg-white py-24">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <p className="font-body text-center text-emerald-700 text-sm font-semibold uppercase tracking-wider mb-3">
              Simple Process
            </p>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-emerald-950 text-center mb-16">
              How it works
            </h2>
          </Reveal>

          <div className="flex flex-col sm:flex-row items-start gap-10 sm:gap-4">
            <Step number="1" icon={Icon.Calendar} title="Request" desc="Submit your pickup details in a quick form." delay={0} />
            <Step number="2" icon={Icon.Bell} title="Get Assigned" desc="A nearby collector is matched to your request." delay={120} />
            <Step number="3" icon={Icon.Truck} title="Track Live" desc="Watch the collector's status update in real time." delay={240} />
            <Step number="4" icon={Icon.CheckCircle} title="Collected" desc="Your waste is collected and logged as complete." delay={360} />
          </div>
        </div>
      </section>

      {/* ───────────── CTA BANNER ───────────── */}
      <section className="relative bg-[#062c1e] py-20 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-80 h-80 bg-emerald-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="max-w-3xl mx-auto px-6 text-center relative">
          <Reveal>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-white mb-4">
              Ready to clean up your corner of{" "}
              <span className="italic text-emerald-400">Kathmandu?</span>
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="font-body text-emerald-200/60 text-base mb-10 max-w-md mx-auto">
              Join thousands of residents already using GreenCycle to manage
              their waste pickups.
            </p>
          </Reveal>
          <Reveal delay={200}>
            <Link
              to={user ? heroCTA[0].to : "/request-pickup"}
              className="font-body inline-flex items-center gap-2 bg-emerald-600 text-white font-semibold px-8 py-4 rounded-full hover:bg-emerald-500 hover:scale-[1.03] transition-all duration-200 shadow-lg shadow-emerald-900/40"
            >
              Get Started
              <Icon.ArrowRight className="w-4 h-4" />
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
