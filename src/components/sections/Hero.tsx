import { motion } from 'motion/react';
import { HomepageSection } from '../../types';
import { PropertyImageSlideshow } from '../PropertyImageSlideshow';

export function Hero({ section }: { section: HomepageSection }) {
  const animationVariants = {
    none: { opacity: 1, y: 0, scale: 1 },
    fade: { opacity: 0, transition: { duration: 0.8 } },
    slide: { opacity: 0, y: 50, transition: { duration: 0.8 } },
    zoom: { opacity: 0, scale: 0.9, transition: { duration: 0.8 } },
    rotate: { opacity: 0, rotate: -5, scale: 0.95, transition: { duration: 0.8 } }
  };

  const selectedVariant = section.animation || 'slide';

  return (
    <section 
      className={`relative flex items-center justify-center overflow-hidden ${
        section.containerType === 'contained' ? 'max-w-7xl mx-auto my-8' : 'h-[80vh]'
      }`}
      style={{ 
        backgroundColor: section.backgroundColor || '#111827',
        paddingTop: section.paddingTop || (section.containerType === 'contained' ? '4rem' : '0px'),
        paddingBottom: section.paddingBottom || (section.containerType === 'contained' ? '4rem' : '0px'),
        borderRadius: section.borderRadius || (section.containerType === 'contained' ? '2rem' : '0px')
      }}
    >
      {section.images && section.images.length > 0 && (
        <div className="absolute inset-0 z-0">
          <PropertyImageSlideshow 
            images={section.images} 
            title={section.title} 
            className="w-full h-full object-cover opacity-60"
            interval={5000}
            transitionType={section.carouselAnimation}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        </div>
      )}
      <motion.div 
        initial={selectedVariant === 'none' ? animationVariants.none : animationVariants[selectedVariant]}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        className={`relative z-10 px-4 max-w-4xl mx-auto ${
          section.textAlign === 'left' ? 'text-left' : 
          section.textAlign === 'right' ? 'text-right' : 
          'text-center'
        }`}
      >
        <h1
          className={`text-5xl md:text-7xl font-bold mb-6 tracking-tight ${section.titleFont || 'font-sans'}`}
          style={{ color: section.titleColor || '#ffffff' }}
        >
          {section.title}
        </h1>
        <p
          className={`text-xl mb-10 leading-relaxed ${section.subtitleFont || 'font-sans'}`}
          style={{ color: section.subtitleColor || '#d1d5db' }}
        >
          {section.subtitle}
        </p>
        {section.ctaText && (
          <a
            href={section.ctaLink || '#'}
            className="inline-block bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-full font-semibold transition-all transform hover:scale-105 shadow-lg"
          >
            {section.ctaText}
          </a>
        )}
      </motion.div>
    </section>
  );
}
