import { motion } from 'motion/react';
import { HomepageSection } from '../../types';
import { Check } from 'lucide-react';

export function Pricing({ section }: { section: HomepageSection }) {
  let plans = [];
  try {
    plans = section.content ? JSON.parse(section.content) : [];
  } catch (e) {
    console.error('Failed to parse pricing content', e);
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
        <div className={`grid grid-cols-1 md:grid-cols-${section.gridColumns || 3} gap-8`}>
          {plans.map((plan: any, index: number) => (
            <div
              key={index}
              className={`p-8 rounded-3xl border-2 transition-all ${
                plan.isPopular ? 'border-amber-500 shadow-xl scale-105 bg-white' : 'border-gray-100 bg-gray-50'
              }`}
            >
              {plan.isPopular && (
                <span className="bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">
                  Most Popular
                </span>
              )}
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
              <div className="flex items-baseline mb-6">
                <span className="text-4xl font-extrabold text-gray-900">₹{plan.price}</span>
                <span className="text-gray-500 ml-2">/{plan.period}</span>
              </div>
              <ul className="space-y-4 mb-8">
                {plan.features.map((feature: string, i: number) => (
                  <li key={i} className="flex items-center text-gray-600">
                    <Check className="w-5 h-5 text-green-500 mr-3 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                className={`w-full py-4 rounded-xl font-bold transition-colors ${
                  plan.isPopular ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'bg-gray-900 hover:bg-gray-800 text-white'
                }`}
              >
                {plan.ctaText || 'Get Started'}
              </button>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
