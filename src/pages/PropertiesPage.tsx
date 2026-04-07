import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Property } from '../types';
import { Building2, MapPin, IndianRupee, Search, Filter, SlidersHorizontal, X, Check, Ruler, Bed, Bath, Video, ChevronRight, ChevronLeft, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Header from '../components/Header';
import ChatWindow from '../components/ChatWindow';
import BookingModal from '../components/BookingModal';
import { auth } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';

import { PropertyImageSlideshow } from '../components/PropertyImageSlideshow';
import FavoriteButton from '../components/FavoriteButton';

export default function PropertiesPage() {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showFullScreenImage, setShowFullScreenImage] = useState<string | null>(null);
  const [advancedFilters, setAdvancedFilters] = useState({
    category: 'All',
    status: 'available',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    bathrooms: ''
  });

  useEffect(() => {
    const q = query(
      collection(db, 'properties'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const props = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Property[];
      setProperties(props);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'properties');
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const filteredProperties = properties.filter(prop => {
    const matchesSearch = prop.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         prop.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'All' || prop.type === filterType;
    const matchesCategory = advancedFilters.category === 'All' || prop.category === advancedFilters.category;
    const matchesStatus = advancedFilters.status === 'All' || prop.status === advancedFilters.status;
    
    const rawPrice = prop.price as any;
    const price = typeof rawPrice === 'string' ? Number(rawPrice.replace(/,/g, '')) : Number(rawPrice);
    const matchesMinPrice = !advancedFilters.minPrice || price >= Number(advancedFilters.minPrice);
    const matchesMaxPrice = !advancedFilters.maxPrice || price <= Number(advancedFilters.maxPrice);
    const matchesBedrooms = !advancedFilters.bedrooms || prop.bedrooms === Number(advancedFilters.bedrooms);
    const matchesBathrooms = !advancedFilters.bathrooms || prop.bathrooms === Number(advancedFilters.bathrooms);

    return matchesSearch && matchesType && matchesCategory && matchesStatus && matchesMinPrice && matchesMaxPrice && matchesBedrooms && matchesBathrooms;
  });

  const resetFilters = () => {
    setAdvancedFilters({
      category: 'All',
      status: 'available',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      bathrooms: ''
    });
    setFilterType('All');
    setSearchTerm('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Hero Header */}
          <div className="text-center mb-10 md:16">
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold text-gray-900 mb-4 md:mb-6 tracking-tight">
              Discover Your <span className="text-amber-500">Perfect Space</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto">
              Browse through our curated selection of verified properties from top sellers.
            </p>
          </div>

          {/* Search and Filters */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-4 md:p-6 rounded-3xl md:rounded-[2.5rem] shadow-2xl shadow-gray-200/50 border border-gray-100 mb-8 md:mb-12 flex flex-col md:flex-row gap-4 relative overflow-hidden group"
          >
            {/* Shimmer effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />
            
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by title or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 md:py-4 bg-gray-50 rounded-2xl border border-transparent focus:border-amber-500 focus:bg-white transition-all outline-none font-medium text-sm md:text-base"
              />
            </div>
            <div className="flex flex-wrap gap-3 md:gap-4">
              <div className="flex-1 md:flex-none relative md:min-w-[140px]">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 md:py-4 bg-gray-50 rounded-2xl border border-transparent focus:border-amber-500 focus:bg-white transition-all outline-none font-bold text-gray-700 appearance-none cursor-pointer text-sm md:text-base"
                >
                  <option>All Types</option>
                  <option>Flat</option>
                  <option>Villa</option>
                  <option>Plot</option>
                  <option>Commercial</option>
                </select>
              </div>

              <div className="flex-1 md:flex-none relative md:min-w-[140px]">
                <Check className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={advancedFilters.status}
                  onChange={(e) => setAdvancedFilters({ ...advancedFilters, status: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 md:py-4 bg-gray-50 rounded-2xl border border-transparent focus:border-amber-500 focus:bg-white transition-all outline-none font-bold text-gray-700 appearance-none cursor-pointer text-sm md:text-base"
                >
                  <option value="All">All Status</option>
                  <option value="available">Available</option>
                  <option value="sold">Sold</option>
                </select>
              </div>

              <button 
                onClick={() => setShowFilters(true)}
                className={`p-3 md:p-4 rounded-2xl transition-all shadow-lg shrink-0 ${
                  Object.values(advancedFilters).some((v, i) => {
                    // Skip status if it's 'available' (default)
                    if (Object.keys(advancedFilters)[i] === 'status' && v === 'available') return false;
                    return v !== '' && v !== 'All';
                  }) 
                    ? 'bg-amber-500 text-white shadow-amber-500/20' 
                    : 'bg-gray-900 text-white shadow-gray-900/20 hover:bg-black'
                }`}
              >
                <SlidersHorizontal className="w-5 h-5 md:w-6 md:h-6" />
              </button>
            </div>
          </motion.div>

          {/* Properties Grid */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <AnimatePresence mode="popLayout">
                {filteredProperties.map((prop) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    key={prop.id}
                    onClick={() => {
                      if (!auth.currentUser) {
                        navigate('/login');
                        return;
                      }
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
                        {prop.status === 'sold' && (
                          <span className="px-3 py-1 bg-red-500/90 backdrop-blur-md text-white text-xs font-bold rounded-full shadow-sm uppercase tracking-wider">
                            Sold
                          </span>
                        )}
                      </div>
                      <div className="absolute top-4 right-4 z-20">
                        <FavoriteButton propertyId={prop.id} />
                      </div>
                      {prop.video && (
                        <div className="absolute bottom-4 right-4 w-10 h-10 bg-black/60 backdrop-blur-md rounded-xl flex items-center justify-center text-white">
                          <Video className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    
                    <div className="p-6 md:p-8">
                      <div className="flex items-center justify-between mb-2 md:mb-3">
                        <div className="flex items-center gap-2 text-amber-600 text-xs md:text-sm font-bold">
                          <MapPin className="w-3.5 h-3.5 md:w-4 md:h-4" />
                          {prop.location}
                        </div>
                        {prop.area && (
                          <div className="flex items-center gap-1 text-gray-400 text-xs font-medium">
                            <Ruler className="w-3 h-3" />
                            {prop.area} sqft
                          </div>
                        )}
                      </div>
                      <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 md:4 group-hover:text-amber-500 transition-colors">
                        {prop.title}
                      </h3>
                      
                      <div className="flex items-center gap-4 mb-4 md:mb-6">
                        {prop.bedrooms && (
                          <div className="flex items-center gap-1.5 text-gray-500 text-sm">
                            <Bed className="w-4 h-4" />
                            {prop.bedrooms} Bed
                          </div>
                        )}
                        {prop.bathrooms && (
                          <div className="flex items-center gap-1.5 text-gray-500 text-sm">
                            <Bath className="w-4 h-4" />
                            {prop.bathrooms} Bath
                          </div>
                        )}
                      </div>

                      <p className="text-gray-500 text-xs md:text-sm line-clamp-2 mb-4 md:6 leading-relaxed">
                        {prop.description}
                      </p>
                      
                      <div className="flex items-center justify-between pt-4 md:6 border-t border-gray-50">
                        <div className="flex items-center text-xl md:text-2xl font-black text-gray-900">
                          <IndianRupee className="w-4 h-4 md:w-5 md:h-5" />
                          {typeof prop.price === 'number' ? prop.price.toLocaleString('en-IN') : prop.price}
                          {prop.category === 'Rent' && <span className="text-xs text-gray-400 font-bold ml-1">/mo</span>}
                        </div>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProperty(prop);
                            setShowChat(false); // Ensure chat is closed if we want details
                          }}
                          className="px-4 md:px-6 py-2 md:py-2.5 bg-gray-900 text-white text-xs md:text-sm font-bold rounded-xl hover:bg-black transition-all"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {filteredProperties.length === 0 && (
                <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-gray-100">
                  <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center text-gray-300 mx-auto mb-6">
                    <Search className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">No properties found</h3>
                  <p className="text-gray-500">Try adjusting your search or filters to find what you're looking for.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Advanced Filters Modal */}
      <AnimatePresence>
        {showFilters && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFilters(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white p-6 md:p-8 rounded-[2.5rem] shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-gray-900">Advanced Filters</h3>
                <button 
                  onClick={() => setShowFilters(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Category Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">I am looking for</label>
                    <div className="flex p-1 bg-gray-100 rounded-2xl">
                      {['All', 'Sale', 'Rent'].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setAdvancedFilters({ ...advancedFilters, category: cat })}
                          className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                            advancedFilters.category === cat ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                          }`}
                        >
                          {cat === 'All' ? 'Everything' : `For ${cat}`}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">Property Status</label>
                    <div className="flex p-1 bg-gray-100 rounded-2xl">
                      {[
                        { id: 'All', label: 'All' },
                        { id: 'available', label: 'Available' },
                        { id: 'sold', label: 'Sold' }
                      ].map((stat) => (
                        <button
                          key={stat.id}
                          onClick={() => setAdvancedFilters({ ...advancedFilters, status: stat.id })}
                          className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                            advancedFilters.status === stat.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                          }`}
                        >
                          {stat.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">Price Range (₹)</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        placeholder="Min Price"
                        value={advancedFilters.minPrice}
                        onChange={(e) => setAdvancedFilters({ ...advancedFilters, minPrice: e.target.value })}
                        className="w-full pl-9 pr-4 py-3 bg-gray-50 rounded-xl border border-transparent focus:border-amber-500 focus:bg-white outline-none transition-all text-sm"
                      />
                    </div>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        placeholder="Max Price"
                        value={advancedFilters.maxPrice}
                        onChange={(e) => setAdvancedFilters({ ...advancedFilters, maxPrice: e.target.value })}
                        className="w-full pl-9 pr-4 py-3 bg-gray-50 rounded-xl border border-transparent focus:border-amber-500 focus:bg-white outline-none transition-all text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Bedrooms & Bathrooms */}
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">Bedrooms</label>
                    <div className="flex flex-wrap gap-2">
                      {['1', '2', '3', '4', '5+'].map((num) => (
                        <button
                          key={num}
                          onClick={() => setAdvancedFilters({ 
                            ...advancedFilters, 
                            bedrooms: advancedFilters.bedrooms === num ? '' : num 
                          })}
                          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
                            advancedFilters.bedrooms === num 
                              ? 'bg-amber-500 text-white border-amber-500' 
                              : 'bg-white text-gray-600 border-gray-100 hover:border-gray-200'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">Bathrooms</label>
                    <div className="flex flex-wrap gap-2">
                      {['1', '2', '3', '4+'].map((num) => (
                        <button
                          key={num}
                          onClick={() => setAdvancedFilters({ 
                            ...advancedFilters, 
                            bathrooms: advancedFilters.bathrooms === num ? '' : num 
                          })}
                          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
                            advancedFilters.bathrooms === num 
                              ? 'bg-amber-500 text-white border-amber-500' 
                              : 'bg-white text-gray-600 border-gray-100 hover:border-gray-200'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mt-10">
                <button
                  onClick={resetFilters}
                  className="flex-1 py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                >
                  Reset All
                </button>
                <button
                  onClick={() => setShowFilters(false)}
                  className="flex-1 py-4 bg-amber-500 text-white rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Property Details Modal */}
      <AnimatePresence>
        {selectedProperty && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProperty(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-gray-50 flex items-center justify-between shrink-0">
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">{selectedProperty.title}</h3>
                <button 
                  onClick={() => setSelectedProperty(null)}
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
                      <div className="relative group">
                        <div className="aspect-video rounded-[2.5rem] overflow-hidden bg-gray-100 shadow-xl border border-gray-100 relative">
                          <AnimatePresence mode="wait">
                            <motion.img
                              key={activeImageIndex}
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              src={selectedProperty.images?.[activeImageIndex]}
                              alt=""
                              className="w-full h-full object-cover cursor-zoom-in"
                              onClick={() => setShowFullScreenImage(selectedProperty.images?.[activeImageIndex] || null)}
                            />
                          </AnimatePresence>
                          
                          {selectedProperty.images && selectedProperty.images.length > 1 && (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveImageIndex((prev) => (prev === 0 ? selectedProperty.images!.length - 1 : prev - 1));
                                }}
                                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 backdrop-blur-md rounded-2xl text-gray-900 shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-white"
                              >
                                <ChevronLeft className="w-6 h-6" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveImageIndex((prev) => (prev === selectedProperty.images!.length - 1 ? 0 : prev + 1));
                                }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/80 backdrop-blur-md rounded-2xl text-gray-900 shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-white"
                              >
                                <ChevronRight className="w-6 h-6" />
                              </button>
                            </>
                          )}
                          
                          <button
                            onClick={() => setShowFullScreenImage(selectedProperty.images?.[activeImageIndex] || null)}
                            className="absolute bottom-4 right-4 p-3 bg-black/40 backdrop-blur-md rounded-2xl text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-black/60"
                          >
                            <Maximize2 className="w-5 h-5" />
                          </button>

                          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                            {selectedProperty.images?.map((_, i) => (
                              <div
                                key={i}
                                className={`w-1.5 h-1.5 rounded-full transition-all ${
                                  i === activeImageIndex ? 'bg-white w-4' : 'bg-white/40'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Thumbnails */}
                      <div className="flex gap-3 mt-4 overflow-x-auto pb-2 scrollbar-hide">
                        {selectedProperty.images?.map((img: string, i: number) => (
                          <button
                            key={i}
                            onClick={() => setActiveImageIndex(i)}
                            className={`relative shrink-0 w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                              i === activeImageIndex ? 'border-amber-500 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                            }`}
                          >
                            <img src={img} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>

                    {selectedProperty.video && (
                      <div>
                        <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">Video Tour</h4>
                        <div className="aspect-video rounded-[2.5rem] overflow-hidden bg-black shadow-xl border border-gray-800">
                          <video src={selectedProperty.video} controls className="w-full h-full object-contain" />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-black text-amber-600 uppercase tracking-wider mb-1">Listed By</p>
                        <p className="text-xl font-black text-gray-900">{selectedProperty.sellerName}</p>
                      </div>
                      <div className="px-4 py-2 bg-green-50 text-green-700 text-xs font-black rounded-full uppercase tracking-widest border border-green-100">
                        Verified Seller
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">Property Info</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Price</p>
                          <p className="text-lg font-black text-amber-600">₹{selectedProperty.price.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Type</p>
                          <p className="text-lg font-black text-gray-900">{selectedProperty.type}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Area</p>
                          <p className="text-lg font-black text-gray-900">{selectedProperty.area} sqft</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl">
                          <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Location</p>
                          <p className="text-lg font-black text-gray-900">{selectedProperty.location}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 border border-gray-100 rounded-2xl flex items-center gap-3">
                        <Bed className="w-5 h-5 text-amber-500" />
                        <div>
                          <p className="text-[10px] font-black text-gray-400 uppercase">Bedrooms</p>
                          <p className="text-base font-black text-gray-900">{selectedProperty.bedrooms}</p>
                        </div>
                      </div>
                      <div className="p-4 border border-gray-100 rounded-2xl flex items-center gap-3">
                        <Bath className="w-5 h-5 text-amber-500" />
                        <div>
                          <p className="text-[10px] font-black text-gray-400 uppercase">Bathrooms</p>
                          <p className="text-base font-black text-gray-900">{selectedProperty.bathrooms}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4">Description</h4>
                      <p className="text-gray-600 leading-relaxed">{selectedProperty.description}</p>
                    </div>

                    <div className="pt-8 border-t border-gray-100 flex gap-4">
                      <button 
                        onClick={() => {
                          if (!auth.currentUser) {
                            navigate('/login');
                            return;
                          }
                          setShowChat(true);
                        }}
                        className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-gray-900/20"
                      >
                        Contact Seller
                      </button>
                      <button 
                        onClick={() => {
                          if (!auth.currentUser) {
                            navigate('/login');
                            return;
                          }
                          setShowBooking(true);
                        }}
                        className="flex-1 py-4 bg-amber-500 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-amber-600 transition-all shadow-xl shadow-amber-500/20"
                      >
                        Book Visit
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {showChat && selectedProperty && (
          <ChatWindow 
            property={selectedProperty} 
            onClose={() => setShowChat(false)} 
          />
        )}
      </AnimatePresence>

      {/* Booking Modal */}
      <AnimatePresence>
        {showBooking && selectedProperty && (
          <BookingModal 
            property={selectedProperty} 
            onClose={() => setShowBooking(false)}
            onSuccess={() => {
              setShowBooking(false);
              setBookingSuccess(true);
              setTimeout(() => setBookingSuccess(false), 5000);
            }}
          />
        )}
      </AnimatePresence>

      {/* Full Screen Image View */}
      <AnimatePresence>
        {showFullScreenImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black flex items-center justify-center p-4 md:p-10"
          >
            <button
              onClick={() => setShowFullScreenImage(null)}
              className="absolute top-6 right-6 p-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl backdrop-blur-md transition-all z-10"
            >
              <X className="w-8 h-8" />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={showFullScreenImage}
              alt="Full screen"
              className="max-w-full max-h-full object-contain rounded-3xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booking Success Toast */}
      <AnimatePresence>
        {bookingSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[150] px-8 py-4 bg-green-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl flex items-center gap-3"
          >
            <Check className="w-6 h-6" />
            Booking Request Sent Successfully!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
