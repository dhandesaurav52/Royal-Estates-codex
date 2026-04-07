import { motion } from 'motion/react';
import { HomepageSection } from '../../types';

export function Footer({ section }: { section: HomepageSection }) {
  let links = [];
  try {
    links = section.content ? JSON.parse(section.content) : [];
  } catch (e) {
    console.error('Failed to parse footer content', e);
  }

  const animationVariants = {
    none: { opacity: 1, y: 0, scale: 1 },
    fade: { opacity: 0, transition: { duration: 0.8 } },
    slide: { opacity: 0, y: 50, transition: { duration: 0.8 } },
    zoom: { opacity: 0, scale: 0.9, transition: { duration: 0.8 } },
    rotate: { opacity: 0, rotate: -5, scale: 0.95, transition: { duration: 0.8 } }
  };

  const selectedVariant = section.animation || 'none';

  return (
    <footer 
      className="overflow-hidden"
      style={{ 
        backgroundColor: section.backgroundColor || '#111827',
        paddingTop: section.paddingTop || '4rem',
        paddingBottom: section.paddingBottom || '4rem',
        borderRadius: section.borderRadius || '0px'
      }}
    >
      <motion.div 
        initial={selectedVariant === 'none' ? animationVariants.none : animationVariants[selectedVariant]}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div 
            className={`col-span-1 md:col-span-2 ${
              section.textAlign === 'left' ? 'text-left' : 
              section.textAlign === 'right' ? 'text-right' : 
              'text-left'
            }`}
          >
            <h3 
              className={`text-2xl font-bold mb-6 ${section.titleFont || 'font-sans'}`}
              style={{ color: section.titleColor || '#ffffff' }}
            >
              {section.title}
            </h3>
            <p 
              className={`max-w-sm leading-relaxed ${section.subtitleFont || 'font-sans'}`}
              style={{ color: section.subtitleColor || '#9ca3af' }}
            >
              {section.subtitle}
            </p>
          </div>
          {links.map((group: any, index: number) => (
            <div key={index}>
              <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">{group.title}</h4>
              <ul className="space-y-4">
                {group.items.map((item: any, i: number) => (
                  <li key={i}>
                    <a href={item.link} className="hover:text-amber-500 transition-colors">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="pt-8 border-t border-gray-800 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Royal Estates. All rights reserved.</p>
        </div>
      </motion.div>
    </footer>
  );
}
