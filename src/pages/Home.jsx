import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CircleCheckBig,
  Clock3,
  Leaf,
  MapPin,
  Recycle,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import heroLightMode from "../assets/heroLightMode.png";

const fallbackStats = {
  pickups_completed: 10,
  active_residents: 5,
  collectors_on_duty: 1,
  on_time_rate: 90,
};

function useInView(threshold = 0.16) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        observer.unobserve(element);
      }
    }, { threshold });

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
}

function Reveal({ children, delay = 0, className = "" }) {
  const [ref, inView] = useInView();

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function Counter({ target, suffix = "" }) {
  const [ref, inView] = useInView(0.45);
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;

    let frameId;
    const startedAt = performance.now();
    const duration = 1050;

    const tick = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      setValue(Math.floor((1 - (1 - progress) ** 3) * target));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, target]);

  return <span ref={ref}>{value.toLocaleString()}{suffix}</span>;
}

function FeatureCard({ Icon, title, description, delay }) {
  return (
    <Reveal delay={delay}>
      <article className="group h-full rounded-2xl border border-emerald-950/[0.06] bg-white p-5 shadow-[0_8px_26px_rgba(11,72,48,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(11,72,48,0.11)] sm:p-6">
        <div className="mb-5 grid h-11 w-11 place-items-center rounded-full bg-emerald-50 text-emerald-600 transition duration-300 group-hover:bg-emerald-600 group-hover:text-white">
          <Icon className="h-5 w-5" strokeWidth={2.1} />
        </div>
        <h3 className="font-heading text-lg font-semibold text-[#073c2a]">{title}</h3>
        <p className="mt-2 font-body text-xs leading-5 text-slate-500">{description}</p>
      </article>
    </Reveal>
  );
}

