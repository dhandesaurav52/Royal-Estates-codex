import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Clock, Check, AlertCircle, Building2, MapPin, IndianRupee } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Property, Appointment } from '../types';

interface BookingModalProps {
  property: Property;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BookingModal({ property, onClose, onSuccess }: BookingModalProps) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    setError(null);

    try {
      const appointmentsRef = collection(db, 'appointments');
      const newAppointment: Omit<Appointment, 'id'> = {
        propertyId: property.id,
        propertyTitle: property.title,
        propertyImage: property.images?.[0],
        sellerId: property.sellerId,
        buyerId: auth.currentUser.uid,
        sellerName: property.sellerName,
        buyerName: auth.currentUser.displayName || auth.currentUser.email || 'Buyer',
        date,
        time,
        status: 'pending',
        createdAt: new Date().toISOString(),
        message: message.trim() || undefined
      };

      await addDoc(appointmentsRef, newAppointment);
      onSuccess();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'appointments');
      setError('Failed to book appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Get tomorrow's date for min date input
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-lg bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-gray-50 flex items-center justify-between shrink-0">
          <h3 className="text-2xl font-black text-gray-900 tracking-tight">Book a Visit</h3>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-2xl text-gray-400 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto max-h-[80vh]">
          {/* Property Summary */}
          <div className="flex gap-4 p-4 bg-gray-50 rounded-3xl mb-8 border border-gray-100">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-200 shrink-0">
              {property.images?.[0] && <img src={property.images[0]} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-black text-gray-900 truncate mb-1">{property.title}</h4>
              <div className="flex items-center gap-2 text-amber-600 text-[10px] font-black uppercase tracking-widest mb-1">
                <MapPin className="w-3 h-3" />
                {property.location}
              </div>
              <div className="flex items-center text-sm font-black text-gray-900">
                <IndianRupee className="w-3 h-3" />
                {property.price.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Select Date</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="date"
                    required
                    min={minDate}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border border-transparent focus:border-amber-500 focus:bg-white outline-none transition-all text-sm font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Select Time</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl border border-transparent focus:border-amber-500 focus:bg-white outline-none transition-all text-sm font-bold appearance-none"
                  >
                    <option value="">Time Slot</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="12:00 PM">12:00 PM</option>
                    <option value="01:00 PM">01:00 PM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="03:00 PM">03:00 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="05:00 PM">05:00 PM</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Message (Optional)</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Any specific questions or requirements?"
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl border border-transparent focus:border-amber-500 focus:bg-white outline-none transition-all text-sm font-medium h-32 resize-none"
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-bold">
                <AlertCircle className="w-5 h-5" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-gray-900/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Confirm Booking
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
