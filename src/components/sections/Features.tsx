import { motion } from 'motion/react';
import { HomepageSection } from '../../types';
import { CheckCircle2 } from 'lucide-react';

export function Features({ section }: { section: HomepageSection }) {
  let features = [];
  try {
    features = section.content ? JSON.parse(section.content) : [];
  } catch (e) {
    console.error('Failed to parse features content', e);
  }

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
      className={`overflow-hidden ${section.containerType === 'contained' ? 'max-w-7xl mx-auto my-8 shadow-sm border border-gray-100' : ''}`}
      style={{ 
        backgroundColor: section.backgroundColor || '#ffffff',
        paddingTop: section.paddingTop || '6rem',
        paddingBottom: section.paddingBottom || '6rem',
        borderRadius: section.borderRadius || (section.containerType === 'contained' ? '2rem' : '0px')
      }}
    >
      <motion.div 
        initial={selectedVariant === 'none' ? animationVariants.none : animationVariants[selectedVariant]}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div 
          className={`mb-16 ${
            section.textAlign === 'left' ? 'text-left' : 
            section.textAlign === 'right' ? 'text-right' : 
            'text-center'
          }`}
        >
          <h2 
            className={`text-3xl md:text-4xl font-bold mb-4 ${section.titleFont || 'font-sans'}`}
            style={{ color: section.titleColor || '#111827' }}
          >
            {section.title}
          </h2>
          <p 
            className={`text-lg max-w-2xl ${section.textAlign === 'center' ? 'mx-auto' : ''} ${section.subtitleFont || 'font-sans'}`}
            style={{ color: section.subtitleColor || '#4b5563' }}
          >
            {section.subtitle}
          </p>
        </div>
        <div className={`grid grid-cols-1 md:grid-cols-${section.gridColumns || 3} gap-12`}>
          {features.map((feature: any, index: number) => (
            <div
              key={index}
              className="p-8 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-6">
                <CheckCircle2 className="text-amber-600 w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
