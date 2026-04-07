import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, collection, query, where, onSnapshot, orderBy, addDoc, updateDoc } from 'firebase/firestore';
import { UserProfile, Chat, Message, Appointment, Favorite } from '../../types';
import { Building2, MapPin, IndianRupee, Clock, ShieldCheck, LogOut, LayoutDashboard, MessageSquare, TrendingUp, Calendar, Users, ChevronRight, ChevronDown, User, Globe, Menu, X, Send, Search, Filter, SlidersHorizontal, Check, Ruler, Bed, Bath, Video, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function BuyerDashboard() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chats' | 'bookings'>('dashboard');
  const [chats, setChats] = useState<Chat[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const menuRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUserProfile(userSnap.data() as UserProfile);
        }
      } else {
        navigate('/login');
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (!auth.currentUser) return;

    // Fetch Chats where user is buyer
    const chatsQuery = query(
      collection(db, 'chats'),
      where('buyerId', '==', auth.currentUser.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribeChats = onSnapshot(chatsQuery, (snapshot) => {
      const chatList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Chat[];
      setChats(chatList);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'chats');
    });

    // Fetch Bookings where user is buyer
    const bookingsQuery = query(
      collection(db, 'appointments'),
      where('buyerId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribeBookings = onSnapshot(bookingsQuery, (snapshot) => {
      const bookingList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Appointment[];
      setAppointments(bookingList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'appointments');
    });

    // Fetch Favorites count
    const favoritesRef = collection(db, 'users', auth.currentUser.uid, 'favorites');
    const unsubscribeFavorites = onSnapshot(favoritesRef, (snapshot) => {
      setFavoritesCount(snapshot.size);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${auth.currentUser?.uid}/favorites`);
    });

    return () => {
      unsubscribeChats();
      unsubscribeBookings();
      unsubscribeFavorites();
    };
  }, []);

  useEffect(() => {
    if (!selectedChat) return;

    const messagesQuery = query(
      collection(db, 'chats', selectedChat.id, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribeMessages = onSnapshot(messagesQuery, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setChatMessages(msgs);
      
      setTimeout(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
      }, 100);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `chats/${selectedChat.id}/messages`);
    });

    return () => unsubscribeMessages();
  }, [selectedChat]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat || !auth.currentUser) return;

    const messageText = newMessage.trim();
    setNewMessage('');

    try {
      const messagesRef = collection(db, 'chats', selectedChat.id, 'messages');
      await addDoc(messagesRef, {
        chatId: selectedChat.id,
        senderId: auth.currentUser.uid,
        senderName: auth.currentUser.displayName || auth.currentUser.email || 'Buyer',
        text: messageText,
        createdAt: new Date().toISOString()
      });

      const chatRef = doc(db, 'chats', selectedChat.id);
      await updateDoc(chatRef, {
        lastMessage: messageText,
        lastMessageAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `chats/${selectedChat.id}/messages`);
    }
  };

  const stats = [
    { name: 'Active Inquiries', value: chats.length, icon: MessageSquare, color: 'bg-blue-500' },
    { name: 'My Bookings', value: appointments.length, icon: Calendar, color: 'bg-amber-500' },
    { name: 'Saved Properties', value: favoritesCount, icon: Heart, color: 'bg-red-500' },
  ];

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'chats', name: 'My Chats', icon: MessageSquare },
    { id: 'bookings', name: 'My Bookings', icon: Calendar },
    { id: 'favorites', name: 'My Favorites', icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`w-64 bg-white border-r border-gray-100 fixed lg:sticky top-0 h-screen z-50 transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex flex-col`}>
        <div className="p-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-white">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="text-xl font-black text-gray-900 tracking-tighter">
              ROYAL<span className="text-amber-500">ESTATE</span>
            </span>
          </Link>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400">
            <X className="w-6 h-6" />
          </button>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            item.id === 'favorites' ? (
              <Link
                key={item.id}
                to="/favorites"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all text-gray-400 hover:text-gray-600 hover:bg-gray-50"
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            ) : (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  if (window.innerWidth < 1024) setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
                  activeTab === item.id 
                    ? 'bg-amber-50 text-amber-600' 
                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </button>
            )
          ))}
        </nav>
        <div className="p-4 border-t border-gray-50">
          <button 
            onClick={() => auth.signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl font-bold transition-all"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-100 h-16 flex items-center justify-between px-4 lg:px-8 shrink-0 sticky top-0 z-40">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden">
            <Menu className="w-6 h-6 text-gray-600" />
          </button>
          
          <div className="flex items-center ml-auto relative" ref={menuRef}>
            <button 
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-2xl transition-all"
            >
              <div className="hidden md:block text-right">
                <p className="text-sm font-bold text-gray-900">{userProfile?.displayName || userProfile?.email}</p>
                <p className="text-[10px] text-gray-500 font-medium">Buyer Account</p>
              </div>
              <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-amber-500/20">
                {(userProfile?.displayName || userProfile?.email || '?')[0].toUpperCase()}
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {showProfileMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50"
                >
                  <Link to="/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 font-bold">
                    <User className="w-4 h-4" /> My Profile
                  </Link>
                  <button onClick={() => auth.signOut()} className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 font-bold">
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Welcome back!</h2>
                <p className="text-gray-500 font-medium">Track your property inquiries and bookings in one place.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat) => (
                  stat.name === 'Saved Properties' ? (
                    <Link 
                      key={stat.name} 
                      to="/favorites"
                      className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 flex items-center gap-6 hover:shadow-md transition-all group"
                    >
                      <div className={`w-14 h-14 ${stat.color} rounded-3xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                        <stat.icon className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">{stat.name}</p>
                        <p className="text-3xl font-black text-gray-900">{stat.value}</p>
                      </div>
                    </Link>
                  ) : (
                    <div key={stat.name} className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 flex items-center gap-6">
                      <div className={`w-14 h-14 ${stat.color} rounded-3xl flex items-center justify-center text-white shadow-lg`}>
                        <stat.icon className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">{stat.name}</p>
                        <p className="text-3xl font-black text-gray-900">{stat.value}</p>
                      </div>
                    </div>
                  )
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Activity or Quick Links */}
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                  <h3 className="text-xl font-black text-gray-900 mb-6">Recent Bookings</h3>
                  <div className="space-y-4">
                    {appointments.slice(0, 3).map((apt) => (
                      <div key={apt.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-200">
                          {apt.propertyImage && <img src={apt.propertyImage} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate">{apt.propertyTitle}</p>
                          <p className="text-xs text-gray-500">{apt.date} at {apt.time}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          apt.status === 'confirmed' ? 'bg-green-100 text-green-600' :
                          apt.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                          'bg-amber-100 text-amber-600'
                        }`}>
                          {apt.status}
                        </span>
                      </div>
                    ))}
                    {appointments.length === 0 && (
                      <p className="text-center py-8 text-gray-400 font-medium">No bookings yet.</p>
                    )}
                  </div>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                  <h3 className="text-xl font-black text-gray-900 mb-6">Active Chats</h3>
                  <div className="space-y-4">
                    {chats.slice(0, 3).map((chat) => (
                      <div key={chat.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-200">
                          {chat.propertyImage && <img src={chat.propertyImage} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate">{chat.sellerName}</p>
                          <p className="text-xs text-gray-500 truncate">{chat.lastMessage || 'No messages yet'}</p>
                        </div>
                        <button 
                          onClick={() => {
                            setSelectedChat(chat);
                            setActiveTab('chats');
                          }}
                          className="p-2 bg-white text-amber-500 rounded-xl hover:bg-amber-50 transition-all shadow-sm"
                        >
                          <MessageSquare className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                    {chats.length === 0 && (
                      <p className="text-center py-8 text-gray-400 font-medium">No active chats.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'chats' && (
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden flex h-[calc(100vh-12rem)]">
              {/* Chat List */}
              <div className="w-full md:w-1/3 border-r border-gray-100 flex flex-col">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-xl font-bold text-gray-900">My Messages</h3>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {chats.length === 0 ? (
                    <div className="p-8 text-center text-gray-400">No messages yet.</div>
                  ) : (
                    chats.map((chat) => (
                      <button
                        key={chat.id}
                        onClick={() => setSelectedChat(chat)}
                        className={`w-full p-6 text-left border-b border-gray-50 transition-all hover:bg-gray-50 ${
                          selectedChat?.id === chat.id ? 'bg-amber-50 border-l-4 border-l-amber-500' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 bg-gray-200 rounded-xl flex items-center justify-center text-gray-500 font-bold overflow-hidden shrink-0">
                            {chat.propertyImage ? (
                              <img src={chat.propertyImage} alt="" className="w-full h-full object-cover" />
                            ) : (
                              chat.sellerName[0].toUpperCase()
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-bold text-gray-900 truncate">{chat.sellerName}</p>
                              {chat.lastMessageAt && (
                                <span className="text-[10px] text-gray-400 font-medium shrink-0">
                                  {new Date(chat.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-amber-600 font-black uppercase tracking-wider truncate">{chat.propertyTitle}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <p className={`text-xs truncate flex-1 ${
                            chat.lastMessageAt && (!chat.lastReadBy?.[auth.currentUser?.uid || ''] || chat.lastMessageAt > chat.lastReadBy[auth.currentUser?.uid || ''])
                              ? 'text-gray-900 font-bold'
                              : 'text-gray-500'
                          }`}>
                            {chat.lastMessage || 'No messages yet'}
                          </p>
                          {chat.lastMessageAt && (!chat.lastReadBy?.[auth.currentUser?.uid || ''] || chat.lastMessageAt > chat.lastReadBy[auth.currentUser?.uid || '']) && (
                            <div className="w-2 h-2 bg-amber-500 rounded-full shrink-0 shadow-sm" />
                          )}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Chat View */}
              <div className={`flex-1 flex flex-col bg-gray-50/30 ${!selectedChat ? 'hidden md:flex' : 'flex'}`}>
                {selectedChat ? (
                  <>
                    <div className="p-6 bg-white border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => setSelectedChat(null)}
                          className="md:hidden p-2 hover:bg-gray-100 rounded-xl"
                        >
                          <X className="w-5 h-5" />
                        </button>
                        <div className="w-12 h-12 rounded-2xl overflow-hidden bg-gray-100 border border-gray-100">
                          {selectedChat.propertyImage && <img src={selectedChat.propertyImage} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <div>
                          <p className="text-sm font-black text-gray-900 leading-tight">{selectedChat.sellerName}</p>
                          <p className="text-[10px] text-amber-600 font-black uppercase tracking-widest mt-0.5">{selectedChat.propertyTitle}</p>
                        </div>
                      </div>
                    </div>

                    <div 
                      ref={chatScrollRef}
                      className="flex-1 overflow-y-auto p-6 space-y-4"
                    >
                      {chatMessages.map((msg) => (
                        <div 
                          key={msg.id}
                          className={`flex ${msg.senderId === auth.currentUser?.uid ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium shadow-sm ${
                            msg.senderId === auth.currentUser?.uid 
                              ? 'bg-amber-500 text-white rounded-tr-none' 
                              : 'bg-white text-gray-900 rounded-tl-none border border-gray-100'
                          }`}>
                            {msg.text}
                            <p className={`text-[10px] mt-1 opacity-60 ${msg.senderId === auth.currentUser?.uid ? 'text-right' : 'text-left'}`}>
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleSendMessage} className="p-6 bg-white border-t border-gray-100">
                      <div className="relative">
                        <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder="Type your message..."
                          className="w-full pl-6 pr-14 py-4 bg-gray-50 rounded-2xl border border-transparent focus:border-amber-500 focus:bg-white transition-all outline-none text-sm font-medium"
                        />
                        <button
                          type="submit"
                          disabled={!newMessage.trim()}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-900 text-white rounded-xl flex items-center justify-center hover:bg-black transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                    <div className="w-20 h-20 bg-white rounded-[2rem] flex items-center justify-center text-gray-200 mb-6 shadow-sm">
                      <MessageSquare className="w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-black text-gray-900 mb-2">Select a conversation</h3>
                    <p className="text-gray-500 max-w-xs">Choose a chat from the list to view your conversation with the seller.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">My Bookings</h3>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {appointments.map((apt) => (
                  <motion.div 
                    key={apt.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center gap-6"
                  >
                    <div className="w-full md:w-32 aspect-video md:aspect-square rounded-2xl overflow-hidden bg-gray-100 shrink-0">
                      {apt.propertyImage && <img src={apt.propertyImage} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${
                          apt.status === 'confirmed' ? 'bg-green-100 text-green-600' :
                          apt.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                          'bg-amber-100 text-amber-600'
                        }`}>
                          {apt.status}
                        </span>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ID: {apt.id.slice(-6)}</span>
                      </div>
                      <h4 className="text-lg font-black text-gray-900 truncate mb-2">{apt.propertyTitle}</h4>
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2 text-sm text-gray-500 font-bold">
                          <Calendar className="w-4 h-4 text-amber-500" />
                          {apt.date}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 font-bold">
                          <Clock className="w-4 h-4 text-amber-500" />
                          {apt.time}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 font-bold">
                          <User className="w-4 h-4 text-amber-500" />
                          Seller: {apt.sellerName}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 md:items-end">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Booking Date</p>
                      <p className="text-sm font-black text-gray-900">{new Date(apt.createdAt).toLocaleDateString()}</p>
                    </div>
                  </motion.div>
                ))}
                {appointments.length === 0 && (
                  <div className="py-20 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-gray-100">
                    <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                    <p className="text-gray-400 font-medium">No bookings found. Start exploring properties!</p>
                    <Link to="/properties" className="inline-block mt-4 text-amber-500 font-bold hover:underline">Browse Properties</Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
