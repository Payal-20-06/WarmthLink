import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  Star,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Modal } from '../components/Modal';
import { IMAGES, SOLUTIONS_DATA, TESTIMONIALS } from '../data/mockData';
import { useStore } from '../hooks/useStore';

const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: 'Community Need Identification',
    summary:
      'Volunteers and community representatives submit location-specific requests with family counts, required items, urgency, and supporting photos.',
  },
  {
    step: 2,
    title: 'Verification',
    summary:
      'WarmthLink coordinators review submitted assessments and verify organization credentials to prevent duplicate or unverified allocations.',
  },
  {
    step: 3,
    title: 'Resource Matching',
    summary:
      'Rule-based matching compares item category, available stock, regional proximity, and urgency to suggest the best-fit NGO supplier.',
  },
  {
    step: 4,
    title: 'Allocation',
    summary:
      'NGOs approve matches, reserve quantities directly from live inventory, or trigger inter-NGO surplus transfers when shortages appear.',
  },
  {
    step: 5,
    title: 'Delivery',
    summary:
      'Assigned volunteers pick up winter essentials and update five clear transit milestones from depot dispatch to village arrival.',
  },
  {
    step: 6,
    title: 'Confirmation',
    summary:
      'Field teams attach local delivery proof photos and community leaders confirm receipt so donors and NGOs see transparent completion.',
  },
];

const ROLE_CARDS = [
  {
    id: 'ngo',
    kicker: 'relief operations',
    title: 'NGOs',
    attribution: 'by Inventory & Sharing',
    description:
      'Manage blankets, jackets, and sweaters, verify community requests, run smart matching, and share surplus stock with neighboring teams.',
    to: '/ngo',
  },
  {
    id: 'volunteer',
    kicker: 'last-mile action',
    title: 'Volunteers',
    attribution: 'by Field Corps',
    description:
      'Report urgent needs from mountain communities, accept pickup assignments, and update 5-stage delivery progress with photo proof.',
    to: '/volunteer',
  },
  {
    id: 'donor',
    kicker: 'transparent giving',
    title: 'Donors',
    attribution: 'by Direct Pledges',
    description:
      'Offer winter essentials by category, quantity, and location, then follow every pledge through NGO intake to family distribution.',
    to: '/donor',
  },
  {
    id: 'community',
    kicker: 'local voice',
    title: 'Communities',
    attribution: 'by Ward Councils',
    description:
      'Raise verified winter supply requests on behalf of families and elders so resources reach the households that need warmth most.',
    to: '/volunteer/report-needs',
  },
];

