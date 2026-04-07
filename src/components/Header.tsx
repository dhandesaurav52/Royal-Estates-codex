import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, LogIn, UserPlus, User, LogOut, Settings, LayoutDashboard, ShieldCheck, Menu, X as CloseIcon, Heart } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export default function Header() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      if (authUser) {
        const userRef = doc(db, 'users', authUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setProfile(userSnap.data() as UserProfile);
        }
      } else {
        setProfile(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await auth.signOut();
    setShowMenu(false);
    navigate('/login');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
            <Building2 className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">Royal Estates</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-sm font-medium text-gray-600 hover:text-amber-500 transition-colors">Home</Link>
          <Link to="/properties" className="text-sm font-medium text-gray-600 hover:text-amber-500 transition-colors">Properties</Link>
          <Link to="/rent" className="text-sm font-medium text-gray-600 hover:text-amber-500 transition-colors">Rent</Link>
          <Link to="/about" className="text-sm font-medium text-gray-600 hover:text-amber-500 transition-colors">About</Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button 
            onClick={() => setShowMobileNav(true)}
            className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>

          {!user ? (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/login"
                className="items-center gap-2 px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50 rounded-xl transition-colors flex"
              >
                <LogIn className="w-4 h-4" />
                Login
              </Link>
              <Link
                to="/login"
                className="items-center gap-2 px-6 py-2.5 text-sm font-bold bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40 flex"
              >
                <UserPlus className="w-4 h-4" />
                Sign Up
              </Link>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-3 p-1.5 pr-4 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all border border-gray-100"
              >
                <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white font-bold">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" className="w-full h-full rounded-xl object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    (user.displayName || user.email)?.[0].toUpperCase()
                  )}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-bold text-gray-900 leading-none mb-1">
                    {user.displayName || 'User'}
                  </p>
                  <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider leading-none">
                    {profile?.role || 'Member'}
                  </p>
                </div>
              </button>

              <AnimatePresence>
                {showMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-64 bg-white rounded-[2rem] shadow-2xl border border-gray-100 py-3 z-20"
                    >
                      <div className="px-6 py-4 border-b border-gray-50 mb-2">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Account</p>
                        <p className="text-sm font-bold text-gray-900 truncate">{user.email}</p>
                      </div>

                      <div className="px-2 space-y-1">
                        <Link
                          to="/profile"
                          onClick={() => setShowMenu(false)}
                          className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all font-bold"
                        >
                          <User className="w-5 h-5" />
                          My Profile
                        </Link>

                        <Link
                          to="/buyer/dashboard"
                          onClick={() => setShowMenu(false)}
                          className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all font-bold"
                        >
                          <LayoutDashboard className="w-5 h-5" />
                          My Dashboard
                        </Link>

                        <Link
                          to="/favorites"
                          onClick={() => setShowMenu(false)}
                          className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all font-bold"
                        >
                          <Heart className="w-5 h-5" />
                          My Favorites
                        </Link>
                        
                        {profile?.role === 'seller' && (
                          <Link
                            to="/seller/dashboard"
                            onClick={() => setShowMenu(false)}
                            className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all font-bold"
                          >
                            <LayoutDashboard className="w-5 h-5" />
                            Seller Dashboard
                          </Link>
                        )}

                        {profile?.role === 'user' && (
                          <Link
                            to="/login"
                            onClick={() => setShowMenu(false)}
                            className="flex items-center gap-3 px-4 py-3 text-amber-600 hover:bg-amber-50 rounded-xl transition-all font-bold"
                          >
                            <ShieldCheck className="w-5 h-5" />
                            Become a Seller
                          </Link>
                        )}

                        {profile?.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setShowMenu(false)}
                            className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all font-bold"
                          >
                            <ShieldCheck className="w-5 h-5" />
                            Admin Panel
                          </Link>
                        )}

                        <Link
                          to="/profile#settings"
                          onClick={() => setShowMenu(false)}
                          className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all font-bold"
                        >
                          <Settings className="w-5 h-5" />
                          Settings
                        </Link>
                      </div>

                      <div className="px-2 mt-2 pt-2 border-t border-gray-50">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all font-bold"
                        >
                          <LogOut className="w-5 h-5" />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation Sidebar */}
      <AnimatePresence>
        {showMobileNav && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileNav(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-[85%] max-w-[320px] bg-white z-[70] md:hidden shadow-2xl flex flex-col h-full"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-white">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-gray-900">Royal Estates</span>
                </div>
                <button 
                  onClick={() => setShowMobileNav(false)}
                  className="p-2 text-gray-400 hover:text-gray-900 transition-colors"
                >
                  <CloseIcon className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-white">
                <Link
                  to="/"
                  onClick={() => setShowMobileNav(false)}
                  className="flex items-center gap-3 px-4 py-4 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-2xl transition-all font-bold"
                >
                  Home
                </Link>
                <Link
                  to="/properties"
                  onClick={() => setShowMobileNav(false)}
                  className="flex items-center gap-3 px-4 py-4 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-2xl transition-all font-bold"
                >
                  Properties
                </Link>
                <Link
                  to="/rent"
                  onClick={() => setShowMobileNav(false)}
                  className="flex items-center gap-3 px-4 py-4 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-2xl transition-all font-bold"
                >
                  Rent
                </Link>
                <Link
                  to="/about"
                  onClick={() => setShowMobileNav(false)}
                  className="flex items-center gap-3 px-4 py-4 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-2xl transition-all font-bold"
                >
                  About
                </Link>

                {user && (
                  <>
                    <div className="h-px bg-gray-100 my-2" />
                    <Link
                      to="/buyer/dashboard"
                      onClick={() => setShowMobileNav(false)}
                      className="flex items-center gap-3 px-4 py-4 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-2xl transition-all font-bold"
                    >
                      My Dashboard
                    </Link>
                    <Link
                      to="/favorites"
                      onClick={() => setShowMobileNav(false)}
                      className="flex items-center gap-3 px-4 py-4 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-2xl transition-all font-bold"
                    >
                      My Favorites
                    </Link>
                    {profile?.role === 'seller' && (
                      <Link
                        to="/seller/dashboard"
                        onClick={() => setShowMobileNav(false)}
                        className="flex items-center gap-3 px-4 py-4 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-2xl transition-all font-bold"
                      >
                        Seller Dashboard
                      </Link>
                    )}
                  </>
                )}
              </div>

              {!user && (
                <div className="p-4 border-t border-gray-100 space-y-3 bg-white">
                  <Link
                    to="/login"
                    onClick={() => setShowMobileNav(false)}
                    className="flex items-center justify-center gap-2 w-full py-4 text-gray-700 font-bold hover:bg-gray-50 rounded-2xl transition-colors border border-gray-100"
                  >
                    <LogIn className="w-5 h-5" />
                    Login
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setShowMobileNav(false)}
                    className="flex items-center justify-center gap-2 w-full py-4 bg-amber-500 text-white font-bold rounded-2xl shadow-lg shadow-amber-500/20"
                  >
                    <UserPlus className="w-5 h-5" />
                    Sign Up
                  </Link>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
