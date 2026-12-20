import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  HandHeart,
  Layers,
  Search,
  Share2,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Modal } from '../components/Modal';
import { SnowfallCanvas } from '../components/SnowfallCanvas';
import { Reveal } from '../components/Reveal';
import { ParallaxLayer } from '../components/ParallaxLayer';
import { CountUpNumber } from '../components/CountUpNumber';
import { SplitHeading } from '../components/SplitHeading';
import { HorizontalStoryTrack } from '../components/HorizontalStoryTrack';
import { JourneyStep, StickyJourney } from '../components/StickyJourney';
import { IMAGES, SOLUTIONS_DATA, TESTIMONIALS } from '../data/mockData';
import { useStore } from '../hooks/useStore';

const HOW_IT_WORKS_STEPS: JourneyStep[] = [
  {
    step: 1,
    shortLabel: 'Identify',
    title: 'Community Need Identification',
    summary:
      'Volunteers and community representatives submit location-specific requests with family counts, required items, urgency, and supporting photos.',
    icon: ClipboardCheck,
    image: IMAGES.shelter,
    imageAlt: 'High-altitude mountain shelter assessed for winter relief needs',
  },
  {
    step: 2,
    shortLabel: 'Verify',
    title: 'Verification',
    summary:
      'WarmthLink coordinators review submitted assessments and verify organization credentials to prevent duplicate or unverified allocations.',
    icon: ShieldCheck,
    image: IMAGES.portrait,
    imageAlt: 'Field coordinator reviewing verified winter assessment records',
  },
  {
    step: 3,
    shortLabel: 'Match',
    title: 'Resource Matching',
    summary:
      'Rule-based matching compares item category, available stock, regional proximity, and urgency to suggest the best-fit NGO supplier.',
    icon: Layers,
    image: IMAGES.community,
    imageAlt: 'Winter relief community supplies prepared for regional matching',
  },
  {
    step: 4,
    shortLabel: 'Allocate',
    title: 'Allocation',
    summary:
      'NGOs approve matches, reserve quantities directly from live inventory, or trigger inter-NGO surplus transfers when shortages appear.',
    icon: Share2,
    image: IMAGES.hero,
    imageAlt: 'Warmly lit village hub coordinating winter inventory allocation',
  },
  {
    step: 5,
    shortLabel: 'Deliver',
    title: 'Delivery',
    summary:
      'Assigned volunteers pick up winter essentials and update five clear transit milestones from depot dispatch to village arrival.',
    icon: Truck,
    image: IMAGES.mountains,
    imageAlt: 'Winter mountain route connecting relief depots to remote villages',
  },
  {
    step: 6,
    shortLabel: 'Confirm',
    title: 'Confirmation',
    summary:
      'Field teams attach local delivery proof photos and community leaders confirm receipt so donors and NGOs see transparent completion.',
    icon: CheckCircle2,
    image: IMAGES.volunteers,
    imageAlt: 'Volunteers confirming winter essentials delivery with community leaders',
  },
];

const ROLE_CARDS = [
  {
    id: 'ngo',
    kicker: 'Relief operations',
    title: 'NGOs',
    attribution: 'Inventory & Sharing',
    description:
      'Manage blankets, jackets, and sweaters, verify community requests, run smart matching, and share surplus stock with neighboring teams.',
    to: '/ngo',
    icon: Building2,
  },
  {
    id: 'volunteer',
    kicker: 'Last-mile action',
    title: 'Volunteers',
    attribution: 'Field Corps',
    description:
      'Report urgent needs from mountain communities, accept pickup assignments, and update 5-stage delivery progress with photo proof.',
    to: '/volunteer',
    icon: Truck,
  },
  {
    id: 'donor',
    kicker: 'Transparent giving',
    title: 'Donors',
    attribution: 'Direct Pledges',
    description:
      'Offer winter essentials by category, quantity, and location, then follow every pledge through NGO intake to family distribution.',
    to: '/donor',
    icon: HandHeart,
  },
  {
    id: 'community',
    kicker: 'Local voice',
    title: 'Communities',
    attribution: 'Ward Councils',
    description:
      'Raise verified winter supply requests on behalf of families and elders so resources reach the households that need warmth most.',
    to: '/volunteer/report-needs',
    icon: Users,
  },
];