export default function Home() {
  const { notify, requests, inventory, ngos, volunteers } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStep, setActiveStep] = useState(0);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [activeRoleId, setActiveRoleId] = useState('donor');
  const [selectedSolution, setSelectedSolution] = useState<
    (typeof SOLUTIONS_DATA)[number] | null
  >(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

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
  const currentStep = HOW_IT_WORKS_STEPS[activeStep];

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
    aspectClass: string
  ) => {
    if (sol.variant === 'dark-overlay') {
      return (
        <article
          key={sol.id}
          className="relative group overflow-hidden shadow-xl bg-[#1b2638] min-h-[390px] flex flex-col justify-center items-center text-center px-8 py-12"
        >
          <img
            src={sol.image}
            alt={sol.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#2b3f54]/70 via-[#1d2b3c]/75 to-[#162233]/90" />

          {/* Mint-aqua corner bookmark tab matching reference */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 w-10 h-11 bg-[#7be4e2] flex items-center justify-center rounded-br-[6px]"
          >
            <Star className="w-4 h-4 fill-[#1b2638] text-[#1b2638]" />
          </div>

          <div className="relative z-10 max-w-xs space-y-3">
            <p className="text-xs font-serif italic text-white/85">{sol.kicker}</p>
            <h3 className="text-2xl font-bold text-white tracking-tight text-balance">
              {sol.title}
            </h3>
            <p className="text-[13px] leading-relaxed text-white/80 pt-1">
              {sol.summary}
            </p>
            <div className="pt-5">
              <button
                type="button"
                onClick={() => setSelectedSolution(sol)}
                className="px-8 py-2 text-xs font-medium text-white border border-white/75 rounded-full hover:bg-white hover:text-[#1b2638] transition-colors cursor-pointer"
              >
                more
              </button>
            </div>
          </div>
        </article>
      );
    }

    const isWide = sol.variant === 'light-wide';

    return (
      <article
        key={sol.id}
        className="bg-white shadow-xl flex flex-col overflow-hidden group"
      >
        <div className={`w-full ${aspectClass} overflow-hidden bg-[#2c374c]`}>
          <img
            src={sol.image}
            alt={sol.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
        </div>
        <div className="flex-1 px-6 sm:px-8 pt-5 pb-6 flex flex-col justify-between">
          <div className={isWide ? 'text-center' : 'text-left'}>
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#6d8092] mb-2">
              <span className="font-serif italic">{sol.kicker}</span>
              <span className="tabular-nums">{sol.metric}</span>
            </div>
            <h3 className="text-xl sm:text-[22px] font-bold text-[#1b2638] tracking-tight text-balance">
              {sol.title}
            </h3>
            <p
              className={`mt-2.5 text-[13px] leading-relaxed text-[#4f6070] ${
                isWide ? 'max-w-md mx-auto' : ''
              }`}
            >
              {sol.summary}
            </p>
          </div>

          <div className="mt-6 pt-3 flex items-center justify-between gap-3">
            <span className="text-[11px] font-serif italic text-[#7a8b9c]">
              {sol.attribution}
            </span>
            <button
              type="button"
              onClick={() => setSelectedSolution(sol)}
              className="w-9 h-9 rounded-full bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-[10px] font-medium flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              more
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <PublicLayout transparentHeader>
      {/* HERO SECTION — Atmospheric snowy pine canopy matching uploaded reference */}
      <section className="relative min-h-[78vh] flex flex-col justify-between overflow-hidden bg-[#1e2d3f]">
        <img
          src={IMAGES.hero}
          alt="Calm misty winter sky framed by distant snow-dusted pine trees"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#162233]/40 via-[#1f3042]/20 to-[#637d91]" />

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 pt-28 pb-16">
          <div className="max-w-3xl">
            <h1 className="text-white font-extrabold tracking-tight leading-[0.98] text-[clamp(2.85rem,7vw,5.25rem)] drop-shadow-sm">
              WARMTH
            </h1>
            <p className="mt-2 sm:mt-3 text-white/90 font-light tracking-wide text-[clamp(1.25rem,2.6vw,2rem)] sm:pl-28">
              sharing warmth, changing lives
            </p>
            <p className="mt-5 max-w-xl mx-auto text-sm sm:text-[15px] leading-relaxed text-white/85">
              Connecting Resources. Delivering Warmth. A coordinated winter relief
              network uniting NGOs, volunteers, donors, and remote communities.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#solutions"
                className="px-7 py-2.5 bg-white text-[#1b2638] text-xs font-bold tracking-wide hover:bg-[#7be4e2] transition-colors whitespace-nowrap"
              >
                Explore Platform
              </a>
              <Link
                to="/register"
                className="px-7 py-2.5 border border-white/85 text-white text-xs font-semibold tracking-wide hover:bg-white hover:text-[#1b2638] transition-colors whitespace-nowrap"
              >
                Join WarmthLink
              </Link>
            </div>
          </div>
        </div>

        {/* Translucent glass search bar overlapping lower hero edge just like reference */}
        <div className="relative z-10 max-w-[1060px] w-full mx-auto px-5 pb-8">
          <label htmlFor="solution-search" className="sr-only">
            Search winter relief solutions
          </label>
          <div className="flex items-center gap-3 px-4 py-3 bg-white/15 backdrop-blur-md border border-white/25 text-white">
            <Search className="w-4 h-4 text-white/80 shrink-0" />
            <input
              id="solution-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search relief solutions (inventory, matching, delivery, sharing)..."
              className="w-full bg-transparent text-sm text-white placeholder:text-white/75 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-white/80 hover:text-white whitespace-nowrap"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* FIVE PROBLEM & SOLUTION CARDS — Exact editorial asymmetric grid on glacier slate canvas */}
      <section id="solutions" className="bg-[#637d91] pb-16 pt-2">
        <div className="max-w-[1060px] mx-auto px-5">
          {filteredSolutions.length === 0 ? (
            <div className="bg-white p-12 text-center shadow-xl">
              <p className="text-base font-bold text-[#1b2638]">
                No solutions match “{searchQuery}”
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 px-6 py-2 bg-[#1b2638] text-white text-xs font-semibold"
              >
                Show all five solutions
              </button>
            </div>
          ) : searchQuery.trim() ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSolutions.map((sol) =>
                renderSolutionCard(sol, 'h-52')
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Row 1: 1/3 narrow + 2/3 wide matching reference */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-4 flex flex-col">
                  {renderSolutionCard(SOLUTIONS_DATA[0], 'h-56')}
                </div>
                <div className="lg:col-span-8 flex flex-col">
                  {renderSolutionCard(SOLUTIONS_DATA[1], 'h-56')}
                </div>
              </div>

              {/* Row 2: dark overlay + white card + dark overlay matching reference */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {renderSolutionCard(SOLUTIONS_DATA[2], 'h-52')}
                {renderSolutionCard(SOLUTIONS_DATA[3], 'h-52')}
                {renderSolutionCard(SOLUTIONS_DATA[4], 'h-52')}
              </div>
            </div>
          )}

          {/* HOW IT WORKS — Circular button & pagination indicator echoing reference */}
          <div id="how-it-works" className="pt-16 pb-6 text-center text-white">
            <button
              type="button"
              onClick={() =>
                setActiveStep((prev) => (prev + 1) % HOW_IT_WORKS_STEPS.length)
              }
              aria-label="Next workflow step"
              className="w-11 h-11 rounded-full border border-white/60 hover:bg-white hover:text-[#1b2638] mx-auto flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="mt-2.5 text-xs font-serif italic text-white/80">
              how it works
            </p>

            {/* Step numbers */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs">
              {HOW_IT_WORKS_STEPS.map((item, idx) => (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`w-7 h-7 rounded-full transition-colors tabular-nums cursor-pointer ${
                    activeStep === idx
                      ? 'bg-white text-[#1b2638] font-bold'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {item.step}
                </button>
              ))}
            </div>

            <div className="mt-6 max-w-2xl mx-auto">
              <p className="text-lg font-bold tracking-tight">
                {currentStep.step}. {currentStep.title}
              </p>
              <p className="mt-2 text-sm text-white/85 leading-relaxed">
                {currentStep.summary}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIAL & ABOUT SECTION — White horizontal card with overlapping portrait */}
      <section id="about" className="bg-[#637d91] py-16">
        <div className="max-w-[1060px] mx-auto px-5">
          <h2 className="text-center text-3xl sm:text-[34px] font-bold text-white tracking-tight mb-12">
            Community Voices
          </h2>

          <div className="relative flex items-center justify-center gap-4 sm:gap-8">
            <button
              type="button"
              onClick={() =>
                setTestimonialIndex(
                  (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
                )
              }
              aria-label="Previous story"
              className="hidden sm:flex w-10 h-10 rounded-full border border-white/60 text-white hover:bg-white hover:text-[#1b2638] items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="relative bg-white shadow-2xl w-full max-w-[780px] p-6 sm:p-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
              <div className="w-44 h-44 sm:w-48 sm:h-48 shrink-0 sm:-my-14 sm:-ml-2 overflow-hidden shadow-lg bg-[#2c374c]">
                <img
                  src={currentTestimonial.image}
                  alt={currentTestimonial.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-xl font-bold text-[#1b2638]">
                  {currentTestimonial.name}
                </h3>
                <p className="text-xs font-serif italic text-[#6d8092] mt-0.5">
                  {currentTestimonial.role}
                </p>
                <p className="mt-4 text-[13px] leading-relaxed text-[#465768] relative pl-0 sm:pl-6">
                  <span
                    aria-hidden="true"
                    className="hidden sm:block absolute -top-2 left-0 text-4xl leading-none font-serif text-[#d5dee6]"
                  >
                    “
                  </span>
                  {currentTestimonial.quote}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length)
              }
              aria-label="Next story"
              className="hidden sm:flex w-10 h-10 rounded-full border border-white/60 text-white hover:bg-white hover:text-[#1b2638] items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Demonstration Impact Metrics strip */}
          <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6 pt-10 border-t border-white/20 text-center text-white">
            <div>
              <p className="text-3xl sm:text-4xl font-bold tabular-nums">
                {requests.length + 43}
              </p>
              <p className="mt-1.5 text-xs font-serif italic text-white/80">
                Communities Supported (Demo)
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-bold tabular-nums">
                {totalDistributed.toLocaleString()}
              </p>
              <p className="mt-1.5 text-xs font-serif italic text-white/80">
                Winter Essentials Distributed
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-bold tabular-nums">
                {volunteers.length + 125}
              </p>
              <p className="mt-1.5 text-xs font-serif italic text-white/80">
                Active Volunteers (Demo)
              </p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-bold tabular-nums">
                {ngos.length + 9}
              </p>
              <p className="mt-1.5 text-xs font-serif italic text-white/80">
                Participating NGOs (Demo)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-CARD ROLE STRIP — Directly inspired by "Popular Countries" in reference */}
      <section className="bg-[#637d91] pt-6 pb-20">
        <div className="max-w-[1060px] mx-auto px-5">
          <h2 className="text-center text-3xl sm:text-[34px] font-bold text-white tracking-tight mb-12">
            Who Uses WarmthLink
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {ROLE_CARDS.map((card) => {
              const isActive = activeRoleId === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActiveRoleId(card.id)}
                  onMouseEnter={() => setActiveRoleId(card.id)}
                  className={`text-center shadow-xl transition-transform duration-200 flex flex-col justify-between cursor-pointer ${
                    isActive
                      ? 'bg-[#2c374c] text-white -translate-y-1.5'
                      : 'bg-white text-[#1b2638] hover:-translate-y-1'
                  }`}
                >
                  <div
                    className={`w-full py-3.5 text-[11px] font-serif italic ${
                      isActive ? 'bg-white text-[#6d8092]' : 'text-[#6d8092]'
                    }`}
                  >
                    {card.kicker}
                  </div>
                  <div className="px-5 py-7 flex-1 flex items-center justify-center">
                    <span className="text-2xl font-bold tracking-tight">
                      {card.title}
                    </span>
                  </div>
                  <div
                    className={`w-full py-3.5 text-[11px] font-serif italic ${
                      isActive ? 'bg-white text-[#6d8092]' : 'text-[#7a8b9c]'
                    }`}
                  >
                    {card.attribution}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active role details */}
          {(() => {
            const active = ROLE_CARDS.find((r) => r.id === activeRoleId) || ROLE_CARDS[0];
            return (
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#1b2638]/35 border border-white/15 px-6 py-4 text-white">
                <p className="text-sm text-white/90 text-center sm:text-left max-w-2xl">
                  <span className="font-bold">{active.title}:</span>{' '}
                  {active.description}
                </p>
                <Link
                  to={active.to}
                  className="px-6 py-2 bg-white text-[#1b2638] text-xs font-bold rounded-full hover:bg-[#7be4e2] transition-colors whitespace-nowrap shrink-0"
                >
                  Open {active.title} View
                </Link>
              </div>
            );
          })()}
        </div>
      </section>

      {/* BOTTOM HORIZON CTA — Matching reference "Subscribe / be the first who knows" */}
      <section
        id="contact"
        className="relative overflow-hidden bg-[#1e2d3f] py-20 sm:py-24"
      >
        <img
          src={IMAGES.mountains}
          alt="Panoramic snow-covered mountain peaks in morning clouds"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111c2c]/85 via-[#223447]/45 to-[#637d91]/60" />

        <div className="relative z-10 max-w-[1060px] mx-auto px-5 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left text-white">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Join the Movement
            </h2>
            <p className="mt-1 text-lg font-light text-white/90 sm:pl-12">
              be the first to respond when winter arrives
            </p>
          </div>

          <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-3">
            {subscribed ? (
              <div className="px-6 py-3 bg-white text-[#1b2638] rounded-full text-xs font-bold">
                Thank you — demo alert subscribed
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto"
              >
                <label htmlFor="cta-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="cta-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full sm:w-64 px-5 py-2.5 rounded-full bg-white/15 backdrop-blur-md border border-white/40 text-sm text-white placeholder:text-white/75 focus:outline-none focus:border-white"
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-2.5 rounded-full bg-white text-[#1b2638] text-xs font-bold tracking-wide hover:bg-[#7be4e2] transition-colors whitespace-nowrap cursor-pointer"
                >
                  subscribe
                </button>
              </form>
            )}
          </div>
        </div>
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
              className="w-full h-48 object-cover rounded-sm"
            />
            <p className="text-sm text-[#3c4d5e] leading-relaxed">
              {selectedSolution.summary}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-[#ebf0f5]">
              <button
                type="button"
                onClick={() => setSelectedSolution(null)}
                className="px-4 py-2 text-xs font-medium text-[#5e7184] hover:text-[#1b2638]"
              >
                Close
              </button>
              <Link
                to="/ngo"
                onClick={() => setSelectedSolution(null)}
                className="px-5 py-2 bg-[#1b2638] text-white text-xs font-semibold rounded-sm hover:bg-[#2c3f5a]"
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
