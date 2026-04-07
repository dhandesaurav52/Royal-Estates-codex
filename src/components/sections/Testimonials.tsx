import { motion } from 'motion/react';
import { HomepageSection } from '../../types';
import { Star } from 'lucide-react';

export function Testimonials({ section }: { section: HomepageSection }) {
  let testimonials = [];
  try {
    testimonials = section.content ? JSON.parse(section.content) : [];
  } catch (e) {
    console.error('Failed to parse testimonials content', e);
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
        backgroundColor: section.backgroundColor || '#f9fafb',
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
        <div className={`grid grid-cols-1 md:grid-cols-${section.gridColumns || 3} gap-8`}>
          {testimonials.map((testimonial: any, index: number) => (
            <div
              key={index}
              className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-700 italic mb-6">"{testimonial.quote}"</p>
              <div className="flex items-center">
                {testimonial.avatar && (
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.author}
                    className="w-12 h-12 rounded-full object-cover mr-4"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div>
                  <h4 className="font-bold text-gray-900">{testimonial.author}</h4>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
