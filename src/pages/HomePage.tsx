import {CampusDiscoverySection} from '@/src/components/home/CampusDiscoverySection';
import {CategoriesSection} from '@/src/components/home/CategoriesSection';
import {FeaturedSection} from '@/src/components/home/FeaturedSection';
import {HeroSection} from '@/src/components/home/HeroSection';
import {HowItWorksSection} from '@/src/components/home/HowItWorksSection';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';

export function HomePage() {
  useDocumentTitle();

  return (
    <>
      <HeroSection />
      <FeaturedSection />
      <CategoriesSection />
      <CampusDiscoverySection />
      <HowItWorksSection />
    </>
  );
}
