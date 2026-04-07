import { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { HomepageSection, Ad, UserProfile } from '../types';
import { SectionRenderer, AdRenderer } from '../components/SectionRenderer';
import { motion, AnimatePresence } from 'motion/react';
import Header from '../components/Header';
import { Building2, ArrowRight, Sparkles, ShieldAlert, Clock, CheckCircle2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';

export default function HomePage() {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showBanner, setShowBanner] = useState(true);

  useEffect(() => {
    const dismissed = localStorage.getItem('dismissed_verification_banner');
    if (dismissed) setShowBanner(false);
  }, []);

  const dismissBanner = () => {
    setShowBanner(false);
    localStorage.setItem('dismissed_verification_banner', 'true');
  };

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUserProfile(userSnap.data() as UserProfile);
        }
      } else {
        setUserProfile(null);
      }
    });

    const sectionsQuery = query(
      collection(db, 'homepage_sections'),
      where('isActive', '==', true),
      orderBy('order', 'asc')
    );

    const adsQuery = query(
      collection(db, 'ads'),
      where('isActive', '==', true)
    );

    const unsubscribeSections = onSnapshot(sectionsQuery, (snapshot) => {
      const sectionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as HomepageSection[];
      setSections(sectionsData);
      setLoading(false);
    }, (error) => {
      console.error('Firestore Error in sections:', error);
      // If index is missing, we might want to fallback to a simpler query or just show the error
      handleFirestoreError(error, OperationType.GET, 'homepage_sections');
      setLoading(false);
    });

    const unsubscribeAds = onSnapshot(adsQuery, (snapshot) => {
      const adsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Ad[];
      setAds(adsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'ads');
    });

    return () => {
      unsubscribeAuth();
      unsubscribeSections();
      unsubscribeAds();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="pt-20">
        {/* Verification Status Banner for Sellers */}
        {userProfile?.role === 'seller' && showBanner && (
          <div className="max-w-7xl mx-auto px-4 mt-6 relative group">
            {!userProfile.isVerifiedSeller ? (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex items-center gap-4 shadow-sm"
              >
                <div className="w-10 h-10 bg-amber-500/10 rounded-full flex items-center justify-center text-amber-600 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-amber-900">Account Verification Pending</h3>
                  <p className="text-sm text-amber-700">Our admin team is reviewing your business details. You'll be able to list properties once verified.</p>
                </div>
                <div className="hidden md:flex items-center gap-4">
                  <span className="px-3 py-1 bg-amber-500 text-white text-xs font-bold rounded-full uppercase tracking-wider">In Review</span>
                  <button 
                    onClick={dismissBanner}
                    className="p-2 hover:bg-amber-100 rounded-xl text-amber-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-green-50 border border-green-100 p-4 rounded-2xl flex items-center gap-4 shadow-sm"
              >
                <div className="w-10 h-10 bg-green-500/10 rounded-full flex items-center justify-center text-green-600 shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-green-900">Verified Seller Account</h3>
                  <p className="text-sm text-green-700">Your account is active! You can now start adding properties and connecting with buyers.</p>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    to="/seller/dashboard"
                    className="px-4 py-2 bg-green-500 text-white text-sm font-bold rounded-xl hover:bg-green-600 transition-colors shadow-lg shadow-green-500/20"
                  >
                    Go to Dashboard
                  </Link>
                  <button 
                    onClick={dismissBanner}
                    className="p-2 hover:bg-green-100 rounded-xl text-green-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        )}

        <div className="my-8 md:my-12">
          <AdRenderer ads={ads} position="top" />
        </div>

        {sections.length === 0 && ads.length === 0 ? (
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="relative overflow-hidden bg-gray-900 rounded-[2rem] md:rounded-[3rem] p-8 md:p-24 text-center">
              <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500 blur-[120px] rounded-full" />
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 text-amber-500 rounded-full mb-8 border border-amber-500/20">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm font-bold uppercase tracking-wider">Coming Soon</span>
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-6 md:mb-8 tracking-tight leading-tight">
                  The Future of <span className="text-amber-500">Luxury Living</span>
                </h1>
                
                <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-8 md:mb-12 leading-relaxed">
                  We're currently building a world-class real estate experience. 
                  Our admin team is busy curating the finest properties for you.
                </p>

                {userProfile?.role === 'admin' && (
                  <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-3xl mb-12 max-w-lg mx-auto">
                    <p className="text-amber-500 font-bold mb-4">Admin Tip: No active sections found.</p>
                    <Link
                      to="/admin/homepage"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-all"
                    >
                      Go to Homepage Builder
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                  {!userProfile && (
                    <Link
                      to="/login"
                      className="group flex items-center gap-3 px-8 py-4 bg-amber-500 text-white rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-xl shadow-amber-500/20 hover:shadow-amber-500/40"
                    >
                      Get Started
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  )}
                </div>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mt-12 md:mt-20">
              {[
                { title: 'Verified Listings', desc: 'Every property is manually checked for authenticity.' },
                { title: 'Detailed Tours', desc: 'Explore high-quality images and video tours of every space.' },
                { title: 'Easy Appointments', desc: 'Book physical visits directly with verified sellers.' }
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="p-8 bg-gray-50 rounded-3xl border border-gray-100"
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {sections.filter(s => s.type !== 'footer').map((section, index) => (
                <div key={section.id}>
                  <SectionRenderer section={section} />
                  {index === 0 && (
                    <div className="my-8 md:my-12">
                      <AdRenderer ads={ads} position="mid" />
                    </div>
                  )}
                </div>
              ))}
              
              <div className="my-8 md:my-12">
                <AdRenderer ads={ads} position="bottom" />
              </div>
              
              {sections.filter(s => s.type === 'footer').map((section) => (
                <SectionRenderer key={section.id} section={section} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </main>
    </div>
  );
}
