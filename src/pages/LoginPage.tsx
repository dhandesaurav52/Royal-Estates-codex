import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  GoogleAuthProvider, 
  signInWithPopup
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Chrome, AlertCircle, CheckCircle2, ArrowLeft, Building2, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [step, setStep] = useState<'auth' | 'role' | 'seller-info' | 'pending-verification'>('auth');
  
  const [selectedRole, setSelectedRole] = useState<'user' | 'seller'>('user');
  const [tempUser, setTempUser] = useState<any>(null);
  const [sellerData, setSellerData] = useState({
    fullName: '',
    mobileNumber: '',
    businessName: '',
    businessMobileNumber: '',
    officeAddress: '',
    businessPanGstin: ''
  });

  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      // Force account selection prompt
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      const result = await signInWithPopup(auth, provider);
      await handleAuthSuccess(result.user);
    } catch (err: any) {
      console.error('Google Login error:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Login cancelled. Please try again.');
      } else {
        setError(err.message || 'Failed to login with Google');
      }
      setLoading(false);
    }
  };

  const handleAuthSuccess = async (user: any) => {
    const userRef = doc(db, 'users', user.uid);
    let userSnap;
    try {
      userSnap = await getDoc(userRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      setLoading(false);
      return;
    }

    if (userSnap?.exists()) {
      const userData = userSnap.data();
      
      // Admin check
      if (userData.role === 'admin' || user.email === 'dhandesaurav37@gmail.com') {
        if (userData.role !== 'admin' && user.email === 'dhandesaurav37@gmail.com') {
          await setDoc(userRef, { role: 'admin' }, { merge: true });
        }
        navigate('/admin');
        setLoading(false);
        return;
      }

      // Seller verification check
      if (userData.role === 'seller' && !userData.isVerifiedSeller) {
        setStep('pending-verification');
        setLoading(false);
        return;
      }

      navigate('/');
      setLoading(false);
    } else {
      setTempUser(user);
      setStep('role');
      setLoading(false);
    }
  };

  const handleRoleSelection = () => {
    if (selectedRole === 'seller') {
      setStep('seller-info');
    } else {
      completeSignup('user');
    }
  };

  const completeSignup = async (role: 'user' | 'seller', additionalData = {}) => {
    if (!tempUser) return;
    setLoading(true);
    try {
      // Small artificial delay for better UX feel
      await new Promise(resolve => setTimeout(resolve, 800));

      const userRef = doc(db, 'users', tempUser.uid);
      const finalRole = tempUser.email === 'dhandesaurav37@gmail.com' ? 'admin' : role;

      await setDoc(userRef, {
        uid: tempUser.uid,
        email: tempUser.email,
        displayName: tempUser.displayName || '',
        role: finalRole,
        isVerifiedSeller: false,
        createdAt: new Date().toISOString(),
        ...additionalData
      });

      if (finalRole === 'admin') {
        navigate('/admin');
      } else if (finalRole === 'seller') {
        setStep('pending-verification');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, `users/${tempUser.uid}`);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'pending-verification') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 relative overflow-hidden">
        {/* Background Accents */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-amber-100 rounded-full blur-3xl opacity-50" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-amber-100 rounded-full blur-3xl opacity-50" />
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="max-w-md w-full bg-white p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] shadow-2xl border border-gray-100 text-center relative z-10"
        >
          <div className="w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-8 relative">
            <motion.div
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 4, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute inset-0 bg-amber-100 rounded-full opacity-50"
            />
            <Building2 className="w-12 h-12 text-amber-600 relative z-10" />
          </div>

          <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight leading-tight">
            Application <span className="text-amber-500">In Process</span>
          </h2>
          
          <div className="space-y-5 text-gray-600 mb-10">
            <p className="font-medium text-lg">Thank you for joining Royal Estates!</p>
            
            <div className="bg-amber-50/50 p-6 rounded-3xl border border-amber-100 text-amber-900 text-sm leading-relaxed">
              <p className="font-bold mb-2">Verification Pending</p>
              Your seller application is currently being reviewed by our verification team to ensure platform quality.
            </div>

            <div className="space-y-3 text-sm">
              <p>Once approved, you'll gain full access to your seller dashboard and property listing tools.</p>
              <p className="text-amber-600 font-bold flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                You will receive an email notification shortly.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/')}
            className="w-full py-5 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all shadow-xl shadow-gray-900/20 active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  if (step === 'role') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 text-center"
        >
          <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <User className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">Choose Your Role</h2>
          <p className="text-gray-500 mb-8">Tell us how you plan to use Royal Estates</p>
          
          <div className="grid grid-cols-1 gap-4 mb-8">
            <button
              onClick={() => setSelectedRole('user')}
              className={`p-6 rounded-2xl border-2 transition-all text-left group ${selectedRole === 'user' ? 'border-amber-500 bg-amber-50' : 'border-gray-100 hover:border-gray-200'}`}
            >
              <h3 className={`font-bold transition-colors ${selectedRole === 'user' ? 'text-amber-700' : 'text-gray-900'}`}>Buyer / Customer</h3>
              <p className="text-sm text-gray-500">I want to discover properties and book visits.</p>
            </button>
            <button
              onClick={() => setSelectedRole('seller')}
              className={`p-6 rounded-2xl border-2 transition-all text-left group ${selectedRole === 'seller' ? 'border-amber-500 bg-amber-50' : 'border-gray-100 hover:border-gray-200'}`}
            >
              <h3 className={`font-bold transition-colors ${selectedRole === 'seller' ? 'text-amber-700' : 'text-gray-900'}`}>Seller / Agent</h3>
              <p className="text-sm text-gray-500">I want to list properties and host visits.</p>
            </button>
          </div>
          <button
            onClick={handleRoleSelection}
            className="w-full py-4 bg-amber-500 text-white rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 active:scale-[0.98]"
          >
            Continue
          </button>
        </motion.div>
      </div>
    );
  }

  if (step === 'seller-info') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl w-full bg-white p-6 md:p-8 rounded-3xl md:rounded-[2.5rem] shadow-xl border border-gray-100"
        >
          <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-6">
            <Building2 className="w-6 h-6 text-amber-600" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 tracking-tight">Seller Details</h2>
          <p className="text-sm md:text-base text-gray-500 mb-6 md:mb-8">Please provide your business information for verification.</p>
          
          <form onSubmit={(e) => { e.preventDefault(); completeSignup('seller', sellerData); }} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={sellerData.fullName}
                  onChange={(e) => setSellerData({ ...sellerData, fullName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={sellerData.mobileNumber}
                  onChange={(e) => setSellerData({ ...sellerData, mobileNumber: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  value={sellerData.businessName}
                  onChange={(e) => setSellerData({ ...sellerData, businessName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                  placeholder="Royal Estates"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Business Mobile</label>
                <input
                  type="tel"
                  required
                  value={sellerData.businessMobileNumber}
                  onChange={(e) => setSellerData({ ...sellerData, businessMobileNumber: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Office Address</label>
              <textarea
                required
                value={sellerData.officeAddress}
                onChange={(e) => setSellerData({ ...sellerData, officeAddress: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none h-24 transition-all resize-none"
                placeholder="123 Business Park, Sector 45..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Business PAN / GSTIN</label>
              <input
                type="text"
                required
                value={sellerData.businessPanGstin}
                onChange={(e) => setSellerData({ ...sellerData, businessPanGstin: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                placeholder="ABCDE1234F"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-amber-500 text-white rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50 active:scale-[0.98]"
            >
              {loading ? 'Processing...' : 'Submit for Verification'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 relative overflow-hidden py-20">
      {/* Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-amber-100 rounded-full blur-3xl opacity-50" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-amber-100 rounded-full blur-3xl opacity-50" />
      </div>

      <div className="absolute top-6 left-4 right-4 flex justify-start z-20 md:top-8 md:left-8">
        <Link 
          to="/" 
          className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors font-bold bg-white/50 backdrop-blur-sm px-4 py-2 rounded-xl border border-gray-100"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white p-6 md:p-10 rounded-3xl md:rounded-[3rem] shadow-2xl border border-gray-100 relative z-10"
      >
        <div className="text-center mb-10">
          <Link to="/" className="inline-block mb-6">
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tighter">
              ROYAL<span className="text-amber-500">ESTATE</span>
            </h1>
          </Link>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Welcome</h2>
          <p className="text-gray-500 mt-3 font-medium">Sign in to your account with Google</p>
        </div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm flex items-start"
            >
              <AlertCircle className="w-5 h-5 mr-3 shrink-0" />
              {error}
            </motion.div>
          )}

          {message && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 p-4 bg-green-50 border border-green-100 text-green-600 rounded-2xl text-sm flex items-start"
            >
              <CheckCircle2 className="w-5 h-5 mr-3 shrink-0" />
              {message}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-6">
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-5 bg-white border-2 border-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-50 hover:border-amber-200 transition-all flex items-center justify-center active:scale-[0.98] shadow-sm disabled:opacity-50"
          >
            <Chrome className="w-6 h-6 mr-3 text-amber-500" />
            {loading ? 'Connecting...' : 'Continue with Google'}
          </button>

          <p className="text-center text-xs text-gray-400 px-4 leading-relaxed">
            By continuing, you agree to Royal Estate's <Link to="/terms" className="text-gray-600 font-semibold hover:text-amber-500 underline decoration-gray-200">Terms of Service</Link> and <Link to="/privacy" className="text-gray-600 font-semibold hover:text-amber-500 underline decoration-gray-200">Privacy Policy</Link>.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
