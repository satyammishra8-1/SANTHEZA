import {HeroSection} from '@/src/components/home/HeroSection';
import {PrinciplesSection} from '@/src/components/home/PrinciplesSection';
import {StructureSection} from '@/src/components/home/StructureSection';

export function HomePage() {
  return (
    <>
      <HeroSection />
      <StructureSection />
      <PrinciplesSection />
    </>
  );
}
