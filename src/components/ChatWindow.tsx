import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, User, Building2, MessageSquare, MapPin } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp, doc, updateDoc, getDocs, limit } from 'firebase/firestore';
import { Chat, Message, Property } from '../types';

interface ChatWindowProps {
  property: Property;
  onClose: () => void;
}

export default function ChatWindow({ property, onClose }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [chatId, setChatId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!auth.currentUser) return;

    const findOrCreateChat = async () => {
      try {
        // Check if chat already exists
        const chatsRef = collection(db, 'chats');
        const q = query(
          chatsRef,
          where('propertyId', '==', property.id),
          where('participants', 'array-contains', auth.currentUser?.uid),
          limit(1)
        );

        const snapshot = await getDocs(q);
        let currentChatId: string;

        if (snapshot.empty) {
          // Create new chat
          const newChat: Omit<Chat, 'id'> = {
            participants: [auth.currentUser!.uid, property.sellerId],
            propertyId: property.id,
            propertyTitle: property.title,
            propertyImage: property.images?.[0],
            updatedAt: new Date().toISOString(),
            sellerId: property.sellerId,
            buyerId: auth.currentUser!.uid,
            sellerName: property.sellerName,
            buyerName: auth.currentUser!.displayName || auth.currentUser!.email || 'Buyer'
          };
          const docRef = await addDoc(chatsRef, newChat);
          currentChatId = docRef.id;
        } else {
          currentChatId = snapshot.docs[0].id;
        }

        setChatId(currentChatId);

        // Listen for messages
        const messagesRef = collection(db, 'chats', currentChatId, 'messages');
        const messagesQuery = query(messagesRef, orderBy('createdAt', 'asc'));

        const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
          const msgs = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Message[];
          setMessages(msgs);
          setLoading(false);

          // Update lastReadBy for current user
          if (currentChatId && auth.currentUser) {
            const chatRef = doc(db, 'chats', currentChatId);
            updateDoc(chatRef, {
              [`lastReadBy.${auth.currentUser.uid}`]: new Date().toISOString()
            }).catch(err => console.error("Error updating lastReadBy:", err));
          }

          // Scroll to bottom
          setTimeout(() => {
            scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
          }, 100);
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, `chats/${currentChatId}/messages`);
        });

        return unsubscribe;
      } catch (error) {
        console.error('Error in findOrCreateChat:', error);
        setLoading(false);
      }
    };

    const unsubscribePromise = findOrCreateChat();
    return () => {
      unsubscribePromise.then(unsubscribe => unsubscribe?.());
    };
  }, [property, auth.currentUser]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatId || !auth.currentUser) return;

    const messageText = newMessage.trim();
    setNewMessage('');

    try {
      const messagesRef = collection(db, 'chats', chatId, 'messages');
      await addDoc(messagesRef, {
        chatId,
        senderId: auth.currentUser.uid,
        senderName: auth.currentUser.displayName || auth.currentUser.email || 'User',
        text: messageText,
        createdAt: new Date().toISOString()
      });

      // Update last message in chat
      const chatRef = doc(db, 'chats', chatId);
      await updateDoc(chatRef, {
        lastMessage: messageText,
        lastMessageAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `chats/${chatId}/messages`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="fixed bottom-6 right-6 w-full max-w-[400px] bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 z-[110] flex flex-col h-[600px] overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 bg-gray-900 text-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest leading-none mb-1">Chat with Seller</h3>
            <p className="text-xs text-gray-400 font-bold truncate max-w-[200px]">{property.title}</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-white/10 rounded-xl transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Property Info Bar */}
      <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-200">
          {property.images?.[0] && <img src={property.images[0]} alt="" className="w-full h-full object-cover" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Seller</p>
          <p className="text-xs font-black text-gray-900 truncate">{property.sellerName}</p>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50"
      >
        {/* Property Summary Card */}
        <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm mb-6">
          <div className="flex gap-4">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100 shrink-0">
              {property.images?.[0] && <img src={property.images[0]} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-black text-gray-900 truncate mb-1">{property.title}</h4>
              <p className="text-xs text-amber-600 font-black mb-2">₹{property.price.toLocaleString('en-IN')}{property.category === 'Rent' ? '/mo' : ''}</p>
              <div className="flex items-center gap-2 text-[10px] text-gray-500 font-bold">
                <MapPin className="w-3 h-3" />
                {property.location}
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                <User className="w-3 h-3" />
              </div>
              <span className="text-[10px] font-black text-gray-900">{property.sellerName}</span>
            </div>
            <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">Verified Seller</span>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-gray-300 mb-4 shadow-sm">
              <MessageSquare className="w-8 h-8" />
            </div>
            <p className="text-sm font-bold text-gray-900 mb-1">Start a conversation</p>
            <p className="text-xs text-gray-500 mb-6">Ask the seller about availability, pricing, or schedule a visit.</p>
            
            <button
              onClick={() => {
                const text = `Hi, I'm interested in "${property.title}". Is it still available?`;
                setNewMessage(text);
                // We don't auto-send, just pre-populate as requested
              }}
              className="px-6 py-3 bg-amber-50 text-amber-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-amber-100 transition-all border border-amber-100"
            >
              Pre-fill Inquiry
            </button>
          </div>
        ) : (
          messages.map((msg) => (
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
          ))
        )}
      </div>

      {/* Input Area */}
      <form 
        onSubmit={handleSendMessage}
        className="p-6 bg-white border-t border-gray-100 shrink-0"
      >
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
    </motion.div>
  );
}
