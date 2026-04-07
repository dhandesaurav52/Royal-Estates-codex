import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, setDoc, deleteDoc, onSnapshot, collection, query, where } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';

interface FavoriteButtonProps {
  propertyId: string;
  className?: string;
}

export default function FavoriteButton({ propertyId, className = "" }: FavoriteButtonProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    const favRef = doc(db, 'users', auth.currentUser.uid, 'favorites', propertyId);
    const unsubscribe = onSnapshot(favRef, (doc) => {
      setIsFavorite(doc.exists());
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${auth.currentUser?.uid}/favorites/${propertyId}`);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [propertyId]);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!auth.currentUser) {
      // Could trigger login modal here if one existed
      return;
    }

    const favRef = doc(db, 'users', auth.currentUser.uid, 'favorites', propertyId);

    try {
      if (isFavorite) {
        await deleteDoc(favRef);
      } else {
        await setDoc(favRef, {
          propertyId,
          userId: auth.currentUser.uid,
          createdAt: new Date().toISOString()
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser.uid}/favorites/${propertyId}`);
    }
  };

  if (loading && !auth.currentUser) return null;

  return (
    <button
      onClick={toggleFavorite}
      className={`p-2 rounded-xl transition-all ${
        isFavorite 
          ? 'bg-red-50 text-red-500 shadow-sm' 
          : 'bg-white/80 backdrop-blur-md text-gray-400 hover:text-red-500 shadow-lg'
      } ${className}`}
    >
      <motion.div
        animate={isFavorite ? { scale: [1, 1.2, 1] } : {}}
        transition={{ duration: 0.3 }}
      >
        <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
      </motion.div>
    </button>
  );
}
