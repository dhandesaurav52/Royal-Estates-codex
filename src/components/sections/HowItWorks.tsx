import { HomepageSection } from '../../types';
import { motion } from 'motion/react';
import { Search, MapPin, Key, ArrowRight } from 'lucide-react';

export function HowItWorks({ section }: { section: HomepageSection }) {
  const content = section.content ? JSON.parse(section.content) : [
    { title: 'Search Property', description: 'Browse through our extensive list of verified properties.', icon: Search },
    { title: 'Check Details', description: 'Explore high-quality images, video tours, and full property specs.', icon: Search },
    { title: 'Book Appointment', description: 'Schedule a visit to see the property in person and meet the seller.', icon: MapPin }
  ];

  const icons = [Search, Search, MapPin];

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
        className="max-w-7xl mx-auto px-4"
      >
        <div 
          className={`mb-20 ${
            section.textAlign === 'left' ? 'text-left' : 
            section.textAlign === 'right' ? 'text-right' : 
            'text-center'
          }`}
        >
          <h2 
            className={`text-4xl md:text-5xl font-bold mb-6 tracking-tight ${section.titleFont || 'font-sans'}`}
            style={{ color: section.titleColor || '#111827' }}
          >
            {section.title}
          </h2>
          {section.subtitle && (
            <p 
              className={`text-xl max-w-2xl ${section.textAlign === 'center' ? 'mx-auto' : ''} ${section.subtitleFont || 'font-sans'}`}
              style={{ color: section.subtitleColor || '#6b7280' }}
            >
              {section.subtitle}
            </p>
          )}
        </div>

        <div className={`grid grid-cols-1 md:grid-cols-${section.gridColumns || 3} gap-12 relative`}>
          {/* Connecting Line */}
          {(section.gridColumns || 3) > 1 && (
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gray-100 -translate-y-1/2 z-0" />
          )}
          
          {content.map((item: any, index: number) => {
            const Icon = icons[index] || Search;
            return (
              <div
                key={index}
                className="relative z-10 flex flex-col items-center text-center group"
              >
                <div className="w-20 h-20 bg-white border-2 border-gray-100 rounded-3xl flex items-center justify-center text-amber-500 mb-8 group-hover:border-amber-500 group-hover:scale-110 transition-all shadow-sm group-hover:shadow-xl group-hover:shadow-amber-500/10">
                  <Icon className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.description}</p>
                
                {index < content.length - 1 && (
                  <div className="md:hidden mt-8 text-gray-200">
                    <ArrowRight className="w-8 h-8 rotate-90" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
