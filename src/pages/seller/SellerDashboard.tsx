import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, db, storage, handleFirestoreError, OperationType } from '../../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, collection, addDoc, query, where, onSnapshot, orderBy, updateDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, uploadBytes, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';
import { UserProfile, Chat, Message, Appointment } from '../../types';
import { Plus, Building2, MapPin, IndianRupee, Clock, ShieldCheck, LogOut, LayoutDashboard, MessageSquare, TrendingUp, Calendar, Users, ChevronRight, ChevronDown, User, Globe, Menu, X, Image as ImageIcon, Video, Trash2, Upload, AlertCircle, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PropertyImageSlideshow } from '../../components/PropertyImageSlideshow';

export default function SellerDashboard() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'properties' | 'requests' | 'chats' | 'bookings'>('dashboard');
  const [chats, setChats] = useState<Chat[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    if (selectedChat) {
      setNoteText(selectedChat.sellerNotes || '');
      setIsEditingNote(false);
    }
  }, [selectedChat]);

  const handleSaveNote = async () => {
    if (!selectedChat) return;
    try {
      await updateDoc(doc(db, 'chats', selectedChat.id), { sellerNotes: noteText });
      setSelectedChat({ ...selectedChat, sellerNotes: noteText });
      setIsEditingNote(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `chats/${selectedChat.id}`);
    }
  };

  const [isEditingBookingNote, setIsEditingBookingNote] = useState<string | null>(null);
  const [bookingNoteText, setBookingNoteText] = useState('');

  const handleSaveBookingNote = async (aptId: string) => {
    try {
      await updateDoc(doc(db, 'appointments', aptId), { sellerNotes: bookingNoteText });
      setIsEditingBookingNote(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${aptId}`);
    }
  };
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState<any>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const menuRef = useRef<HTMLDivElement>(null);
  const [newProperty, setNewProperty] = useState({
    title: '',
    price: '',
    location: '',
    type: 'Flat',
    category: 'Sale',
    description: '',
    bedrooms: '',
    bathrooms: '',
    area: ''
  });
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      addImages(files);
    }
  };

  const addImages = (files: File[]) => {
    // Filter out duplicates (by name and size)
    const newFiles = files.filter(file => 
      !selectedImages.some(existing => existing.name === file.name && existing.size === file.size)
    );

    if (selectedImages.length + newFiles.length > 15) {
      setError('Maximum 15 images allowed');
      return;
    }
    setSelectedImages(prev => [...prev, ...newFiles]);
    setError(null);
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => {
      const newImages = [...prev];
      // Revoke the object URL to avoid memory leaks
      const file = newImages[index];
      if (file) {
        URL.revokeObjectURL(URL.createObjectURL(file));
      }
      return newImages.filter((_, i) => i !== index);
    });
  };

  const clearAllImages = () => {
    selectedImages.forEach(file => URL.revokeObjectURL(URL.createObjectURL(file)));
    setSelectedImages([]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
      addImages(files);
    }
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Check file type
      const allowedTypes = ['video/mp4', 'video/quicktime', 'video/webm'];
      const allowedExtensions = ['.mp4', '.mov', '.webm'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      
      if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        setError('Invalid video format. Please upload MP4, MOV, or WEBM.');
        setSelectedVideo(null);
        return;
      }

      // Check file size (Max 60MB)
      const fileSizeMB = file.size / (1024 * 1024);
      if (fileSizeMB > 60) {
        setError('Video file size must not exceed 60MB');
        setSelectedVideo(null);
        return;
      }

      // Check video duration
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        // Allow a range around 45s (e.g., 30s to 60s)
        if (video.duration < 30 || video.duration > 60) {
          setError('Video duration should be around 45 seconds (between 30s and 60s)');
          setSelectedVideo(null);
        } else {
          setSelectedVideo(file);
          setError(null);
        }
      };
      video.onerror = () => {
        setError('Invalid video file format');
        setSelectedVideo(null);
      };
      video.src = URL.createObjectURL(file);
    }
  };

  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const profile = userSnap.data() as UserProfile;
          if (profile.role !== 'seller' && profile.role !== 'admin') {
            navigate('/');
            return;
          }
          setUserProfile(profile);
          
          // Fetch seller's properties
          const q = query(collection(db, 'properties'), where('sellerId', '==', user.uid));
          const unsubscribeProps = onSnapshot(q, (snapshot) => {
            setProperties(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
          });
          
          setLoading(false);
          return () => unsubscribeProps();
        }
      } else {
        navigate('/login');
      }
    });

    return () => unsubscribeAuth();
  }, [navigate]);

  // Fetch Chats
  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'chats'),
      where('sellerId', '==', auth.currentUser.uid),
      orderBy('updatedAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChats(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Chat[]);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'chats');
    });
    return () => unsubscribe();
  }, [auth.currentUser]);

  // Fetch Appointments
  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'appointments'),
      where('sellerId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAppointments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Appointment[]);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'appointments');
    });
    return () => unsubscribe();
  }, [auth.currentUser]);

  // Fetch Messages for selected chat
  useEffect(() => {
    if (!selectedChat) {
      setChatMessages([]);
      return;
    }
    const q = query(
      collection(db, 'chats', selectedChat.id, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChatMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Message[]);
      
      // Update lastReadBy for current user
      if (selectedChat && auth.currentUser) {
        const chatRef = doc(db, 'chats', selectedChat.id);
        updateDoc(chatRef, {
          [`lastReadBy.${auth.currentUser.uid}`]: new Date().toISOString()
        }).catch(err => console.error("Error updating lastReadBy:", err));
      }

      setTimeout(() => {
        chatScrollRef.current?.scrollTo({ top: chatScrollRef.current.scrollHeight, behavior: 'smooth' });
      }, 100);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `chats/${selectedChat.id}/messages`);
    });
    return () => unsubscribe();
  }, [selectedChat]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat || !auth.currentUser) return;
    const text = newMessage.trim();
    setNewMessage('');
    try {
      await addDoc(collection(db, 'chats', selectedChat.id, 'messages'), {
        chatId: selectedChat.id,
        senderId: auth.currentUser.uid,
        senderName: userProfile?.fullName || userProfile?.displayName || 'Seller',
        text,
        createdAt: new Date().toISOString()
      });
      await updateDoc(doc(db, 'chats', selectedChat.id), {
        lastMessage: text,
        lastMessageAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `chats/${selectedChat.id}/messages`);
    }
  };

  const updateAppointmentStatus = async (id: string, status: 'confirmed' | 'cancelled') => {
    try {
      await updateDoc(doc(db, 'appointments', id), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${id}`);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      setError('You must be logged in to list properties.');
      return;
    }
    if (userProfile?.role !== 'admin' && !userProfile?.isVerifiedSeller) {
      setError('Only verified sellers or admins can list properties.');
      return;
    }

    if (selectedImages.length < 5) {
      setError('Minimum 5 images required');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadStatus('Starting upload...');
    setError(null);

    try {
      const totalFiles = selectedImages.length + (selectedVideo ? 1 : 0);
      let completedFiles = 0;
      const fileProgresses = new Map<string, number>();

      const updateOverallProgress = () => {
        let totalProgress = 0;
        fileProgresses.forEach(p => {
          if (!isNaN(p)) totalProgress += p;
        });
        const overall = Math.round(totalProgress / totalFiles);
        setUploadProgress(overall);
      };

      // Upload images sequentially for stability, using resumable uploads for all
      const imageUrls: string[] = [];
      const compressionOptions = {
        maxSizeMB: 10, // Very generous limit
        maxWidthOrHeight: 4096, // 4K+
        useWebWorker: true
      };

      for (let i = 0; i < selectedImages.length; i++) {
        const file = selectedImages[i];
        const fileId = `img-${i}-${file.name}`;
        const sanitizedName = file.name.replace(/[^a-z0-9.]/gi, '_');
        const storageRef = ref(storage, `properties/${auth.currentUser?.uid}/${Date.now()}-${sanitizedName}`);
        
        try {
          let fileToUpload = file;
          
          // Optional: Only compress if absolutely massive (e.g. > 15MB) to prevent browser crash
          if (file.size > 15 * 1024 * 1024) {
            setUploadStatus(`Optimizing image ${i + 1} of ${selectedImages.length}...`);
            fileToUpload = await imageCompression(file, compressionOptions);
          }
          
          setUploadStatus(`Uploading image ${i + 1} of ${selectedImages.length}...`);
          const uploadTask = uploadBytesResumable(storageRef, fileToUpload);

          const url = await new Promise<string>((resolve, reject) => {
            uploadTask.on('state_changed', 
              (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                fileProgresses.set(fileId, progress);
                updateOverallProgress();
              },
              (err) => {
                console.error(`Upload error for ${file.name}:`, err);
                reject(err);
              },
              async () => {
                try {
                  const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
                  resolve(downloadUrl);
                } catch (err) {
                  reject(err);
                }
              }
            );
          });
          
          imageUrls.push(url);
          completedFiles++;
          console.log(`Successfully uploaded ${file.name}`);
        } catch (error) {
          console.error(`Error uploading image ${file.name}:`, error);
          throw new Error(`Upload failed for ${file.name}. Please check your internet connection and try again.`);
        }
      }

      // Upload video if exists
      let videoUrl = '';
      if (selectedVideo) {
        const videoId = `video-${selectedVideo.name}`;
        const sanitizedVideoName = selectedVideo.name.replace(/[^a-z0-9.]/gi, '_');
        const videoRef = ref(storage, `properties/${auth.currentUser?.uid}/${Date.now()}-${sanitizedVideoName}`);
        
        setUploadStatus('Uploading video tour...');
        const videoUploadTask = uploadBytesResumable(videoRef, selectedVideo);

        videoUrl = await new Promise<string>((resolve, reject) => {
          videoUploadTask.on('state_changed', 
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              fileProgresses.set(videoId, progress);
              updateOverallProgress();
            }, 
            (error) => {
              console.error(`Error uploading video:`, error);
              reject(error);
            }, 
            async () => {
              try {
                const url = await getDownloadURL(videoUploadTask.snapshot.ref);
                resolve(url);
              } catch (err) {
                reject(err);
              }
            }
          );
        });
      }

      setUploadStatus('Saving property details...');

      await addDoc(collection(db, 'properties'), {
        ...newProperty,
        price: Number(newProperty.price.replace(/,/g, '')),
        bedrooms: newProperty.bedrooms ? Number(newProperty.bedrooms) : undefined,
        bathrooms: newProperty.bathrooms ? Number(newProperty.bathrooms) : undefined,
        sellerId: auth.currentUser?.uid,
        sellerName: userProfile?.fullName || userProfile?.displayName || 'Verified Seller',
        createdAt: new Date().toISOString(),
        status: 'available',
        images: imageUrls,
        video: videoUrl
      });
      setShowAddModal(false);
      setNewProperty({ 
        title: '', 
        price: '', 
        location: '', 
        type: 'Flat', 
        category: 'Sale',
        description: '',
        bedrooms: '',
        bathrooms: '',
        area: ''
      });
      setSelectedImages([]);
      setSelectedVideo(null);
      setActiveTab('properties');
    } catch (error: any) {
      console.error('Error adding property:', error);
      
      let errorMessage = 'Failed to add property. Please try again.';
      if (error.message?.includes('permission-denied')) {
        errorMessage = 'Permission denied. Please ensure you are a verified seller.';
      } else if (error.message?.includes('storage/quota-exceeded')) {
        errorMessage = 'Storage quota exceeded. Please contact support.';
      } else if (error.message?.includes('storage/unauthorized')) {
        errorMessage = 'Unauthorized storage access. Please log in again.';
      }

      setError(errorMessage);
      
      // This will throw the JSON error required by the system
      handleFirestoreError(error, OperationType.CREATE, 'properties');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (userProfile?.role !== 'admin' && !userProfile?.isVerifiedSeller) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-[2.5rem] shadow-xl text-center">
          <div className="w-20 h-20 bg-amber-100 rounded-3xl flex items-center justify-center text-amber-600 mx-auto mb-6">
            <Clock className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Verification Pending</h2>
          <p className="text-gray-500 mb-8 leading-relaxed">
            Your seller profile is currently under review by our admin team. 
            You will be able to add properties and connect with buyers once your account is activated.
          </p>
          <Link to="/" className="inline-block px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-all">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const stats = [
    { name: 'Total Properties', value: properties.length, icon: Building2, color: 'bg-blue-500' },
    { name: 'Active Chats', value: '0', icon: MessageSquare, color: 'bg-green-500' },
    { name: 'Bookings', value: '0', icon: Calendar, color: 'bg-amber-500' },
    { name: 'Views', value: '0', icon: TrendingUp, color: 'bg-purple-500' },
  ];

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'properties', name: 'My Properties', icon: Building2 },
    { id: 'requests', name: 'Buyer Requests', icon: Users },
    { id: 'chats', name: 'Chats', icon: MessageSquare },
    { id: 'bookings', name: 'Bookings', icon: Calendar },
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
                <p className="text-sm font-bold text-gray-900">{userProfile?.fullName || userProfile?.displayName}</p>
                <p className="text-[10px] text-gray-500 font-medium">{userProfile?.email}</p>
              </div>
              <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-amber-500/20">
                {(userProfile?.fullName || userProfile?.displayName || '?')[0].toUpperCase()}
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {showProfileMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 p-2 z-[100]"
                >
                  <Link
                    to="/"
                    className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all font-bold"
                  >
                    <Globe className="w-5 h-5" />
                    Back to Site
                  </Link>
                  <Link
                    to="/profile"
                    className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all font-bold"
                  >
                    <User className="w-5 h-5" />
                    My Profile
                  </Link>
                  <div className="h-px bg-gray-50 my-2" />
                  <button
                    onClick={() => auth.signOut()}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-all font-bold"
                  >
                    <LogOut className="w-5 h-5" />
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-12 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-3xl font-bold text-gray-900">Seller Dashboard</h2>
                  <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                </div>
                <p className="text-gray-500">Welcome back, {userProfile.fullName || userProfile.displayName}</p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20"
              >
                <Plus className="w-5 h-5" />
                Add New Property
              </button>
            </div>

          {activeTab === 'dashboard' && (
            <div className="space-y-12">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                  <div key={stat.name} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center text-white shadow-lg shadow-${stat.color.split('-')[1]}-500/20`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">{stat.name}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent Properties Section */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Recently Listed</h3>
                  <button onClick={() => setActiveTab('properties')} className="text-amber-600 font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all">
                    View All <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.slice(0, 3).map((prop) => (
                    <div key={prop.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                      <div className="w-full h-40 bg-gray-100 rounded-2xl mb-4 flex items-center justify-center text-gray-400 overflow-hidden">
                        {prop.images && prop.images.length > 0 ? (
                          <img src={prop.images[0]} alt={prop.title} className="w-full h-full object-cover" />
                        ) : (
                          <Building2 className="w-10 h-10" />
                        )}
                      </div>
                      <h4 className="font-bold text-gray-900 mb-1">{prop.title}</h4>
                      <p className="text-sm text-gray-500 mb-4">{prop.location}</p>
                      <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                        <div className="text-amber-600 font-bold">
                          <IndianRupee className="w-4 h-4 inline" />
                          {prop.price.toLocaleString('en-IN')}
                        </div>
                        <span className="text-xs font-bold text-gray-400 uppercase">{prop.type}</span>
                      </div>
                    </div>
                  ))}
                  {properties.length === 0 && (
                    <div className="col-span-full py-12 text-center bg-white rounded-3xl border-2 border-dashed border-gray-100">
                      <p className="text-gray-400">No properties listed yet.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Insights Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                  <h3 className="text-xl font-bold text-gray-900 mb-6">Latest Buyer Inquiries</h3>
                  <div className="space-y-4">
                    <p className="text-gray-400 text-center py-8">No inquiries yet. Your properties are being showcased!</p>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                  <h3 className="text-xl font-bold text-gray-900 mb-6">Upcoming Bookings</h3>
                  <div className="space-y-4">
                    <p className="text-gray-400 text-center py-8">No bookings scheduled.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'properties' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((prop) => (
                <motion.div
                  layout
                  key={prop.id}
                  onClick={() => setShowDetailsModal(prop)}
                  className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className="w-full h-48 bg-gray-100 rounded-2xl mb-4 flex items-center justify-center text-gray-400 overflow-hidden relative">
                    <PropertyImageSlideshow images={prop.images} title={prop.title} />
                    {prop.video && (
                      <div className="absolute top-2 right-2 w-8 h-8 bg-black/60 backdrop-blur-md rounded-lg flex items-center justify-center text-white">
                        <Video className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{prop.title}</h3>
                  <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                    <MapPin className="w-4 h-4" />
                    {prop.location}
                  </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                      <div className="flex flex-col">
                        <div className="flex items-center text-amber-600 font-bold">
                          <IndianRupee className="w-4 h-4" />
                          {prop.price.toLocaleString('en-IN')}
                          {prop.category === 'Rent' && <span className="text-[10px] ml-1">/mo</span>}
                        </div>
                        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          prop.category === 'Rent' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'
                        }`}>
                          For {prop.category}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{prop.type}</span>
                    </div>
                </motion.div>
              ))}
              {properties.length === 0 && (
                <div className="col-span-full py-20 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-gray-100">
                  <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                  <p className="text-gray-400 font-medium">No properties listed yet. Start by adding your first flat!</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'chats' && (
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden flex h-[700px]">
              {/* Chat List */}
              <div className="w-1/3 border-r border-gray-100 flex flex-col">
                <div className="p-6 border-b border-gray-100">
                  <h3 className="text-xl font-bold text-gray-900">Messages</h3>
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
                              chat.buyerName[0].toUpperCase()
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-bold text-gray-900 truncate">{chat.buyerName}</p>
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
              <div className="flex-1 flex flex-col bg-gray-50/30">
                {selectedChat ? (
                  <>
                    <div className="p-6 bg-white border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl overflow-hidden bg-gray-100 border border-gray-100">
                          {selectedChat.propertyImage && <img src={selectedChat.propertyImage} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <div>
                          <p className="text-sm font-black text-gray-900 leading-tight">{selectedChat.buyerName}</p>
                          <p className="text-[10px] text-amber-600 font-black uppercase tracking-widest mt-0.5">Inquiry for: {selectedChat.propertyTitle}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setIsEditingNote(!isEditingNote)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                            isEditingNote 
                              ? 'bg-amber-500 text-white' 
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          <Plus className="w-3 h-3" />
                          {selectedChat.sellerNotes ? 'Edit Note' : 'Add Note'}
                        </button>
                      </div>
                    </div>
                    
                    <AnimatePresence>
                      {isEditingNote && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="px-6 py-4 bg-white border-b border-gray-100 overflow-hidden"
                        >
                          <div className="flex flex-col gap-3">
                            <textarea
                              value={noteText}
                              onChange={(e) => setNoteText(e.target.value)}
                              placeholder="Write a private note about this inquiry..."
                              className="w-full p-4 bg-gray-50 rounded-2xl border border-transparent focus:border-amber-500 focus:bg-white transition-all outline-none text-xs font-medium min-h-[80px] resize-none"
                            />
                            <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => setIsEditingNote(false)}
                                className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700"
                              >
                                Cancel
                              </button>
                              <button 
                                onClick={handleSaveNote}
                                className="px-4 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-black transition-all"
                              >
                                Save Note
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {selectedChat.sellerNotes && !isEditingNote && (
                      <div className="px-6 py-3 bg-amber-50 border-b border-amber-100 flex items-start gap-3">
                        <div className="p-1.5 bg-amber-500 text-white rounded-lg mt-0.5">
                          <AlertCircle className="w-3 h-3" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-0.5">Seller Note</p>
                          <p className="text-xs text-amber-900 font-medium">{selectedChat.sellerNotes}</p>
                        </div>
                      </div>
                    )}

                    <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
                      {chatMessages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.senderId === auth.currentUser?.uid ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[70%] p-4 rounded-2xl text-sm font-medium shadow-sm ${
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
                          placeholder="Type a message..."
                          className="w-full pl-6 pr-14 py-4 bg-gray-50 rounded-2xl border border-transparent focus:border-amber-500 focus:bg-white transition-all outline-none text-sm font-medium"
                        />
                        <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-900 text-white rounded-xl flex items-center justify-center hover:bg-black transition-all">
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                    <div className="w-20 h-20 bg-white rounded-[2rem] shadow-sm flex items-center justify-center text-gray-200 mb-6">
                      <MessageSquare className="w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Select a Conversation</h3>
                    <p className="text-gray-500">Choose a chat from the left to start messaging with potential buyers.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="space-y-6">
              {appointments.length === 0 ? (
                <div className="bg-white p-20 rounded-[2.5rem] shadow-sm border border-gray-100 text-center">
                  <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                  <p className="text-gray-400 font-medium">No booking requests yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {appointments.map((apt) => (
                    <div key={apt.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100 shrink-0 border border-gray-100">
                            {apt.propertyImage && <img src={apt.propertyImage} alt="" className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            <h4 className="font-black text-gray-900 mb-1">{apt.propertyTitle}</h4>
                            <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
                              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-amber-500" /> {apt.date}</span>
                              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-amber-500" /> {apt.time}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Buyer:</span>
                              <span className="text-xs font-black text-gray-900">{apt.buyerName}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {apt.status === 'pending' ? (
                            <>
                              <button 
                                onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                                className="px-6 py-2.5 bg-green-500 text-white rounded-xl font-bold text-sm hover:bg-green-600 transition-all shadow-lg shadow-green-500/20"
                              >
                                Confirm
                              </button>
                              <button 
                                onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}
                                className="px-6 py-2.5 bg-red-50 text-red-600 rounded-xl font-bold text-sm hover:bg-red-100 transition-all"
                              >
                                Decline
                              </button>
                            </>
                          ) : (
                            <span className={`px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-wider ${
                              apt.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {apt.status}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Buyer Message & Seller Notes */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-gray-50">
                        <div className="p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Buyer Message</p>
                          <p className="text-sm text-gray-600 italic">"{apt.message || 'No message provided'}"</p>
                        </div>
                        <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100/50">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Seller Notes</p>
                            <button 
                              onClick={() => {
                                if (isEditingBookingNote === apt.id) {
                                  setIsEditingBookingNote(null);
                                } else {
                                  setIsEditingBookingNote(apt.id);
                                  setBookingNoteText(apt.sellerNotes || '');
                                }
                              }}
                              className="text-[10px] font-black text-amber-600 uppercase tracking-widest hover:underline"
                            >
                              {isEditingBookingNote === apt.id ? 'Cancel' : (apt.sellerNotes ? 'Edit' : 'Add Note')}
                            </button>
                          </div>
                          
                          {isEditingBookingNote === apt.id ? (
                            <div className="space-y-3">
                              <textarea
                                value={bookingNoteText}
                                onChange={(e) => setBookingNoteText(e.target.value)}
                                placeholder="Write a private note about this booking..."
                                className="w-full p-3 bg-white rounded-xl border border-amber-200 outline-none text-xs font-medium min-h-[60px] resize-none"
                              />
                              <div className="flex justify-end">
                                <button 
                                  onClick={() => handleSaveBookingNote(apt.id)}
                                  className="px-4 py-1.5 bg-amber-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-amber-600 transition-all"
                                >
                                  Save Note
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm text-amber-900">
                              {apt.sellerNotes || 'No notes added yet.'}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="bg-white p-12 rounded-[2.5rem] shadow-sm border border-gray-100 text-center">
              <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center text-gray-300 mx-auto mb-6">
                <Clock className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Coming Soon</h3>
              <p className="text-gray-500">We are working on bringing {activeTab} features to your dashboard. Stay tuned!</p>
            </div>
          )}
        </div>
      </main>
    </div>

      {/* Add Property Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white p-8 rounded-[2.5rem] shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <h3 className="text-2xl font-bold text-gray-900 mb-6">List New Property</h3>
              <form onSubmit={handleAddProperty} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Property Title</label>
                  <input
                    type="text"
                    required
                    value={newProperty.title}
                    onChange={(e) => setNewProperty({ ...newProperty, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                    placeholder="e.g. Luxury 3BHK Apartment"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      value={newProperty.type}
                      onChange={(e) => setNewProperty({ ...newProperty, type: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                    >
                      <option>Flat</option>
                      <option>Villa</option>
                      <option>Plot</option>
                      <option>Commercial</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <div className="flex p-1 bg-gray-100 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setNewProperty({ ...newProperty, category: 'Sale' })}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                          newProperty.category === 'Sale' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                        }`}
                      >
                        Sale
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewProperty({ ...newProperty, category: 'Rent' })}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                          newProperty.category === 'Rent' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                        }`}
                      >
                        Rent
                      </button>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price {newProperty.category === 'Rent' ? '(per month)' : ''}</label>
                    <input
                      type="text"
                      required
                      value={newProperty.price}
                      onChange={(e) => setNewProperty({ ...newProperty, price: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                      placeholder={newProperty.category === 'Rent' ? 'e.g. 25,000' : 'e.g. 75,00,000'}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bedrooms</label>
                    <input
                      type="number"
                      value={newProperty.bedrooms}
                      onChange={(e) => setNewProperty({ ...newProperty, bedrooms: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                      placeholder="e.g. 3"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bathrooms</label>
                    <input
                      type="number"
                      value={newProperty.bathrooms}
                      onChange={(e) => setNewProperty({ ...newProperty, bathrooms: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                      placeholder="e.g. 2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Area (sqft)</label>
                    <input
                      type="text"
                      value={newProperty.area}
                      onChange={(e) => setNewProperty({ ...newProperty, area: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                      placeholder="e.g. 1200"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    required
                    value={newProperty.location}
                    onChange={(e) => setNewProperty({ ...newProperty, location: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                    placeholder="e.g. Worli, Mumbai"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    required
                    value={newProperty.description}
                    onChange={(e) => setNewProperty({ ...newProperty, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none h-24 resize-none"
                    placeholder="Describe the property features..."
                  />
                </div>

                {/* Media Upload Section */}
                <div className="space-y-8 pt-8 border-t border-gray-100">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <label className="block text-base font-black text-gray-900 tracking-tight">Property Gallery</label>
                        <p className="text-xs text-gray-500 font-medium">Upload between 5 to 15 high-quality images</p>
                      </div>
                      <div className="flex items-center gap-3">
                        {selectedImages.length > 0 && (
                          <button
                            type="button"
                            onClick={clearAllImages}
                            className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-600 transition-colors"
                          >
                            Clear All
                          </button>
                        )}
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${selectedImages.length < 5 ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'}`}>
                          {selectedImages.length} / 15 Selected
                        </span>
                      </div>
                    </div>
                    
                    <div 
                      className={`grid grid-cols-3 sm:grid-cols-4 gap-3 p-2 rounded-[2rem] border-2 border-dashed transition-all ${
                        isDragging ? 'border-amber-500 bg-amber-50/50' : 'border-transparent'
                      }`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                    >
                      {selectedImages.map((file, index) => (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          key={index} 
                          className="relative aspect-square rounded-2xl overflow-hidden group border border-gray-100 shadow-sm"
                        >
                          <img 
                            src={URL.createObjectURL(file)} 
                            alt="preview" 
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center backdrop-blur-[2px]">
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="p-2 bg-white/20 hover:bg-red-500 text-white rounded-xl transition-all hover:scale-110"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                          {index === 0 && (
                            <div className="absolute top-2 left-2 px-2 py-0.5 bg-amber-500 text-white text-[8px] font-black uppercase rounded-md shadow-lg">
                              Cover
                            </div>
                          )}
                        </motion.div>
                      ))}
                      
                      {selectedImages.length < 15 && (
                        <label className="aspect-square rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 hover:border-amber-500 hover:text-amber-500 hover:bg-amber-50/30 transition-all cursor-pointer group">
                          <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center group-hover:bg-amber-500/10 transition-colors mb-2">
                            <Upload className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-widest">Add Image</span>
                          <input 
                            type="file" 
                            multiple 
                            accept="image/*" 
                            onChange={handleImageChange} 
                            className="hidden" 
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="mb-4">
                      <label className="block text-base font-black text-gray-900 tracking-tight">Property Video Tour</label>
                      <p className="text-xs text-gray-500 font-medium">A short walkthrough of around 45 seconds (30s - 60s, max 60MB)</p>
                    </div>
                    
                    {selectedVideo ? (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative aspect-video rounded-[2rem] overflow-hidden bg-gray-900 group shadow-2xl border border-gray-800"
                      >
                        <video 
                          src={URL.createObjectURL(selectedVideo)} 
                          className="w-full h-full object-contain"
                          controls
                        />
                        <button
                          type="button"
                          onClick={() => setSelectedVideo(null)}
                          className="absolute top-4 right-4 p-3 bg-black/60 hover:bg-red-500 text-white rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-md"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </motion.div>
                    ) : (
                      <label className="w-full aspect-video rounded-[2rem] border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 hover:border-amber-500 hover:text-amber-500 hover:bg-amber-50/30 transition-all cursor-pointer group">
                        <div className="w-16 h-16 bg-gray-50 rounded-3xl flex items-center justify-center group-hover:bg-amber-500/10 transition-colors mb-4">
                          <Video className="w-8 h-8" />
                        </div>
                        <span className="text-sm font-black uppercase tracking-widest mb-1">Upload Video Tour</span>
                        <span className="text-[10px] font-medium opacity-60">MP4, MOV, WEBM (30-60s, Max 60MB)</span>
                        <input 
                          type="file" 
                          accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm" 
                          onChange={handleVideoChange} 
                          className="hidden" 
                        />
                      </label>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-all disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="flex-1 py-4 bg-amber-500 text-white rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {uploading ? (
                      <div className="flex flex-col items-center gap-2 w-full px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span className="text-xs">{uploadStatus} {Math.round(uploadProgress)}%</span>
                        </div>
                        <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                          <motion.div 
                            className="h-full bg-white"
                            initial={{ width: 0 }}
                            animate={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      'Post Listing'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Property Details Modal */}
      <AnimatePresence>
        {showDetailsModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDetailsModal(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-gray-50 flex items-center justify-between shrink-0">
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">{showDetailsModal.title}</h3>
                <button 
                  onClick={() => setShowDetailsModal(null)}
                  className="p-2 hover:bg-gray-100 rounded-2xl text-gray-400 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  <div className="space-y-8">
                    {/* Media Section */}
                    <div>
                      <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">Gallery</h4>
                      <div className="grid grid-cols-2 gap-4">
                        {showDetailsModal.images?.map((img: string, i: number) => (
                          <div key={i} className={`rounded-3xl overflow-hidden shadow-sm border border-gray-100 ${i === 0 ? 'col-span-2 aspect-video' : 'aspect-square'}`}>
                            <img src={img} alt="" className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {showDetailsModal.video && (
                      <div>
                        <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">Video Tour</h4>
                        <div className="aspect-video rounded-[2.5rem] overflow-hidden bg-black shadow-xl border border-gray-800">
                          <video src={showDetailsModal.video} controls className="w-full h-full object-contain" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-8">
                    <div>
                      <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">Property Info</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Price</p>
                          <p className="text-lg font-black text-amber-600">₹{showDetailsModal.price.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Type</p>
                          <p className="text-lg font-black text-gray-900">{showDetailsModal.type}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Area</p>
                          <p className="text-lg font-black text-gray-900">{showDetailsModal.area} sqft</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Location</p>
                          <p className="text-lg font-black text-gray-900">{showDetailsModal.location}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">Description</h4>
                      <p className="text-gray-600 leading-relaxed">{showDetailsModal.description}</p>
                    </div>

                    <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
                          <ShieldCheck className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-xs font-black text-amber-600 uppercase tracking-wider">Status</p>
                          <p className="text-lg font-black text-amber-900 uppercase">{showDetailsModal.status}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
