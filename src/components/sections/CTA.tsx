import { motion } from 'motion/react';
import { HomepageSection } from '../../types';

export function CTA({ section }: { section: HomepageSection }) {
  const animationVariants = {
    none: { opacity: 1, y: 0, scale: 1 },
    fade: { opacity: 0, transition: { duration: 0.8 } },
    slide: { opacity: 0, y: 50, transition: { duration: 0.8 } },
    zoom: { opacity: 0, scale: 0.9, transition: { duration: 0.8 } },
    rotate: { opacity: 0, rotate: -5, scale: 0.95, transition: { duration: 0.8 } }
  };

  const selectedVariant = section.animation || 'fade';

  return (
    <section 
      className={`overflow-hidden ${section.containerType === 'contained' ? 'max-w-7xl mx-auto my-8' : ''}`}
      style={{ 
        backgroundColor: section.backgroundColor || '#f59e0b',
        paddingTop: section.paddingTop || '5rem',
        paddingBottom: section.paddingBottom || '5rem',
        borderRadius: section.borderRadius || (section.containerType === 'contained' ? '2rem' : '0px')
      }}
    >
      <motion.div 
        initial={selectedVariant === 'none' ? animationVariants.none : animationVariants[selectedVariant]}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        className={`max-w-5xl mx-auto px-4 ${
          section.textAlign === 'left' ? 'text-left' : 
          section.textAlign === 'right' ? 'text-right' : 
          'text-center'
        }`}
      >
        <h2
          className={`text-3xl md:text-5xl font-bold mb-6 ${section.titleFont || 'font-sans'}`}
          style={{ color: section.titleColor || '#ffffff' }}
        >
          {section.title}
        </h2>
        <p
          className={`text-xl mb-10 ${section.subtitleFont || 'font-sans'}`}
          style={{ color: section.subtitleColor || '#fef3c7' }}
        >
          {section.subtitle}
        </p>
        {section.ctaText && (
          <a
            href={section.ctaLink || '#'}
            className="inline-block bg-white text-amber-600 px-10 py-4 rounded-full font-bold text-lg shadow-xl hover:bg-gray-50 transition-all transform hover:scale-105"
          >
            {section.ctaText}
          </a>
        )}
      </motion.div>
    </section>
  );
}
