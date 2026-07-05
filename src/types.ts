export interface Appointment {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  serviceId: string;
  location: 'Lahore' | 'Burewala';
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: string;
  notes?: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  longDescription: string;
  price: string;
  duration: string;
  image: string;
  category: string;
  order: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  rating: number;
  text: string;
  visible: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface WebsiteConfig {
  id: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  aboutYears: string;
  phone: string;
  whatsapp: string;
  email: string;
  lahoreAddress: string;
  burewalaAddress: string;
  openingHours: string;
}