export default function Home() {
  const { notify, requests, inventory, ngos, volunteers } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStep, setActiveStep] = useState(0);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [activeRoleId, setActiveRoleId] = useState('ngo');
  const [selectedSolution, setSelectedSolution] = useState<
    (typeof SOLUTIONS_DATA)[number] | null
  >(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const hero = heroSectionRef.current;
    const copy = heroCopyRef.current;
    if (!hero || !copy) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      copy.style.transform = '';
      copy.style.opacity = '';
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollY = window.scrollY || 0;
      const heroHeight = hero.offsetHeight || window.innerHeight || 1;
      if (scrollY > heroHeight) return;

      const progress = Math.max(0, Math.min(1, scrollY / heroHeight));
      const mobileFactor = window.innerWidth < 768 ? 0.45 : 1;
      const driftY = progress * 34 * mobileFactor;
      const opacity = Math.max(0.2, 1 - progress * 0.9);
      copy.style.transform = `translate3d(0, ${driftY.toFixed(2)}px, 0)`;
      copy.style.opacity = opacity.toFixed(3);
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        copy.style.transform = '';
        copy.style.opacity = '';
      } else {
        schedule();
      }
    };
    motionQuery.addEventListener('change', onMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  const filteredSolutions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SOLUTIONS_DATA;
    return SOLUTIONS_DATA.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.kicker.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const totalDistributed = useMemo(
    () => inventory.reduce((sum, item) => sum + item.distributed, 0),
    [inventory]
  );

  const currentTestimonial = TESTIMONIALS[testimonialIndex];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      notify('Enter a valid email address', 'warning');
      return;
    }
    setSubscribed(true);
    setEmail('');
    notify('Added to seasonal alerts', 'success', 'Demonstration signup confirmed.');
  };

  const renderSolutionCard = (
    sol: (typeof SOLUTIONS_DATA)[number],
    aspectClass: string,
    allowWide = false
  ) => {
    if (sol.variant === 'dark-overlay') {
      return (
        <article
          key={sol.id}
          className="wl-card-lift-dark relative group overflow-hidden rounded-xl border border-white/10 hover:border-[#f59e0b]/45 bg-[#11223a] min-h-[385px] flex-1 flex flex-col justify-between shadow-lg"
        >
          <img
            src={sol.image}
            alt={sol.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-52 group-hover:scale-[1.05] transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1628]/95 via-[#0f1d32]/72 to-[#11223a]/52" />

          <div className="relative z-10 flex items-center justify-between p-5">
            <div
              aria-hidden="true"
              className="w-10 h-10 rounded-lg bg-[#f59e0b] text-[#0b1628] flex items-center justify-center shadow-sm"
            >
              <Share2 className="w-4 h-4" />
            </div>
            <span className="text-[12px] font-medium text-[#bfd7ed] tabular-nums">
              {sol.metric}
            </span>
          </div>

          <div className="relative z-10 p-6 pt-12 space-y-2.5">
            <p className="text-[12px] font-medium text-[#fcd34d]">{sol.kicker}</p>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight text-balance">
              {sol.title}
            </h3>
            <p className="text-[13.5px] leading-relaxed text-[#dce6f2]/90">
              {sol.summary}
            </p>
            <div className="pt-4 flex items-center justify-between gap-3 border-t border-white/10">
              <span className="text-[12px] text-[#bfd7ed]/80">{sol.attribution}</span>
              <button
                type="button"
                onClick={() => setSelectedSolution(sol)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white border border-white/40 rounded-md hover:bg-[#f59e0b] hover:border-[#f59e0b] hover:text-[#0b1628] transition-colors cursor-pointer whitespace-nowrap"
              >
                Learn more
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </article>
      );
    }

    const isWide = allowWide && sol.variant === 'light-wide';

    return (
      <article
        key={sol.id}
        className={`wl-card-lift bg-white rounded-xl border border-[#dce6f2] hover:border-[#f59e0b]/60 shadow-lg overflow-hidden group flex-1 flex ${
          isWide ? 'flex-col md:flex-row' : 'flex-col'
        }`}
      >
        <div
          className={`relative overflow-hidden bg-[#192d4a] shrink-0 ${
            isWide ? `w-full md:w-[46%] ${aspectClass} md:h-auto` : `w-full ${aspectClass}`
          }`}
        >
          <img
            src={sol.image}
            alt={sol.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1628]/45 via-transparent to-transparent" />
          <div
            aria-hidden="true"
            className="absolute top-4 left-4 w-9 h-9 rounded-lg bg-[#f59e0b] text-[#0b1628] flex items-center justify-center shadow-sm"
          >
            <Layers className="w-4 h-4" />
          </div>
        </div>

        <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#52657a] mb-2">
              <span className="font-medium text-[#d97706]">{sol.kicker}</span>
              <span aria-hidden="true" className="text-[#94a3b8]">
                ·
              </span>
              <span className="tabular-nums">{sol.metric}</span>
            </div>
            <h3 className="text-xl sm:text-[22px] font-bold text-[#0b1628] tracking-tight text-balance">
              {sol.title}
            </h3>
            <p className="mt-2.5 text-[14px] leading-relaxed text-[#475569]">
              {sol.summary}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#e7eef6] flex items-center justify-between gap-3">
            <span className="text-[12px] text-[#64748b]">{sol.attribution}</span>
            <button
              type="button"
              onClick={() => setSelectedSolution(sol)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer whitespace-nowrap"
            >
              Details
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <PublicLayout transparentHeader>
      {/* HERO SECTION — Snowfall-free winter village + animated canvas snowfall */}
      <section
        ref={heroSectionRef}
        className="relative min-h-[82vh] flex flex-col justify-between overflow-hidden bg-[#0b1628]"
      >
        <ParallaxLayer
          speed={0.18}
          scale={1.1}
          maxShift={64}
          className="absolute inset-0 w-full h-full"
        >
          <img
            src={IMAGES.hero}
            alt="Twilight snow-dusted village illuminated by warm amber window light"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </ParallaxLayer>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b1628]/88 via-[#0b1628]/58 to-[#0b1628]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1628] via-transparent to-[#0b1628]/55" />

        {/* Subtle warm amber lantern depth layer drifting opposite to hero photo */}
        <ParallaxLayer
          speed={-0.08}
          horizontalSpeed={0.04}
          scale={1}
          maxShift={36}
          className="hidden sm:block absolute bottom-12 right-[12%] z-[1]"
        >
          <div
            aria-hidden="true"
            className="wl-lantern-pulse w-72 h-72 rounded-full bg-[#f59e0b]/18 blur-3xl"
          />
        </ParallaxLayer>

        <SnowfallCanvas density={48} className="z-[2]" />

        <div className="relative z-10 flex-1 flex items-center max-w-6xl w-full mx-auto px-5 pt-28 pb-12">
          <div
            ref={heroCopyRef}
            className="max-w-2xl text-center md:text-left mx-auto md:mx-0 will-change-transform"
          >
            <SplitHeading
              as="h1"
              mode="hero"
              text="Bringing warmth to every community."
              staggerMs={55}
              baseDelayMs={60}
              className="text-white font-extrabold tracking-tight leading-[1.06] text-[clamp(2.35rem,5.4vw,4.15rem)] text-balance drop-shadow-sm"
            />
            <p className="wl-hero-stagger-2 mt-5 max-w-xl mx-auto md:mx-0 text-[15px] sm:text-lg leading-relaxed text-[#e7eef6]">
              Connecting people, resources and hope — one community at a time.
            </p>
            <div className="wl-hero-stagger-3 mt-8 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <a
                href="#solutions"
                className="px-7 py-3 rounded-full bg-[#f59e0b] hover:bg-[#d97706] text-[#0b1628] text-sm font-bold tracking-tight transition-colors whitespace-nowrap shadow-lg shadow-black/25"
              >
                Explore Platform
              </a>
              <Link
                to="/register"
                className="px-7 py-3 rounded-full border border-white/80 text-white text-sm font-semibold tracking-tight hover:bg-white hover:text-[#0b1628] transition-colors whitespace-nowrap"
              >
                Join WarmthLink
              </Link>
            </div>
          </div>
        </div>

        {/* Frosted navy search bar spanning lower hero edge */}
        <div className="wl-hero-stagger-4 relative z-10 max-w-6xl w-full mx-auto px-5 pb-10">
          <label htmlFor="solution-search" className="sr-only">
            Search winter relief solutions
          </label>
          <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-[#11223a]/72 backdrop-blur-md border border-white/20 focus-within:ring-2 focus-within:ring-[#f59e0b]/70 focus-within:border-[#f59e0b]/70 text-white shadow-xl transition-shadow">
            <Search className="w-4 h-4 text-[#bfd7ed] shrink-0" />
            <input
              id="solution-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search relief solutions (inventory, matching, delivery, sharing)..."
              className="w-full bg-transparent text-sm text-white placeholder:text-[#bfd7ed]/80 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-medium text-[#fcd34d] hover:text-white whitespace-nowrap cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* FIVE HUMANITARIAN SOLUTIONS — Horizontal scroll showcase on desktop, swipe rail on mobile */}
      <section
        id="solutions"
        className="bg-gradient-to-b from-[#0b1628] via-[#0c182b] to-[#0f1d32] py-16 sm:py-20 lg:py-10"
      >
        {filteredSolutions.length === 0 || searchQuery.trim() ? (
          <div className="max-w-6xl mx-auto px-5 py-6">
            <Reveal
              variant="slide-left"
              className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
            >
              <div>
                <p className="text-xs font-semibold text-[#f59e0b] mb-2">
                  Our Humanitarian Solutions
                </p>
                <SplitHeading
                  text="Coordinated relief from assessment to arrival"
                  className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight text-balance"
                />
              </div>
              <p className="text-sm text-[#bfd7ed] max-w-md">
                Purpose-built tools connecting NGOs, field volunteers, donors, and community
                representatives across winter regions.
              </p>
            </Reveal>

            {filteredSolutions.length === 0 ? (
              <div className="bg-[#11223a] border border-white/10 rounded-xl p-12 text-center shadow-lg">
                <p className="text-base font-bold text-white">
                  No solutions match “{searchQuery}”
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-4 px-6 py-2.5 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-[#0b1628] text-xs font-bold cursor-pointer"
                >
                  Show all five solutions
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {filteredSolutions.map((sol) => renderSolutionCard(sol, 'h-52'))}
              </div>
            )}
          </div>
        ) : (
          <HorizontalStoryTrack
            header={
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#f59e0b] mb-2">
                    Our Humanitarian Solutions
                  </p>
                  <SplitHeading
                    text="Coordinated relief from assessment to arrival"
                    className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-white tracking-tight text-balance"
                  />
                </div>
                <p className="hidden xl:block text-sm text-[#bfd7ed] max-w-sm">
                  Purpose-built tools connecting NGOs, field volunteers, donors, and community
                  representatives across winter regions.
                </p>
              </div>
            }
            itemLabels={SOLUTIONS_DATA.map((s) => s.id)}
            items={SOLUTIONS_DATA.map((sol) => renderSolutionCard(sol, 'h-48 lg:h-44'))}
          />
        )}
      </section>

      {/* HOW IT WORKS — 6-step connected timeline + Sticky synchronized storytelling */}
      <section
        id="how-it-works"
        className="bg-gradient-to-b from-[#0f1d32] via-[#102037] to-[#0b1628] py-16 sm:py-24 border-y border-white/10"
      >
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center max-w-2xl mx-auto">
            <Reveal variant="down">
              <p className="text-xs font-semibold text-[#f59e0b] mb-2">How It Works</p>
            </Reveal>
            <SplitHeading
              text="Six transparent steps from need to warmth"
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight"
            />
          </div>

          <Reveal delayMs={70} className="mt-12">
            {/* Step nodes connected horizontally on md+ */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-7 left-10 right-10 h-[2px] -translate-y-1/2 bg-white/20 rounded-full overflow-hidden"
              >
                <div
                  className="h-full w-full origin-left bg-gradient-to-r from-[#f59e0b] to-[#fcd34d] transition-transform duration-500 ease-out"
                  style={{
                    transform: `scaleX(${activeStep / (HOW_IT_WORKS_STEPS.length - 1)})`,
                  }}
                />
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 sm:gap-2 relative z-10">
                {HOW_IT_WORKS_STEPS.map((item, idx) => {
                  const Icon = item.icon;
                  const isActive = activeStep === idx;
                  const isPast = idx < activeStep;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className="flex flex-col items-center gap-2.5 group cursor-pointer rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f1d32]"
                    >
                      <span
                        className={`w-14 h-14 rounded-full flex items-center justify-center transition-all border ${
                          isActive
                            ? 'bg-[#f59e0b] border-[#f59e0b] text-[#0b1628] shadow-lg shadow-[#f59e0b]/30 scale-105'
                            : isPast
                            ? 'bg-[#192d4a] border-[#f59e0b]/60 text-[#fcd34d]'
                            : 'bg-white border-white text-[#11223a] group-hover:bg-[#e7eef6]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <span
                        className={`text-xs font-semibold transition-colors ${
                          isActive ? 'text-[#fcd34d]' : 'text-[#dce6f2]/85'
                        }`}
                      >
                        {item.step}. {item.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Synchronized sticky winter image + progressive storytelling cards */}
          <StickyJourney
            steps={HOW_IT_WORKS_STEPS}
            activeStep={activeStep}
            onSelectStep={setActiveStep}
          />
        </div>
      </section>

      {/* COMMUNITY VOICES & DEMO IMPACT METRICS */}
      <section
        id="about"
        className="relative bg-gradient-to-b from-[#0b1628] to-[#0e1b30] py-16 sm:py-24 overflow-x-clip"
      >
        <div
          aria-hidden="true"
          className="wl-lantern-pulse hidden lg:block pointer-events-none absolute top-16 left-[8%] w-56 h-56 rounded-full bg-[#f59e0b]/10 blur-3xl"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-5">
          <div className="text-center mb-10">
            <Reveal variant="down">
              <p className="text-xs font-semibold text-[#f59e0b] mb-2">
                Field Stories
              </p>
            </Reveal>
            <SplitHeading
              text="Community Voices"
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight"
            />
          </div>

          <Reveal variant="image-mask-up">
            <div className="flex flex-col items-center">
              <div className="relative flex items-center justify-center gap-4 sm:gap-6 w-full">
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialIndex(
                      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
                    )
                  }
                  aria-label="Previous story"
                  className="hidden sm:flex w-11 h-11 rounded-full border border-white/30 bg-[#11223a] text-white hover:bg-[#f59e0b] hover:border-[#f59e0b] hover:text-[#0b1628] items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="bg-white rounded-xl border border-[#dce6f2] shadow-2xl w-full max-w-[820px] p-6 sm:p-8 wl-card-lift">
                  <div
                    key={testimonialIndex}
                    className="wl-swap-enter flex flex-col sm:flex-row items-center gap-6 sm:gap-8"
                  >
                    <div className="w-36 h-36 sm:w-44 sm:h-44 shrink-0 rounded-lg overflow-hidden bg-[#192d4a] shadow-md">
                      <img
                        src={currentTestimonial.image}
                        alt={currentTestimonial.name}
                        referrerPolicy="no-referrer"
                        className="wl-image-swap w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 text-center sm:text-left">
                      <p className="text-[14.5px] leading-relaxed text-[#1e293b]">
                        “{currentTestimonial.quote}”
                      </p>
                      <div className="mt-5 pt-4 border-t border-[#e7eef6]">
                        <h3 className="text-base font-bold text-[#0b1628]">
                          {currentTestimonial.name}
                        </h3>
                        <p className="text-xs font-medium text-[#d97706] mt-0.5">
                          {currentTestimonial.role}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length)
                  }
                  aria-label="Next story"
                  className="hidden sm:flex w-11 h-11 rounded-full border border-white/30 bg-[#11223a] text-white hover:bg-[#f59e0b] hover:border-[#f59e0b] hover:text-[#0b1628] items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile carousel controls */}
              <div className="flex sm:hidden items-center justify-center gap-4 mt-5">
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialIndex(
                      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
                    )
                  }
                  aria-label="Previous story"
                  className="w-10 h-10 rounded-full border border-white/30 bg-[#11223a] text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs text-[#bfd7ed] tabular-nums">
                  {testimonialIndex + 1} / {TESTIMONIALS.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length)
                  }
                  aria-label="Next story"
                  className="w-10 h-10 rounded-full border border-white/30 bg-[#11223a] text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Reveal>

          {/* Real Demonstration Impact Metrics Strip */}
          <Reveal
            variant="blur"
            delayMs={80}
            className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-6 pt-10 border-t border-white/15 text-center"
          >
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                <CountUpNumber value={requests.length + 43} format />
              </p>
              <p className="mt-1.5 text-xs text-[#bfd7ed]">
                Communities Supported (Demo)
              </p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#f59e0b] tabular-nums">
                <CountUpNumber value={totalDistributed} format />
              </p>
              <p className="mt-1.5 text-xs text-[#bfd7ed]">
                Winter Essentials Distributed
              </p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                <CountUpNumber value={volunteers.length + 125} format />
              </p>
              <p className="mt-1.5 text-xs text-[#bfd7ed]">
                Active Volunteers (Demo)
              </p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                <CountUpNumber value={ngos.length + 9} format />
              </p>
              <p className="mt-1.5 text-xs text-[#bfd7ed]">
                Participating NGOs (Demo)
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHO USES WARMTHLINK — 4 role cards */}
      <section className="bg-gradient-to-b from-[#0f1d32] to-[#0b1628] py-16 sm:py-24 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-10">
            <Reveal variant="down">
              <p className="text-xs font-semibold text-[#f59e0b] mb-2">
                Platform Workspaces
              </p>
            </Reveal>
            <SplitHeading
              text="Who Uses WarmthLink"
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {ROLE_CARDS.map((card, idx) => {
              const Icon = card.icon;
              const isActive = activeRoleId === card.id;
              return (
                <Reveal
                  key={card.id}
                  variant="up"
                  delayMs={idx * 65}
                  className="flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setActiveRoleId(card.id)}
                    onMouseEnter={() => setActiveRoleId(card.id)}
                    className={`h-full rounded-xl p-6 text-center transition-all duration-200 flex flex-col items-center justify-between border cursor-pointer ${
                      isActive
                        ? 'bg-[#192d4a] border-[#f59e0b] text-white shadow-xl -translate-y-1'
                        : 'bg-white border-[#dce6f2] text-[#0b1628] hover:-translate-y-0.5'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                        isActive
                          ? 'bg-[#f59e0b] text-[#0b1628]'
                          : 'bg-[#fef3c7] text-[#d97706]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold tracking-tight">{card.title}</h3>
                    <p
                      className={`text-xs mt-1 font-medium ${
                        isActive ? 'text-[#fcd34d]' : 'text-[#64748b]'
                      }`}
                    >
                      {card.attribution}
                    </p>
                    <p
                      className={`text-[13px] mt-3 leading-relaxed ${
                        isActive ? 'text-[#dce6f2]' : 'text-[#475569]'
                      }`}
                    >
                      {card.description}
                    </p>
                  </button>
                </Reveal>
              );
            })}
          </div>

          {(() => {
            const active = ROLE_CARDS.find((r) => r.id === activeRoleId) || ROLE_CARDS[0];
            return (
              <Reveal delayMs={120}>
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl bg-[#11223a] border border-white/10 px-6 py-4 text-white">
                  <p
                    key={active.id}
                    className="wl-swap-enter text-sm text-[#e7eef6] text-center sm:text-left max-w-2xl"
                  >
                    <span className="font-bold text-[#fcd34d]">{active.title}:</span>{' '}
                    {active.description}
                  </p>
                  <Link
                    to={active.to}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-[#0b1628] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                  >
                    Open {active.title} View
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </Reveal>
            );
          })()}
        </div>
      </section>

      {/* JOIN THE MOVEMENT — Dusk mountain newsletter banner */}
      <section
        id="contact"
        className="relative overflow-hidden bg-[#0b1628] py-20 sm:py-24 border-t border-white/10"
      >
        <ParallaxLayer
          speed={0.14}
          scale={1.1}
          maxShift={56}
          className="absolute inset-0 w-full h-full"
        >
          <img
            src={IMAGES.mountains}
            alt="Panoramic snow-covered mountain peaks at dusk"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-55"
          />
        </ParallaxLayer>
        <ParallaxLayer
          speed={-0.09}
          scale={1}
          maxShift={30}
          className="hidden sm:block absolute -bottom-16 left-[18%] z-[1]"
        >
          <div
            aria-hidden="true"
            className="wl-lantern-pulse w-64 h-64 rounded-full bg-[#f59e0b]/18 blur-3xl"
          />
        </ParallaxLayer>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b1628]/92 via-[#11223a]/72 to-[#0b1628]/88" />

        <Reveal
          variant="blur"
          className="relative z-10 max-w-6xl mx-auto px-5 flex flex-col md:flex-row items-center justify-between gap-8"
        >
          <div className="text-center md:text-left text-white max-w-lg">
            <SplitHeading
              text="Join the Movement"
              className="text-3xl sm:text-4xl font-bold tracking-tight"
            />
            <p className="mt-2 text-sm sm:text-base text-[#dce6f2]">
              Be the first to respond when winter arrives across remote communities.
            </p>
          </div>

          <div className="w-full md:w-auto">
            {subscribed ? (
              <div className="px-6 py-3 rounded-md bg-[#f59e0b] text-[#0b1628] text-xs font-bold text-center">
                Thank you — demo alert subscribed
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto"
              >
                <label htmlFor="cta-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="cta-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="w-full sm:w-72 px-4 py-3 rounded-md bg-white text-sm text-[#0b1628] placeholder:text-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
                />
                <button
                  type="submit"
                  className="px-7 py-3 rounded-md bg-[#f59e0b] hover:bg-[#d97706] text-[#0b1628] text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </section>

      {/* Solution Detail Modal */}
      <Modal
        open={Boolean(selectedSolution)}
        onClose={() => setSelectedSolution(null)}
        title={selectedSolution?.title || ''}
        subtitle={selectedSolution?.kicker}
      >
        {selectedSolution && (
          <div className="space-y-4">
            <img
              src={selectedSolution.image}
              alt={selectedSolution.title}
              referrerPolicy="no-referrer"
              className="w-full h-48 object-cover rounded-lg"
            />
            <p className="text-sm text-[#334155] leading-relaxed">
              {selectedSolution.summary}
            </p>
            <div className="pt-3 flex flex-wrap items-center justify-end gap-3 border-t border-[#e7eef6]">
              <button
                type="button"
                onClick={() => setSelectedSolution(null)}
                className="px-4 py-2 text-xs font-medium text-[#52657a] hover:text-[#0b1628] cursor-pointer"
              >
                Close
              </button>
              <Link
                to="/ngo"
                onClick={() => setSelectedSolution(null)}
                className="px-5 py-2.5 bg-[#11223a] text-white text-xs font-semibold rounded-md hover:bg-[#192d4a] transition-colors"
              >
                Explore in NGO Dashboard
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </PublicLayout>
  );
}
