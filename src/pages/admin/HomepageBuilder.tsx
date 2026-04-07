import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, writeBatch } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, handleFirestoreError, OperationType } from '../../lib/firebase';
import { HomepageSection, SectionType } from '../../types';
import { Plus, Trash2, GripVertical, Eye, EyeOff, Edit2, Save, X, Database, Image as ImageIcon, Upload, Loader2, Crop } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { PropertyImageSlideshow } from '../../components/PropertyImageSlideshow';
import { ImageCropper } from '../../components/ImageCropper';

export default function AdminHomepageBuilder() {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [formData, setFormData] = useState<Partial<HomepageSection>>({
    type: 'hero',
    title: '',
    subtitle: '',
    ctaText: '',
    ctaLink: '',
    isActive: true,
    order: 0,
    content: '',
    images: [],
    titleColor: '#111827',
    subtitleColor: '#4b5563',
    backgroundColor: '#ffffff',
    textAlign: 'center',
    titleFont: 'font-sans',
    subtitleFont: 'font-sans',
    paddingTop: '6rem',
    paddingBottom: '6rem',
    borderRadius: '0px',
    animation: 'fade',
    carouselAnimation: 'fade'
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const q = query(collection(db, 'homepage_sections'), orderBy('order', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSections(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HomepageSection)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'homepage_sections');
    });
    return unsubscribe;
  }, []);

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = sections.findIndex((s) => s.id === active.id);
      const newIndex = sections.findIndex((s) => s.id === over.id);
      let newSections = arrayMove(sections, oldIndex, newIndex);
      
      // Ensure footer is always last
      const footerIndex = newSections.findIndex(s => s.type === 'footer');
      if (footerIndex !== -1 && footerIndex !== newSections.length - 1) {
        const footer = newSections.splice(footerIndex, 1)[0];
        newSections.push(footer);
      }

      setSections(newSections);

      try {
        // Update order in Firestore
        const batch = writeBatch(db);
        newSections.forEach((section, index) => {
          const ref = doc(db, 'homepage_sections', section.id);
          batch.update(ref, { order: index });
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'homepage_sections');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(doc(db, 'homepage_sections', editingId), formData);
        setEditingId(null);
      } else {
        const footerIndex = sections.findIndex(s => s.type === 'footer');
        const newOrder = footerIndex !== -1 ? footerIndex : sections.length;

        const batch = writeBatch(db);
        
        // Push existing sections down if they are at or after the insertion point
        sections.forEach(s => {
          if (s.order >= newOrder) {
            batch.update(doc(db, 'homepage_sections', s.id), { order: s.order + 1 });
          }
        });

        const newDocRef = doc(collection(db, 'homepage_sections'));
        batch.set(newDocRef, {
          ...formData,
          order: newOrder
        });
        
        await batch.commit();
        setIsAdding(false);
      }
      setFormData({ 
        type: 'hero', 
        title: '', 
        subtitle: '', 
        isActive: true, 
        images: [],
        titleColor: '#111827',
        subtitleColor: '#4b5563',
        backgroundColor: '#ffffff',
        textAlign: 'center',
        titleFont: 'font-sans',
        subtitleFont: 'font-sans',
        paddingTop: '6rem',
        paddingBottom: '6rem',
        borderRadius: '0px',
        animation: 'fade',
        carouselAnimation: 'fade',
        containerType: 'full',
        gridColumns: 1
      });
    } catch (error) {
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, 'homepage_sections');
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    try {
      await updateDoc(doc(db, 'homepage_sections', id), { isActive: !current });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `homepage_sections/${id}`);
    }
  };

  const deleteSection = async (id: string) => {
    if (confirm('Are you sure you want to delete this section?')) {
      try {
        await deleteDoc(doc(db, 'homepage_sections', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `homepage_sections/${id}`);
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

    const fileList = Array.from(files);
    setPendingFiles(fileList);
    
    // Start with the first file
    const reader = new FileReader();
    reader.onload = () => {
      setImageToCrop(reader.result as string);
    };
    reader.readAsDataURL(fileList[0]);
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    setIsUploading(true);
    const currentFile = pendingFiles[0];
    setImageToCrop(null);

    try {
      const storageRef = ref(storage, `homepage/${Date.now()}_${currentFile.name}`);
      const snapshot = await uploadBytes(storageRef, croppedBlob);
      const url = await getDownloadURL(snapshot.ref);

      setFormData(prev => ({
        ...prev,
        images: [...(prev.images || []), url]
      }));

      // Process next file if any
      const remainingFiles = pendingFiles.slice(1);
      setPendingFiles(remainingFiles);

      if (remainingFiles.length > 0) {
        const reader = new FileReader();
        reader.onload = () => {
          setImageToCrop(reader.result as string);
        };
        reader.readAsDataURL(remainingFiles[0]);
      }
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCropCancel = () => {
    setImageToCrop(null);
    const remainingFiles = pendingFiles.slice(1);
    setPendingFiles(remainingFiles);

    if (remainingFiles.length > 0) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageToCrop(reader.result as string);
      };
      reader.readAsDataURL(remainingFiles[0]);
    }
  };

  const seedInitialData = async () => {
    const initialSections: Partial<HomepageSection>[] = [
      // ... (rest of the data)
      {
        type: 'hero',
        title: 'Discover Your Perfect Space with Royal Estates',
        subtitle: 'Explore verified properties, check every detail, and book physical tours with ease.',
        ctaText: 'Explore Properties',
        ctaLink: '/properties',
        images: ['https://picsum.photos/seed/realestate1/1920/1080'],
        isActive: true,
        order: 0
      },
      {
        type: 'features',
        title: 'Why Choose Us',
        subtitle: 'We provide a transparent discovery platform for property seekers.',
        content: JSON.stringify([
          { title: 'Verified Listings', description: 'Every property is manually checked for authenticity.' },
          { title: 'Detailed Tours', description: 'Explore high-quality images and video tours of every space.' },
          { title: 'Easy Appointments', description: 'Book physical visits directly with verified sellers.' }
        ]),
        isActive: true,
        order: 1
      },
      {
        type: 'cta',
        title: 'Ready to Sell Your Property?',
        subtitle: 'Join thousands of successful sellers on our platform today.',
        ctaText: 'List Your Property',
        ctaLink: '/sell',
        isActive: true,
        order: 2
      },
      {
        type: 'footer',
        title: 'Royal Estates',
        subtitle: 'The leading real estate platform for luxury living.',
        content: JSON.stringify([
          { title: 'Company', items: [{ label: 'About Us', link: '/about' }, { label: 'Contact', link: '/contact' }] },
          { title: 'Legal', items: [{ label: 'Privacy Policy', link: '/privacy' }, { label: 'Terms', link: '/terms' }] }
        ]),
        isActive: true,
        order: 3
      }
    ];

    try {
      const batch = writeBatch(db);
      initialSections.forEach((s) => {
        const ref = doc(collection(db, 'homepage_sections'));
        batch.set(ref, s);
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'homepage_sections');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Homepage Builder</h2>
          <p className="text-gray-500">Manage and reorder homepage sections dynamically.</p>
        </div>
        <div className="flex gap-4">
          {sections.length === 0 && (
            <button
              onClick={seedInitialData}
              className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
            >
              <Database className="w-5 h-5 mr-2" />
              Seed Initial Data
            </button>
          )}
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center px-6 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors shadow-lg shadow-amber-500/20"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Section
          </button>
        </div>
      </div>

      {(isAdding || editingId) && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
          <h3 className="text-xl font-bold mb-6">{editingId ? 'Edit Section' : 'New Section'}</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Section Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as SectionType })}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                >
                  <option value="hero">Hero</option>
                  <option value="features">Features</option>
                  <option value="testimonials">Testimonials</option>
                  <option value="pricing">Pricing</option>
                  <option value="cta">CTA</option>
                  <option value="footer">Footer</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle / Description</label>
              <textarea
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none h-24"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">CTA Text</label>
                <input
                  type="text"
                  value={formData.ctaText}
                  onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">CTA Link</label>
                <input
                  type="text"
                  value={formData.ctaLink}
                  onChange={(e) => setFormData({ ...formData, ctaLink: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Content (JSON)</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none h-32 font-mono text-sm"
                placeholder='[{"title": "Feature 1", "description": "..."}]'
              />
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700">Section Images</label>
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
                    <p className="text-[10px] text-gray-400 italic text-center">
                      Images will automatically rotate with a blink transition in the live site.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-6">
              <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Section Styling</h4>
              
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={formData.titleColor || '#111827'}
                      onChange={(e) => setFormData({ ...formData, titleColor: e.target.value })}
                      className="h-10 w-20 rounded border border-gray-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.titleColor || '#111827'}
                      onChange={(e) => setFormData({ ...formData, titleColor: e.target.value })}
                      className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={formData.subtitleColor || '#4b5563'}
                      onChange={(e) => setFormData({ ...formData, subtitleColor: e.target.value })}
                      className="h-10 w-20 rounded border border-gray-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.subtitleColor || '#4b5563'}
                      onChange={(e) => setFormData({ ...formData, subtitleColor: e.target.value })}
                      className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Title Font</label>
                  <select
                    value={formData.titleFont || 'font-sans'}
                    onChange={(e) => setFormData({ ...formData, titleFont: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                  >
                    <option value="font-sans">Sans Serif (Modern)</option>
                    <option value="font-serif">Serif (Elegant)</option>
                    <option value="font-mono">Monospace (Tech)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle Font</label>
                  <select
                    value={formData.subtitleFont || 'font-sans'}
                    onChange={(e) => setFormData({ ...formData, subtitleFont: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                  >
                    <option value="font-sans">Sans Serif (Modern)</option>
                    <option value="font-serif">Serif (Elegant)</option>
                    <option value="font-mono">Monospace (Tech)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Padding Top</label>
                  <select
                    value={formData.paddingTop || '6rem'}
                    onChange={(e) => setFormData({ ...formData, paddingTop: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                  >
                    <option value="0px">None</option>
                    <option value="2rem">Small (2rem)</option>
                    <option value="4rem">Medium (4rem)</option>
                    <option value="6rem">Large (6rem)</option>
                    <option value="10rem">Extra Large (10rem)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Padding Bottom</label>
                  <select
                    value={formData.paddingBottom || '6rem'}
                    onChange={(e) => setFormData({ ...formData, paddingBottom: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                  >
                    <option value="0px">None</option>
                    <option value="2rem">Small (2rem)</option>
                    <option value="4rem">Medium (4rem)</option>
                    <option value="6rem">Large (6rem)</option>
                    <option value="10rem">Extra Large (10rem)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Border Radius</label>
                  <select
                    value={formData.borderRadius || '0px'}
                    onChange={(e) => setFormData({ ...formData, borderRadius: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none text-sm"
                  >
                    <option value="0px">None</option>
                    <option value="1rem">Small (1rem)</option>
                    <option value="2rem">Medium (2rem)</option>
                    <option value="3rem">Large (3rem)</option>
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

                {formData.type === 'hero' && (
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
                )}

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
                {editingId ? 'Update Section' : 'Create Section'}
              </button>
            </div>
          </form>
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={sections.map(s => s.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            {sections.map((section) => (
              <SortableItem
                key={section.id}
                section={section}
                onEdit={() => {
                  setEditingId(section.id);
                  setFormData({
                    ...section,
                    titleColor: section.titleColor || '#111827',
                    subtitleColor: section.subtitleColor || '#4b5563',
                    backgroundColor: section.backgroundColor || '#ffffff',
                    textAlign: section.textAlign || 'center',
                    titleFont: section.titleFont || 'font-sans',
                    subtitleFont: section.subtitleFont || 'font-sans',
                    paddingTop: section.paddingTop || '6rem',
                    paddingBottom: section.paddingBottom || '6rem',
                    borderRadius: section.borderRadius || '0px',
                    animation: section.animation || 'fade',
                    carouselAnimation: section.carouselAnimation || 'fade',
                    containerType: section.containerType || 'full',
                    gridColumns: section.gridColumns || 1
                  });
                  setIsAdding(false);
                }}
                onDelete={() => deleteSection(section.id)}
                onToggle={() => toggleActive(section.id, section.isActive)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {imageToCrop && (
        <ImageCropper
          image={imageToCrop}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          aspectRatio={formData.type === 'hero' ? 16 / 9 : 4 / 3}
        />
      )}
    </div>
  );
}

function SortableItem({ section, onEdit, onDelete, onToggle }: any) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: section.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 group"
    >
      <button {...attributes} {...listeners} className="cursor-grab text-gray-400 hover:text-gray-600">
        <GripVertical className="w-5 h-5" />
      </button>

      <div className="flex-1">
        <div className="flex items-center gap-3">
          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded uppercase">
            {section.type}
          </span>
          <h4 className="font-bold text-gray-900">{section.title}</h4>
        </div>
      </div>

      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onToggle}
          className={`p-2 rounded-lg transition-colors ${section.isActive ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-50'}`}
        >
          {section.isActive ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
        </button>
        <button
          onClick={onEdit}
          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <Edit2 className="w-5 h-5" />
        </button>
        <button
          onClick={onDelete}
          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
