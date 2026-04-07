import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, getDoc, getDocs } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { Property, Favorite } from '../types';
import { Building2, MapPin, IndianRupee, Search, Filter, SlidersHorizontal, X, Check, Ruler, Bed, Bath, Video, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Header from '../components/Header';
import { PropertyImageSlideshow } from '../components/PropertyImageSlideshow';
import FavoriteButton from '../components/FavoriteButton';
import { useNavigate } from 'react-router-dom';
import ChatWindow from '../components/ChatWindow';

export default function FavoritesPage() {
  const [favoriteProperties, setFavoriteProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [showChat, setShowChat] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        navigate('/login');
        return;
      }

      const favsRef = collection(db, 'users', user.uid, 'favorites');
      const unsubscribeFavs = onSnapshot(favsRef, async (snapshot) => {
        const propertyIds = snapshot.docs.map(doc => doc.data().propertyId);
        
        if (propertyIds.length === 0) {
          setFavoriteProperties([]);
          setLoading(false);
          return;
        }

        // Fetch property details for each favorited ID
        // Note: Firestore 'in' query is limited to 10-30 items depending on version.
        // For simplicity and to handle more, we'll fetch them individually or in chunks.
        try {
          const propertyPromises = propertyIds.map(id => getDoc(doc(db, 'properties', id)));
          const propertySnaps = await Promise.all(propertyPromises);
          const props = propertySnaps
            .filter(snap => snap.exists())
            .map(snap => ({ id: snap.id, ...snap.data() } as Property));
          
          setFavoriteProperties(props);
        } catch (error) {
          console.error("Error fetching favorite properties:", error);
        } finally {
          setLoading(false);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}/favorites`);
        setLoading(false);
      });

      return () => unsubscribeFavs();
    });

    return () => unsubscribeAuth();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
            <div>
              <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-4 tracking-tighter">
                My <span className="text-red-500">Favorites</span>
              </h1>
              <p className="text-lg text-gray-500 font-medium">
                Properties you've saved for later.
              </p>
            </div>
            <div className="flex items-center gap-3 px-6 py-3 bg-white rounded-2xl shadow-sm border border-gray-100">
              <Heart className="w-5 h-5 text-red-500 fill-current" />
              <span className="text-lg font-black text-gray-900">{favoriteProperties.length} Saved</span>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : favoriteProperties.length === 0 ? (
            <div className="py-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-gray-100">
              <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center text-gray-300 mx-auto mb-6">
                <Heart className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No favorites yet</h3>
              <p className="text-gray-500 mb-8">Start exploring and save properties you like!</p>
              <button 
                onClick={() => navigate('/properties')}
                className="px-8 py-4 bg-amber-500 text-white rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20"
              >
                Browse Properties
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <AnimatePresence mode="popLayout">
                {favoriteProperties.map((prop) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    key={prop.id}
                    onClick={() => {
                      setSelectedProperty(prop);
                      setShowChat(true);
                    }}
                    className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all group cursor-pointer"
                  >
                    <div className="relative h-64 bg-gray-100 overflow-hidden">
                      <PropertyImageSlideshow 
                        images={prop.images} 
                        title={prop.title} 
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute top-4 left-4 flex gap-2 z-20">
                        <span className="px-3 py-1 bg-white/90 backdrop-blur-md text-gray-900 text-xs font-bold rounded-full shadow-sm uppercase tracking-wider">
                          {prop.type}
                        </span>
                        <span className={`px-3 py-1 backdrop-blur-md text-white text-xs font-bold rounded-full shadow-sm uppercase tracking-wider ${
                          prop.category === 'Rent' ? 'bg-blue-500/80' : 'bg-green-500/80'
                        }`}>
                          For {prop.category}
                        </span>
                      </div>
                      <div className="absolute top-4 right-4 z-20">
                        <FavoriteButton propertyId={prop.id} />
                      </div>
                    </div>
                    
                    <div className="p-6 md:p-8">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-amber-600 text-xs font-bold">
                          <MapPin className="w-3.5 h-3.5" />
                          {prop.location}
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-amber-500 transition-colors">
                        {prop.title}
                      </h3>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                        <div className="flex items-center text-xl font-black text-gray-900">
                          <IndianRupee className="w-5 h-5" />
                          {prop.price.toLocaleString('en-IN')}
                          {prop.category === 'Rent' && <span className="text-xs ml-1 text-gray-400">/mo</span>}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      <AnimatePresence>
        {showChat && selectedProperty && (
          <ChatWindow 
            property={selectedProperty} 
            onClose={() => {
              setShowChat(false);
              setSelectedProperty(null);
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