function ProcessStep({ number, Icon, title, description, delay }) {
  return (
    <Reveal delay={delay} className="relative z-10">
      <div className="flex flex-col items-center text-center">
        <div className="relative grid h-14 w-14 place-items-center rounded-full bg-[#009a67] text-white shadow-[0_7px_15px_rgba(0,124,83,0.22)] sm:h-16 sm:w-16">
          <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.85} />
          <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full border-2 border-white bg-[#073c2a] font-body text-[0.55rem] font-bold text-white">
            {number}
          </span>
        </div>
        <h3 className="mt-4 font-body text-sm font-bold text-[#124735]">{title}</h3>
        <p className="mt-1 max-w-[176px] font-body text-[0.68rem] leading-4 text-slate-500">{description}</p>
      </div>
    </Reveal>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [communityStats, setCommunityStats] = useState(fallbackStats);

  useEffect(() => {
    let isMounted = true;

    async function loadCommunityStats() {
      try {
        const response = await fetch("/api/collections/public-summary");
        if (!response.ok) throw new Error("Unable to load community statistics.");
        const payload = await response.json();
        if (isMounted && payload?.stats) {
          setCommunityStats({ ...fallbackStats, ...payload.stats });
        }
      } catch {
        // The landing page still communicates meaningful impact while the service is unavailable.
      }
    }

    loadCommunityStats();
    return () => {
      isMounted = false;
    };
  }, []);

  const heroCTA = !user || user.role === "resident"
    ? [
        { to: "/request-pickup", label: "Request Pickup", primary: true },
        { to: "/track-request", label: "Track Request", primary: false },
      ]
    : user.role === "admin"
      ? [{ to: "/admin", label: "Go to Admin Panel", primary: true }]
      : [{ to: "/collector", label: "Go to Collector Panel", primary: true }];

  const stats = [
    { label: "Pickups Completed", target: communityStats.pickups_completed, Icon: Recycle },
    { label: "Active Residents", target: communityStats.active_residents, Icon: Users },
    { label: "Collectors On Duty", target: communityStats.collectors_on_duty, Icon: Users },
    { label: "On-Time Rate", target: communityStats.on_time_rate, suffix: "%", Icon: Clock3 },
  ];

  return (
    <div className="overflow-x-hidden bg-[#fdfefd] text-[#073c2a]">
      <section className="relative isolate bg-white px-4 pt-2 sm:px-6 sm:pt-4">
        <div
          className="relative mx-auto min-h-[500px] max-w-[1320px] overflow-hidden bg-white bg-no-repeat sm:min-h-[530px] lg:min-h-[565px]"
          style={{
            backgroundImage: `linear-gradient(90deg, #ffffff 0%, rgba(255,255,255,0.98) 30%, rgba(255,255,255,0.62) 46%, rgba(255,255,255,0.12) 61%, rgba(255,255,255,0.1) 76%, rgba(255,255,255,0.72) 91%, #ffffff 100%), url(${heroLightMode})`,
            backgroundPosition: "center, right center",
            backgroundRepeat: "no-repeat, no-repeat",
            backgroundSize: "100% 100%, auto 116%",
          }}
        >
          <div className="relative z-10 max-w-[520px] pt-12 sm:pt-16 lg:origin-top-left lg:scale-110 lg:pl-6 lg:pt-20">
            <Reveal>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/70 px-3 py-1 font-body text-[0.58rem] font-bold tracking-wide text-emerald-600 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                LIVE IN KATHMANDU
              </span>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mt-5 max-w-[460px] font-heading text-[2.65rem] font-semibold leading-[0.97] tracking-[-0.045em] text-[#063a29] sm:text-6xl">
                Keep our city<br />
                <span className="text-[#009b67]">clean and green.</span>
              </h1>
            </Reveal>

            <Reveal delay={150}>
              <p className="mt-5 max-w-[375px] font-body text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">
                A smarter way to manage waste and recycling for a cleaner, healthier tomorrow. Schedule pickups, track collection, and measure your environmental impact.
              </p>
            </Reveal>

            <Reveal delay={220}>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {heroCTA.map((cta) => (
                  <Link
                    key={cta.to}
                    to={cta.to}
                    className={`inline-flex items-center gap-2 rounded-full px-5 py-3 font-body text-xs font-bold transition duration-200 ${
                      cta.primary
                        ? "bg-[#009b67] text-white shadow-[0_8px_18px_rgba(0,143,94,0.22)] hover:bg-[#00875a] hover:shadow-[0_10px_22px_rgba(0,143,94,0.3)]"
                        : "border border-emerald-100 bg-white/90 text-[#174e3c] shadow-sm hover:border-emerald-300 hover:bg-white"
                    }`}
                  >
                    {cta.primary ? <ArrowRight className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5 text-[#009b67]" />}
                    {cta.label}
                  </Link>
                ))}
              </div>
            </Reveal>

            <Reveal delay={290}>
              <div className="mt-6 flex items-center gap-3">
                <div className="flex -space-x-2">
                  {["A", "S", "M", "K"].map((initial, index) => (
                    <span
                      key={initial}
                      className="grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-emerald-100 font-body text-[0.52rem] font-bold text-emerald-700"
                      style={{ backgroundColor: ["#f3c6a5", "#8cae87", "#ddbc92", "#6b9e8e"][index] }}
                    >
                      {initial}
                    </span>
                  ))}
                </div>
                <p className="font-body text-[0.6rem] leading-3 text-slate-500">Join thousands of residents already<br />making Kathmandu cleaner.</p>
              </div>
            </Reveal>
          </div>

        </div>
      </section>

      <section className="relative z-20 -mt-6 px-4 sm:-mt-8 sm:px-6" aria-label="GreenCycle community statistics">
        <div className="mx-auto grid max-w-[1180px] grid-cols-2 overflow-hidden rounded-2xl bg-[#064d38] px-4 py-5 shadow-[0_14px_26px_rgba(4,73,52,0.14)] sm:grid-cols-4 sm:px-7 sm:py-6">
          {stats.map(({ label, target, suffix, Icon }, index) => (
            <div key={label} className={`flex items-center justify-center gap-3 px-2 sm:gap-4 sm:px-5 ${index ? "sm:border-l sm:border-white/15" : ""}`}>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-400/15 text-emerald-200"><Icon className="h-5 w-5" /></span>
              <div>
                <p className="font-body text-xl font-bold leading-6 text-white sm:text-2xl"><Counter target={target} suffix={suffix} /></p>
                <p className="mt-1 font-body text-xs font-medium text-emerald-100/75 sm:text-sm">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#fdfefd] px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-16">
        <div className="mx-auto max-w-[1080px]">
          <Reveal>
            <p className="text-center font-body text-[0.58rem] font-bold tracking-wide text-[#009b67]">WHY GREENCYCLE</p>
          </Reveal>
          <Reveal delay={70}>
            <h2 className="mt-2 text-center font-heading text-2xl font-semibold tracking-[-0.035em] text-[#073c2a] sm:text-3xl">
              Everything you need to manage waste, <span className="italic text-[#009b67] underline decoration-emerald-200 underline-offset-4">simply.</span>
            </h2>
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
            <FeatureCard Icon={CalendarDays} title="Easy Scheduling" description="Book a pickup in under a minute — pick your waste type, weight, and preferred time slot." delay={0} />
            <FeatureCard Icon={MapPin} title="Live Tracking" description="Follow your collector's progress in real time, from confirmation to doorstep arrival." delay={80} />
            <FeatureCard Icon={ShieldCheck} title="Verified Collectors" description="Every collector is vetted and zone-assigned, so the right person always shows up." delay={160} />
            <FeatureCard Icon={Leaf} title="Real Impact" description="See your contribution to the Valley's recycling rate, pickup after pickup." delay={240} />
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[1000px]">
          <Reveal>
            <p className="text-center font-body text-[0.58rem] font-bold tracking-wide text-[#009b67]">SIMPLE PROCESS</p>
          </Reveal>
          <Reveal delay={70}>
            <h2 className="mt-2 text-center font-heading text-2xl font-semibold tracking-[-0.035em] text-[#073c2a] sm:text-3xl">How it works</h2>
          </Reveal>
          <div className="relative mt-10 grid grid-cols-2 gap-y-9 sm:mt-12 sm:grid-cols-4 sm:gap-4">
            <div className="absolute left-[12.5%] right-[12.5%] top-7 hidden border-t border-dashed border-emerald-200 sm:block" />
            <ProcessStep number="1" Icon={CalendarDays} title="Request" description="Submit your pickup details in a quick form." delay={0} />
            <ProcessStep number="2" Icon={Bell} title="Get Assigned" description="A nearby collector is matched to your request." delay={90} />
            <ProcessStep number="3" Icon={Truck} title="Track Live" description="Watch the collector's status update in real time." delay={180} />
            <ProcessStep number="4" Icon={CircleCheckBig} title="Collected" description="Your waste is collected and logged as complete." delay={270} />
          </div>
        </div>
      </section>

      <section className="px-4 pb-10 pt-4 sm:px-6 sm:pb-12">
        <div className="relative mx-auto max-w-[1180px] overflow-hidden rounded-3xl bg-[#07523d] px-7 py-10 sm:px-16 sm:py-12">
          <div className="absolute -bottom-24 -left-8 h-48 w-48 rounded-full border-[26px] border-emerald-400/10" />
          <div className="absolute -right-14 -top-16 h-52 w-52 rounded-full border-[32px] border-emerald-300/10" />
          <div className="relative flex flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">
            <div className="max-w-[510px]">
              <h2 className="font-heading text-3xl font-semibold leading-[1.08] tracking-[-0.035em] text-white sm:text-4xl">
                Ready to clean up<br />your corner of <span className="italic text-emerald-300">Kathmandu?</span>
              </h2>
              <p className="mt-3 max-w-sm font-body text-xs leading-5 text-emerald-100/75">Join thousands of residents already using GreenCycle to manage their waste pickups.</p>
            </div>
            <Link to={user ? heroCTA[0].to : "/request-pickup"} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 font-body text-xs font-bold text-[#008d61] shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-50">
              Get Started <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
