import { HomepageSection, Ad } from '../types';
import { Hero } from './sections/Hero';
import { Features } from './sections/Features';
import { HowItWorks } from './sections/HowItWorks';
import { Testimonials } from './sections/Testimonials';
import { Pricing } from './sections/Pricing';
import { CTA } from './sections/CTA';
import { Footer } from './sections/Footer';
import { AdsBanner } from './sections/AdsBanner';

export function SectionRenderer({ section }: { section: HomepageSection }) {
  if (!section.isActive) return null;

  switch (section.type) {
    case 'hero':
      return <Hero section={section} />;
    case 'features':
      return <Features section={section} />;
    case 'how-it-works':
      return <HowItWorks section={section} />;
    case 'testimonials':
      return <Testimonials section={section} />;
    case 'pricing':
      return <Pricing section={section} />;
    case 'cta':
      return <CTA section={section} />;
    case 'footer':
      return <Footer section={section} />;
    default:
      return null;
  }
}

export function AdRenderer({ ads, position }: { ads: Ad[], position: 'top' | 'mid' | 'bottom' }) {
  const filteredAds = ads.filter(ad => ad.position === position && ad.isActive);
  if (filteredAds.length === 0) return null;

  // Group ads by container type to handle layouts better
  const containedAds = filteredAds.filter(ad => ad.containerType === 'contained');
  const fullWidthAds = filteredAds.filter(ad => ad.containerType !== 'contained');

  return (
    <div className="space-y-8">
      {fullWidthAds.map(ad => (
        <AdsBanner key={ad.id} ad={ad} />
      ))}
      
      {containedAds.length > 0 && (
        <div className="max-w-7xl mx-auto px-4">
          <div className={`grid grid-cols-1 md:grid-cols-${Math.min(containedAds.length, 3)} gap-8`}>
            {containedAds.map(ad => (
              <AdsBanner key={ad.id} ad={ad} isContained />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
