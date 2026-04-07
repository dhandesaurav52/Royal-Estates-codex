import { Ad } from '../../types';
import { PropertyImageSlideshow } from '../PropertyImageSlideshow';
import { motion } from 'motion/react';

export function AdsBanner({ ad, isContained }: { ad: Ad, isContained?: boolean }) {
  const images = ad.images && ad.images.length > 0 ? ad.images : (ad.imageUrl ? [ad.imageUrl] : []);

  if (images.length === 0) return null;

  const animationVariants = {
    none: { opacity: 1, y: 0, scale: 1 },
    fade: { opacity: 0, transition: { duration: 0.8 } },
    slide: { opacity: 0, y: 50, transition: { duration: 0.8 } },
    zoom: { opacity: 0, scale: 0.9, transition: { duration: 0.8 } },
    rotate: { opacity: 0, rotate: -5, scale: 0.95, transition: { duration: 0.8 } }
  };

  const selectedVariant = ad.animation || 'fade';

  return (
    <motion.div 
      initial={selectedVariant === 'none' ? animationVariants.none : animationVariants[selectedVariant]}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      className={isContained ? "w-full" : "max-w-7xl mx-auto px-4 py-8"}
    >
      <a
        href={ad.redirectUrl || '#'}
        className={`block relative overflow-hidden group shadow-lg transition-all duration-300 hover:shadow-2xl`}
        style={{ 
          borderRadius: ad.borderRadius || '1rem',
          height: ad.height || 'auto',
          aspectRatio: ad.height === 'auto' ? (isContained ? '16/9' : '21/9') : 'auto',
          backgroundColor: ad.backgroundColor || '#ffffff'
        }}
      >
        <PropertyImageSlideshow 
          images={images} 
          title={ad.title || 'Advertisement'} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          transitionType={ad.carouselAnimation}
        />
        {ad.title && (
          <div 
            className={`absolute inset-0 bg-black/20 flex items-center p-8 transition-opacity ${
              ad.textAlign === 'left' ? 'justify-start' : 
              ad.textAlign === 'right' ? 'justify-end' : 
              'justify-center'
            }`}
          >
            <span 
              className="px-8 py-3 rounded-full font-bold shadow-2xl backdrop-blur-md transform group-hover:scale-110 transition-transform"
              style={{ 
                backgroundColor: ad.backgroundColor ? `${ad.backgroundColor}cc` : 'rgba(255, 255, 255, 0.9)',
                color: ad.textColor || '#111827'
              }}
            >
              {ad.title}
            </span>
          </div>
        )}
      </a>
    </motion.div>
  );
}
