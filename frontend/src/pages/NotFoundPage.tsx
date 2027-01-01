import {Compass} from 'lucide-react';
import {Link} from 'react-router-dom';
import {Container} from '@/src/components/ui/Container';
import {EmptyState} from '@/src/components/ui/EmptyState';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <section className="bg-[#f6f8f4] py-24">
      <Container>
        <EmptyState
          icon={Compass}
          title="Page not found"
          description="The page you requested does not exist on Santheza yet. Return to the homepage or explore active GCEM listings."
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/"
                className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#0e1a16] px-5 text-sm font-medium text-[#f4f1ea] hover:bg-[#14533c]"
              >
                Go Home
              </Link>
              <Link
                to="/explore"
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-[#cfc9bc] bg-white px-5 text-sm font-medium text-[#0e1a16] hover:bg-[#ebe7de]"
              >
                Explore Marketplace
              </Link>
            </div>
          }
        />
      </Container>
    </section>
  );
}
