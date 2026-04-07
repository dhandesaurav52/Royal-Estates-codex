export type SectionType = 'hero' | 'features' | 'how-it-works' | 'testimonials' | 'pricing' | 'ads' | 'cta' | 'footer';

export interface HomepageSection {
  id: string;
  type: SectionType;
  title: string;
  subtitle?: string;
  content?: string; // JSON string
  images?: string[];
  ctaText?: string;
  ctaLink?: string;
  order: number;
  isActive: boolean;
  // Styling
  titleColor?: string;
  subtitleColor?: string;
  titleFont?: string;
  subtitleFont?: string;
  textAlign?: 'left' | 'center' | 'right';
  backgroundColor?: string;
  paddingTop?: string;
  paddingBottom?: string;
  borderRadius?: string;
  animation?: 'none' | 'fade' | 'slide' | 'zoom' | 'rotate';
  carouselAnimation?: 'fade' | 'slide' | 'zoom' | 'rotate';
  containerType?: 'full' | 'contained';
  gridColumns?: number;
}

export interface Ad {
  id: string;
  title?: string;
  imageUrl?: string; // Keep for backward compatibility or single image
  images?: string[]; // Support for multiple images
  redirectUrl?: string;
  position: 'top' | 'mid' | 'bottom';
  isActive: boolean;
  // Styling
  backgroundColor?: string;
  textColor?: string;
  borderRadius?: string;
  height?: string;
  animation?: 'none' | 'fade' | 'slide' | 'zoom' | 'rotate';
  carouselAnimation?: 'fade' | 'slide' | 'zoom' | 'rotate';
  textAlign?: 'left' | 'center' | 'right';
  containerType?: 'full' | 'contained';
  gridColumns?: number;
}

export interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  type: 'Flat' | 'Villa' | 'Plot' | 'Commercial';
  category: 'Sale' | 'Rent';
  description: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: string;
  sellerId: string;
  sellerName: string;
  createdAt: string;
  status: 'available' | 'sold';
  images?: string[];
  video?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: 'admin' | 'seller' | 'user';
  isVerifiedSeller: boolean;
  createdAt: string;
  // Notification Settings
  emailNotifications?: boolean;
  mobileNotifications?: boolean;
  // Seller specific fields
  fullName?: string;
  mobileNumber?: string;
  businessName?: string;
  businessMobileNumber?: string;
  officeAddress?: string;
  businessPanGstin?: string;
}

export interface Chat {
  id: string;
  participants: string[]; // Array of UIDs
  propertyId: string;
  propertyTitle: string;
  propertyImage?: string;
  lastMessage?: string;
  lastMessageAt?: string;
  updatedAt: string;
  sellerId: string;
  buyerId: string;
  sellerName: string;
  buyerName: string;
  sellerNotes?: string;
  lastReadBy?: { [userId: string]: string }; // userId: timestamp
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage?: string;
  sellerId: string;
  buyerId: string;
  sellerName: string;
  buyerName: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
  message?: string;
  sellerNotes?: string;
}

export interface Favorite {
  id: string;
  userId: string;
  propertyId: string;
  createdAt: string;
}
