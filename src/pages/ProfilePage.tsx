import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { onAuthStateChanged, deleteUser } from 'firebase/auth';
import { doc, getDoc, updateDoc, deleteDoc, collection, query, where, orderBy, onSnapshot, addDoc } from 'firebase/firestore';
import { UserProfile, Chat, Message, Appointment } from '../types';
import { 
  User, 
  Mail, 
  Phone, 
  Building2, 
  MapPin, 
  FileText, 
  Bell, 
  Trash2, 
  LogOut, 
  ChevronRight, 
  Shield, 
  CheckCircle2,
  AlertTriangle,
  Clock,
  X,
  MessageSquare,
  Calendar,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Header from '../components/Header';
import ChatWindow from '../components/ChatWindow';

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'settings' | 'chats' | 'bookings'>('profile');
  const [chats, setChats] = useState<Chat[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#settings') {
      setActiveTab('settings');
    } else {
      setActiveTab('profile');
    }
  }, [location.hash]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        setUser(authUser);
        const userRef = doc(db, 'users', authUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setProfile(userSnap.data() as UserProfile);
        }
        setLoading(false);
      } else {
        navigate('/login');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  // Fetch Buyer's Chats
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'chats'),
      where('buyerId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChats(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Chat[]);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'chats');
    });
    return () => unsubscribe();
  }, [user]);

  // Fetch Buyer's Appointments
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'appointments'),
      where('buyerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAppointments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Appointment[]);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'appointments');
    });
    return () => unsubscribe();
  }, [user]);

  const handleToggleNotification = async (field: 'emailNotifications' | 'mobileNotifications') => {
    if (!user || !profile) return;
    setUpdating(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      const newValue = !profile[field];
      await updateDoc(userRef, { [field]: newValue });
      setProfile({ ...profile, [field]: newValue });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!auth.currentUser) return;
    setUpdating(true);
    try {
      const uid = auth.currentUser.uid;
      // 1. Delete from Firestore
      await deleteDoc(doc(db, 'users', uid));
      // 2. Delete from Auth
      await deleteUser(auth.currentUser);
      navigate('/login');
    } catch (error: any) {
      console.error('Delete account error:', error);
      alert('For security reasons, please re-login before deleting your account.');
      await auth.signOut();
      navigate('/login');
    } finally {
      setUpdating(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 mb-8">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="relative">
                <div className="w-32 h-32 bg-amber-500 rounded-[2rem] flex items-center justify-center text-white text-4xl font-bold shadow-xl shadow-amber-500/20">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="" className="w-full h-full rounded-[2rem] object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    (profile?.displayName || user?.email)?.[0].toUpperCase()
                  )}
                </div>
                {profile?.isVerifiedSeller && (
                  <div className="absolute -bottom-2 -right-2 bg-green-500 text-white p-2 rounded-xl shadow-lg border-4 border-white">
                    <Shield className="w-5 h-5" />
                  </div>
                )}
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{profile?.displayName || 'User Profile'}</h1>
                  <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full uppercase tracking-wider">
                    {profile?.role}
                  </span>
                </div>
                <p className="text-gray-500 font-medium mb-4">{user?.email}</p>
                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    Email Verified
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Clock className="w-4 h-4 text-amber-500" />
                    Joined {new Date(profile?.createdAt || '').toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex p-1 bg-gray-200/50 rounded-2xl mb-8 w-fit mx-auto md:mx-0 overflow-x-auto max-w-full no-scrollbar">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-6 md:px-8 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                activeTab === 'profile' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Profile
            </button>
            <button
              onClick={() => setActiveTab('chats')}
              className={`px-6 md:px-8 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                activeTab === 'chats' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              My Chats
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`px-6 md:px-8 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                activeTab === 'bookings' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              My Visits
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-6 md:px-8 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                activeTab === 'settings' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Settings
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'profile' ? (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                {/* Personal Info */}
                <section className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
                  <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                    <User className="w-5 h-5 text-amber-500" />
                    Personal Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <InfoItem label="Full Name" value={profile?.fullName || profile?.displayName || 'Not provided'} icon={User} />
                    <InfoItem label="Email Address" value={user?.email || 'Not provided'} icon={Mail} />
                    <InfoItem label="Mobile Number" value={profile?.mobileNumber || 'Not provided'} icon={Phone} />
                  </div>
                </section>

                {/* Seller Specific Info */}
                {profile?.role === 'seller' && (
                  <section className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                      <Building2 className="w-5 h-5 text-amber-500" />
                      Business Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <InfoItem label="Business Name" value={profile?.businessName || 'Not provided'} icon={Building2} />
                      <InfoItem label="Business Mobile" value={profile?.businessMobileNumber || 'Not provided'} icon={Phone} />
                      <InfoItem label="Office Address" value={profile?.officeAddress || 'Not provided'} icon={MapPin} className="md:col-span-2" />
                      <InfoItem label="PAN / GSTIN" value={profile?.businessPanGstin || 'Not provided'} icon={FileText} />
                      <InfoItem label="Verification Status" value={profile?.isVerifiedSeller ? 'Verified' : 'Pending'} icon={Shield} valueClassName={profile?.isVerifiedSeller ? 'text-green-600' : 'text-amber-600'} />
                    </div>
                  </section>
                )}
              </motion.div>
            ) : activeTab === 'chats' ? (
              <motion.div
                key="chats"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                {chats.length === 0 ? (
                  <div className="bg-white p-20 rounded-[2.5rem] shadow-sm border border-gray-100 text-center">
                    <MessageSquare className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                    <p className="text-gray-400 font-medium">No active chats yet.</p>
                  </div>
                ) : (
                  chats.map((chat) => (
                    <button
                      key={chat.id}
                      onClick={() => setSelectedChat(chat)}
                      className="w-full bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-all text-left"
                    >
                      <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 shrink-0">
                        {chat.propertyImage && <img src={chat.propertyImage} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900 truncate mb-1">{chat.propertyTitle}</h4>
                        <p className="text-xs text-amber-600 font-bold mb-2">Seller: {chat.sellerName}</p>
                        <p className="text-sm text-gray-500 truncate">{chat.lastMessage || 'Start a conversation'}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-300" />
                    </button>
                  ))
                )}
              </motion.div>
            ) : activeTab === 'bookings' ? (
              <motion.div
                key="bookings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                {appointments.length === 0 ? (
                  <div className="bg-white p-20 rounded-[2.5rem] shadow-sm border border-gray-100 text-center">
                    <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                    <p className="text-gray-400 font-medium">No booked visits yet.</p>
                  </div>
                ) : (
                  appointments.map((apt) => (
                    <div key={apt.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 shrink-0">
                          {apt.propertyImage && <img src={apt.propertyImage} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 mb-1">{apt.propertyTitle}</h4>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {apt.date}</span>
                            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {apt.time}</span>
                          </div>
                          <p className="text-xs font-bold text-amber-600 mt-1">Seller: {apt.sellerName}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-wider ${
                          apt.status === 'confirmed' ? 'bg-green-100 text-green-700' : 
                          apt.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {apt.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            ) : (
              <motion.div
                key="settings"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Notifications */}
                <section className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
                  <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                    <Bell className="w-5 h-5 text-amber-500" />
                    Notification Preferences
                  </h2>
                  <div className="space-y-4">
                    <ToggleItem 
                      label="Email Notifications" 
                      description="Receive updates about your account and properties via email."
                      enabled={profile?.emailNotifications || false}
                      onToggle={() => handleToggleNotification('emailNotifications')}
                      disabled={updating}
                    />
                    <ToggleItem 
                      label="Mobile Notifications" 
                      description="Get real-time alerts on your mobile device."
                      enabled={profile?.mobileNotifications || false}
                      onToggle={() => handleToggleNotification('mobileNotifications')}
                      disabled={updating}
                    />
                  </div>
                </section>

                {/* Danger Zone */}
                <section className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-red-100 bg-red-50/30">
                  <h2 className="text-xl font-bold text-red-900 mb-6 flex items-center gap-3">
                    <Trash2 className="w-5 h-5 text-red-500" />
                    Danger Zone
                  </h2>
                  <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 bg-white rounded-3xl border border-red-100">
                    <div>
                      <h3 className="font-bold text-gray-900 mb-1">Delete Account</h3>
                      <p className="text-sm text-gray-500">Permanently remove your account and all your data. This action cannot be undone.</p>
                    </div>
                    <button
                      onClick={() => setShowDeleteModal(true)}
                      className="px-6 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 shrink-0"
                    >
                      Delete Account
                    </button>
                  </div>
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Chat Window */}
      <AnimatePresence>
        {selectedChat && (
          <ChatWindow 
            property={{
              id: selectedChat.propertyId,
              title: selectedChat.propertyTitle,
              images: selectedChat.propertyImage ? [selectedChat.propertyImage] : [],
              sellerId: selectedChat.sellerId,
              sellerName: selectedChat.sellerName,
              // Other fields are not strictly needed for ChatWindow but required by type
              price: 0,
              location: '',
              type: 'Flat',
              category: 'Sale',
              description: '',
              createdAt: '',
              status: 'available'
            }}
            onClose={() => setSelectedChat(null)}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white p-8 rounded-[2.5rem] shadow-2xl"
            >
              <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 mb-6">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Delete Account?</h3>
              <p className="text-gray-500 mb-8 leading-relaxed">
                Are you sure you want to delete your account? All your data, including property listings and profile information, will be permanently removed.
              </p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={updating}
                  className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 disabled:opacity-50"
                >
                  {updating ? 'Deleting...' : 'Yes, Delete'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InfoItem({ label, value, icon: Icon, className = "", valueClassName = "" }: any) {
  return (
    <div className={`space-y-2 ${className}`}>
      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</p>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
          <Icon className="w-5 h-5" />
        </div>
        <p className={`font-bold text-gray-900 ${valueClassName}`}>{value}</p>
      </div>
    </div>
  );
}

function ToggleItem({ label, description, enabled, onToggle, disabled }: any) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
      <div className="flex-1 pr-4">
        <h4 className="font-bold text-gray-900 text-sm">{label}</h4>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
      <button
        onClick={onToggle}
        disabled={disabled}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
          enabled ? 'bg-amber-500' : 'bg-gray-200'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
