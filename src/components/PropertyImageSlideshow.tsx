import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Building2 } from 'lucide-react';

interface PropertyImageSlideshowProps {
  images?: string[];
  title: string;
  className?: string;
  interval?: number;
  transitionType?: 'fade' | 'slide' | 'zoom' | 'rotate';
}

export function PropertyImageSlideshow({ 
  images, 
  title, 
  className = "absolute inset-0 w-full h-full object-cover",
  interval = 3000,
  transitionType = 'fade'
}: PropertyImageSlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!images || images.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, interval);

    return () => clearInterval(timer);
  }, [images, interval]);

  const variants = {
    fade: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 }
    },
    slide: {
      initial: { x: '100%', opacity: 0 },
      animate: { x: 0, opacity: 1 },
      exit: { x: '-100%', opacity: 0 }
    },
    zoom: {
      initial: { scale: 1.2, opacity: 0 },
      animate: { scale: 1, opacity: 1 },
      exit: { scale: 0.8, opacity: 0 }
    },
    rotate: {
      initial: { rotate: 90, opacity: 0, scale: 0.5 },
      animate: { rotate: 0, opacity: 1, scale: 1 },
      exit: { rotate: -90, opacity: 0, scale: 0.5 }
    }
  };

  const selectedVariant = variants[transitionType] || variants.fade;

  if (!images || images.length === 0) {
    return (
      <div className="absolute inset-0 flex items-center justify-center text-gray-300 bg-gray-50">
        <Building2 className="w-12 h-12" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      <AnimatePresence mode="popLayout">
        <motion.img
          key={currentIndex}
          initial={selectedVariant.initial}
          animate={selectedVariant.animate}
          exit={selectedVariant.exit}
          transition={{ 
            duration: 0.8, 
            ease: "easeInOut"
          }}
          src={images[currentIndex]}
          alt={`${title} - image ${currentIndex + 1}`}
          className={className}
        />
      </AnimatePresence>
      
      {images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 px-2 py-1 bg-black/20 backdrop-blur-sm rounded-full">
          {images.map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-500 ${
                i === currentIndex ? 'bg-white w-4' : 'bg-white/40 w-1'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
