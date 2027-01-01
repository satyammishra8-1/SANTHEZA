import {ArrowRight} from 'lucide-react';
import {Link, useNavigate} from 'react-router-dom';
import {Container} from '@/src/components/ui/Container';
import {useAuth} from '@/src/context/AuthContext';

const steps = [
  {
    index: '01',
    title: 'Discover on campus',
    body: 'Browse active textbooks, electronics, hostel essentials, and free giveaways without an account.',
  },
  {
    index: '02',
    title: 'Chat & make an offer',
    body: 'Message the student seller in real time, agree on a price, and reserve the item for campus pickup.',
  },
  {
    index: '03',
    title: 'Inspect and confirm handover',
    body: 'Check the item in person, pay directly via UPI or cash with zero commission, and leave a review.',
  },
];

export function HowItWorksSection() {
  const {user} = useAuth();
  const navigate = useNavigate();

  const handleSellClick = () => {
    if (!user) {
      navigate('/login', {state: {from: '/dashboard/listings/new'}});
      return;
    }
    navigate('/dashboard/listings/new');
  };

  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-t border-[#e2e7e0] bg-white py-20 text-[#0d1712] sm:py-24"
    >
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-[#14533c]">
              Direct campus exchange
            </p>
            <h2 className="mt-2 font-display-sans text-3xl font-bold tracking-[-0.03em] text-[#07110d] sm:text-4xl [text-wrap:balance]">
              Simple handover between semesters
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
            <Link
              to="/explore"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#07110d] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#14533c]"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSellClick}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#d2d9d0] bg-white px-5 text-sm font-semibold text-[#07110d] transition-colors hover:border-[#14533c] cursor-pointer"
            >
              List an Item
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.index}
              className="rounded-2xl border border-[#e2e7e0] bg-[#f6f8f4] p-7"
            >
              <span className="font-mono text-sm font-semibold text-[#14533c] tabular-nums">
                {step.index}
              </span>
              <h3 className="mt-4 font-display-sans text-lg font-bold tracking-[-0.015em] text-[#07110d]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4e5b54]">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
