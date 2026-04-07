import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, handleFirestoreError, OperationType } from '../../lib/firebase';
import { Ad } from '../../types';
import { Plus, Trash2, Edit2, Eye, EyeOff, Image as ImageIcon, Upload, Loader2 } from 'lucide-react';
import { PropertyImageSlideshow } from '../../components/PropertyImageSlideshow';

export default function AdminAdsManager() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState<Partial<Ad>>({
    title: '',
    imageUrl: '',
    images: [],
    redirectUrl: '',
    position: 'mid',
    isActive: true,
    backgroundColor: '#ffffff',
    textColor: '#111827',
    borderRadius: '1rem',
    height: 'auto',
    animation: 'fade',
    carouselAnimation: 'fade',
    textAlign: 'center',
    containerType: 'full',
    gridColumns: 1
  });

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'ads'), (snapshot) => {
      setAds(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ad)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'ads');
    });
    return unsubscribe;
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(doc(db, 'ads', editingId), formData);
        setEditingId(null);
      } else {
        await addDoc(collection(db, 'ads'), formData);
        setIsAdding(false);
      }
      setFormData({ 
        title: '', 
        imageUrl: '', 
        images: [], 
        redirectUrl: '', 
        position: 'mid', 
        isActive: true,
        backgroundColor: '#ffffff',
        textColor: '#111827',
        borderRadius: '1rem',
        height: 'auto',
        animation: 'fade',
        carouselAnimation: 'fade',
        textAlign: 'center',
        containerType: 'full',
        gridColumns: 1
      });
    } catch (error) {
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, 'ads');
    }
  };

  const deleteAd = async (id: string) => {
    if (confirm('Delete this ad?')) {
      try {
        await deleteDoc(doc(db, 'ads', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `ads/${id}`);
      }
    }
  };

  const addImageUrl = () => {
    if (newImageUrl.trim()) {
      setFormData({
        ...formData,
        images: [...(formData.images || []), newImageUrl.trim()]
      });
      setNewImageUrl('');
    }
  };

  const removeImageUrl = (index: number) => {
    setFormData({
      ...formData,
      images: (formData.images || []).filter((_, i) => i !== index)
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const storageRef = ref(storage, `ads/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        const url = await getDownloadURL(snapshot.ref);
        uploadedUrls.push(url);
      }

      setFormData(prev => ({
        ...prev,
        images: [...(prev.images || []), ...uploadedUrls]
      }));
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload images. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Ads Manager</h2>
          <p className="text-gray-500">Manage promotional banners and advertisements.</p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center px-6 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Ad
        </button>
      </div>

      {(isAdding || editingId) && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <h3 className="text-xl font-bold mb-6">{editingId ? 'Edit Ad' : 'New Ad'}</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title (Optional)</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Position</label>
                <select
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value as any })}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                >
                  <option value="top">Top</option>
                  <option value="mid">Middle</option>
                  <option value="bottom">Bottom</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
              <input
                type="text"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Redirect URL</label>
              <input
                type="text"
                value={formData.redirectUrl}
                onChange={(e) => setFormData({ ...formData, redirectUrl: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">Ad Images</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500">Upload from Device</p>
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-xl hover:border-amber-500 hover:bg-amber-50 transition-all cursor-pointer group">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      {isUploading ? (
                        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
                      ) : (
                        <>
                          <Upload className="w-8 h-8 text-gray-400 group-hover:text-amber-500 mb-2" />
                          <p className="text-sm text-gray-500 group-hover:text-amber-600">Click to upload images</p>
                        </>
                      )}
                    </div>
                    <input 
                      type="file" 
                      className="hidden" 
                      multiple 
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                    />
                  </label>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500">Add via URL</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="Enter image URL..."
                      className="flex-1 px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                    />
                    <button
                      type="button"
                      onClick={addImageUrl}
                      className="px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-black transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {formData.images && formData.images.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Image List</p>
                    <div className="space-y-2">
                      {formData.images.map((url, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg group">
                          <ImageIcon className="w-4 h-4 text-gray-400 shrink-0" />
                          <span className="text-xs text-gray-600 truncate flex-1">{url}</span>
                          <button
                            type="button"
                            onClick={() => removeImageUrl(index)}
                            className="p-1 text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Slideshow Preview</p>
                    <div className="w-full aspect-video bg-gray-100 rounded-2xl overflow-hidden relative border border-gray-100">
                      <PropertyImageSlideshow 
                        images={formData.images} 
                        title={formData.title || 'Preview'} 
                        className="w-full h-full object-cover"
                      />
                      {formData.images.length > 1 && (
                        <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[10px] font-bold text-white uppercase">
                          Blink Effect Active
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-6">
              <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Ad Styling</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Background Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={formData.backgroundColor || '#ffffff'}
                      onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                      className="h-10 w-20 rounded border border-gray-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.backgroundColor || '#ffffff'}
                      onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                      className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Text Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={formData.textColor || '#111827'}
                      onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
                      className="h-10 w-20 rounded border border-gray-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.textColor || '#111827'}
                      onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
                      className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Text Alignment</label>
                  <div className="flex p-1 bg-white rounded-xl border border-gray-200">
                    {(['left', 'center', 'right'] as const).map((align) => (
                      <button
                        key={align}
                        type="button"
                        onClick={() => setFormData({ ...formData, textAlign: align })}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                          formData.textAlign === align 
                            ? 'bg-amber-500 text-white shadow-sm' 
                            : 'text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {align.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Border Radius</label>
                  <select
                    value={formData.borderRadius || '1rem'}
                    onChange={(e) => setFormData({ ...formData, borderRadius: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                  >
                    <option value="0px">None</option>
                    <option value="0.5rem">Small (0.5rem)</option>
                    <option value="1rem">Medium (1rem)</option>
                    <option value="2rem">Large (2rem)</option>
                    <option value="9999px">Full (Pill)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Entrance Animation</label>
                  <select
                    value={formData.animation || 'fade'}
                    onChange={(e) => setFormData({ ...formData, animation: e.target.value as any })}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                  >
                    <option value="none">None</option>
                    <option value="fade">Fade In</option>
                    <option value="slide">Slide Up</option>
                    <option value="zoom">Zoom In</option>
                    <option value="rotate">Rotate In</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Carousel Animation</label>
                  <select
                    value={formData.carouselAnimation || 'fade'}
                    onChange={(e) => setFormData({ ...formData, carouselAnimation: e.target.value as any })}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                  >
                    <option value="fade">Fade</option>
                    <option value="slide">Slide</option>
                    <option value="zoom">Zoom</option>
                    <option value="rotate">Rotate</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Container Type</label>
                  <div className="flex p-1 bg-white rounded-xl border border-gray-200">
                    {(['full', 'contained'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, containerType: type })}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                          formData.containerType === type 
                            ? 'bg-amber-500 text-white shadow-sm' 
                            : 'text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {type.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {formData.containerType === 'contained' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Grid Columns (Desktop)</label>
                    <select
                      value={formData.gridColumns || 1}
                      onChange={(e) => setFormData({ ...formData, gridColumns: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                    >
                      <option value={1}>1 Column</option>
                      <option value={2}>2 Columns</option>
                      <option value={3}>3 Columns</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Display Height</label>
                  <select
                    value={formData.height || 'auto'}
                    onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                  >
                    <option value="auto">Auto (Content Based)</option>
                    <option value="200px">Fixed (200px)</option>
                    <option value="300px">Fixed (300px)</option>
                    <option value="400px">Fixed (400px)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={() => { setIsAdding(false); setEditingId(null); }}
                className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors"
              >
                {editingId ? 'Update Ad' : 'Create Ad'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ads.map((ad) => (
          <div key={ad.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 group">
            <div className="relative h-40">
              <PropertyImageSlideshow 
                images={ad.images && ad.images.length > 0 ? ad.images : (ad.imageUrl ? [ad.imageUrl] : [])} 
                title={ad.title || 'Ad'} 
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2 flex gap-2">
                <span className="px-2 py-1 bg-black/50 text-white text-xs font-bold rounded uppercase">
                  {ad.position}
                </span>
                {!ad.isActive && (
                  <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded uppercase">
                    Inactive
                  </span>
                )}
              </div>
            </div>
            <div className="p-4 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-gray-900">{ad.title || 'Untitled Ad'}</h4>
                <p className="text-xs text-gray-500 truncate max-w-[200px]">{ad.redirectUrl}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => { 
                    setEditingId(ad.id); 
                    setFormData({
                      ...ad,
                      backgroundColor: ad.backgroundColor || '#ffffff',
                      textColor: ad.textColor || '#111827',
                      borderRadius: ad.borderRadius || '1rem',
                      height: ad.height || 'auto',
                      animation: ad.animation || 'fade',
                      carouselAnimation: ad.carouselAnimation || 'fade',
                      textAlign: ad.textAlign || 'center',
                      containerType: ad.containerType || 'full',
                      gridColumns: ad.gridColumns || 1
                    }); 
                  }}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => deleteAd(ad.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
