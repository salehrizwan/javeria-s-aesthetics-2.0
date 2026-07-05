import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Calendar, 
  Sparkles, 
  Clock, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  Award, 
  Heart, 
  Star, 
  Send, 
  CheckCircle, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  MessageCircle,
  HelpCircle
} from "lucide-react";
import { Service, GalleryItem, Testimonial, WebsiteConfig } from "../types";
import heroImage from "../assets/images/hero_iv_drip_treatment_1783263096211.jpg";

// Before & After comparison cases data
const beforeAfterCases = [
  {
    id: 1,
    title: "Clinical Chemical Peel",
    concern: "Severe Melasma & Sun Damage",
    result: "Even Skin Tone & Hyperpigmentation Removed",
    duration: "3 Sessions",
    beforeImage: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=400",
    afterImage: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: 2,
    title: "Dermapen Microneedling",
    concern: "Stubborn Atrophic Acne Scarring",
    result: "Dramatically Smoother Texture & Raised Scars",
    duration: "4 Sessions",
    beforeImage: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&q=80&w=400",
    afterImage: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: 3,
    title: "Advanced Hydra Facial",
    concern: "Dehydrated, Dull & Congested Skin",
    result: "Deep Cleansed, Hydrated & Instant Glass Glow",
    duration: "1 Session",
    beforeImage: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&q=80&w=400",
    afterImage: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=400"
  }
];

interface HomeProps {
  onNavigateToSection: (sectionId: string) => void;
}

export default function Home({ onNavigateToSection }: HomeProps) {
  // Website API dynamic data states
  const [services, setServices] = useState<Service[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [config, setConfig] = useState<WebsiteConfig | null>(null);
  const [loading, setLoading] = useState(true);

  // Filter category state for Gallery
  const [galleryFilter, setGalleryFilter] = useState("All");

  // Before & After Slider active case state
  const [activeBACase, setActiveBACase] = useState(0);

  // Interactive slide comparison state for the selected Before/After case
  const [comparisonSliderPos, setComparisonSliderPos] = useState(50);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);

  // Testimonials slide state
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Forms states
  const [bookingForm, setBookingForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    serviceId: "",
    location: "Lahore" as "Lahore" | "Burewala",
    notes: ""
  });
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactLoading, setContactLoading] = useState(false);

  // Fetch website data from custom full-stack backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resServices, resGallery, resTestimonials, resConfig] = await Promise.all([
          fetch("/api/services").then(r => r.json()),
          fetch("/api/gallery").then(r => r.json()),
          fetch("/api/testimonials").then(r => r.json()),
          fetch("/api/website-config").then(r => r.json())
        ]);
        setServices(resServices);
        setGallery(resGallery);
        setTestimonials(resTestimonials);
        setConfig(resConfig);
      } catch (err) {
        console.error("Error fetching live clinic website data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Before & After comparison touch/mouse handler
  const handleBACardMove = (clientX: number, rectLeft: number, rectWidth: number) => {
    const relativeX = clientX - rectLeft;
    let percentage = (relativeX / rectWidth) * 100;
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;
    setComparisonSliderPos(percentage);
  };

  const handleBACardTouch = (e: React.TouchEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    handleBACardMove(e.touches[0].clientX, rect.left, rect.width);
  };

  const handleBACardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.buttons === 1 || isDraggingSlider) {
      const rect = e.currentTarget.getBoundingClientRect();
      handleBACardMove(e.clientX, rect.left, rect.width);
    }
  };

  // Testimonial Navigation
  const nextTestimonial = () => {
    if (testimonials.length === 0) return;
    setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    if (testimonials.length === 0) return;
    setActiveTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  // Autoplay testimonials
  useEffect(() => {
    if (testimonials.length === 0) return;
    const interval = setInterval(nextTestimonial, 8000);
    return () => clearInterval(interval);
  }, [testimonials]);

  // Handle Booking
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingForm.name || !bookingForm.email || !bookingForm.phone || !bookingForm.date || !bookingForm.time || !bookingForm.serviceId) {
      alert("Please fill in all required fields to secure your appointment.");
      return;
    }
    setBookingLoading(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingForm)
      });
      if (res.ok) {
        setBookingSuccess(true);
        // Reset form
        setBookingForm({
          name: "",
          email: "",
          phone: "",
          date: "",
          time: "",
          serviceId: "",
          location: "Lahore",
          notes: ""
        });
      }
    } catch (err) {
      console.error("Booking failed:", err);
    } finally {
      setBookingLoading(false);
    }
  };

  // Handle Contact
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.phone || !contactForm.message) {
      alert("Please fill in all fields before sending.");
      return;
    }
    setContactLoading(true);
    try {
      const res = await fetch("/api/contact-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm)
      });
      if (res.ok) {
        setContactSuccess(true);
        setContactForm({
          name: "",
          email: "",
          phone: "",
          subject: "",
          message: ""
        });
        setTimeout(() => setContactSuccess(false), 5000);
      }
    } catch (err) {
      console.error("Contact form submission failed:", err);
    } finally {
      setContactLoading(false);
    }
  };

  // Gallery categories list
  const galleryCategories = ["All", ...Array.from(new Set(gallery.map(g => g.category)))];

  const filteredGallery = galleryFilter === "All" 
    ? gallery 
    : gallery.filter(item => item.category === galleryFilter);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.1, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="relative h-16 w-16 mb-4"
        >
          <div className="absolute inset-0 rounded-full border-4 border-teal-brand/20"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-teal-brand animate-spin"></div>
        </motion.div>
        <h2 className="font-display text-xl font-semibold tracking-wider text-charcoal-brand">
          Javeria's Aesthetics
        </h2>
        <p className="text-sm text-gray-400 mt-1 uppercase tracking-widest">High Quality Services</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Scroll Progress Bar */}
      <div 
        className="fixed top-0 left-0 right-0 h-[3px] bg-teal-brand z-50 transition-all duration-100" 
        style={{
          width: "0%",
          animation: "scroll-progress linear"
        }} 
      />

      {/* 1. HERO SECTION */}
      <section className="relative min-h-[92vh] flex items-center justify-center pt-24 pb-16 overflow-hidden bg-gradient-to-b from-teal-brand/5 via-white to-white">
        {/* Animated ambient blobs */}
        <div className="absolute top-1/4 left-10 w-96 h-96 bg-teal-brand/5 rounded-full filter blur-3xl animate-pulse -z-10" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-teal-brand/10 rounded-full filter blur-3xl animate-pulse -z-10" />

        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Info */}
          <div className="lg:col-span-7 flex flex-col items-start gap-6 text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-brand/15 text-teal-brand rounded-full text-xs font-semibold uppercase tracking-wider border border-teal-brand/25 shadow-sm">
              <Award className="h-3.5 w-3.5" />
              Certified Aesthetician & Cosmetologist
            </span>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-charcoal-brand font-bold leading-[1.12] tracking-tight">
              {config?.heroTitle || "Elegance Redefined, Beauty Perfected"}
            </h1>
            <p className="text-gray-500 text-base sm:text-lg leading-relaxed max-w-xl">
              {config?.heroSubtitle || "Experience Pakistan's elite medical-grade skincare and non-surgical aesthetic transformations with a certified, patient-focused expert."}
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mt-2">
              <button
                onClick={() => {
                  const target = document.querySelector("#booking");
                  target?.scrollIntoView({ behavior: "smooth" });
                }}
                className="bg-gradient-to-r from-teal-brand to-teal-brand-hover hover:scale-[1.03] text-white px-8 py-4 rounded-full font-semibold text-sm shadow-lg shadow-teal-brand/20 transition-all cursor-pointer text-center"
              >
                Book Free Consultation
              </button>
              <button
                onClick={() => {
                  const target = document.querySelector("#services");
                  target?.scrollIntoView({ behavior: "smooth" });
                }}
                className="border border-gray-300 text-charcoal-brand hover:border-teal-brand hover:text-teal-brand px-8 py-4 rounded-full font-semibold text-sm bg-white/50 backdrop-blur-sm transition-all cursor-pointer text-center"
              >
                Explore Services
              </button>
            </div>
            
            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-gray-150 w-full max-w-md mt-4">
              <div>
                <span className="block font-display text-2xl font-bold text-teal-brand leading-none">8+</span>
                <span className="text-xs text-gray-400 mt-1 block uppercase tracking-wider">Years Exp</span>
              </div>
              <div>
                <span className="block font-display text-2xl font-bold text-teal-brand leading-none">5,000+</span>
                <span className="text-xs text-gray-400 mt-1 block uppercase tracking-wider">Clients Glowed</span>
              </div>
              <div>
                <span className="block font-display text-2xl font-bold text-teal-brand leading-none">100%</span>
                <span className="text-xs text-gray-400 mt-1 block uppercase tracking-wider">Safe & Certified</span>
              </div>
            </div>
          </div>

          {/* Hero Right Visual Column */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-[420px] aspect-[4/5] rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white">
              <img 
                src={heroImage} 
                alt="Clinical Skincare Treatment" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              {/* Glassmorphic Badge */}
              <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/70 backdrop-blur-md rounded-2xl border border-white/40 flex items-center gap-3">
                <div className="p-2 bg-teal-brand/20 rounded-xl">
                  <Sparkles className="h-5 w-5 text-teal-brand" />
                </div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-teal-brand-hover">Lahore & Burewala</span>
                  <span className="block text-sm font-semibold text-charcoal-brand mt-0.5">Two Luxury Clinical Centers</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT CLINIC SECTION */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Visual Column */}
          <div className="relative order-2 lg:order-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-3xl overflow-hidden shadow-md aspect-square">
                  <img 
                    src="https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=400" 
                    alt="Clinical Skincare Room" 
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="rounded-3xl overflow-hidden shadow-md aspect-[3/4]">
                  <img 
                    src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=400" 
                    alt="Cosmetology Equipment" 
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="rounded-3xl overflow-hidden shadow-md aspect-[3/4]">
                  <img 
                    src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=400" 
                    alt="Hydra Facial Machine" 
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="rounded-3xl overflow-hidden shadow-md aspect-square bg-teal-brand/10 flex flex-col items-center justify-center p-6 text-center border border-teal-brand/20">
                  <ShieldCheck className="h-10 w-10 text-teal-brand mb-2" />
                  <span className="block font-display text-base font-bold text-charcoal-brand">Surgical-Grade Safety</span>
                  <span className="block text-xs text-gray-500 mt-1">100% Autoclaved & Sterile Environments</span>
                </div>
              </div>
            </div>
          </div>

          {/* Info Column */}
          <div className="flex flex-col items-start gap-6 text-left order-1 lg:order-2">
            <span className="text-teal-brand font-semibold text-xs uppercase tracking-widest border-b border-teal-brand/35 pb-1">
              Who We Are
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-brand leading-tight">
              A Symphony of Art & Advanced Medical Skincare Science
            </h2>
            <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
              {config?.aboutText || "Welcome to Javeria's Aesthetics, Lahore and Burewala's premier medical-grade aesthetic clinic. Under the expert guidance of Javeria, a Certified Aesthetician and Professional Cosmetologist, we combine state-of-the-art global clinical equipment with highly personalized skincare programs. We prioritize safety, meticulous hygiene, and natural, breathtaking results for every client."}
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mt-2">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-teal-brand shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-sans font-semibold text-sm text-charcoal-brand">Certified Aesthetician</h4>
                  <p className="text-xs text-gray-400 mt-0.5">International training & standard operations.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-teal-brand shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-sans font-semibold text-sm text-charcoal-brand">Professional Cosmetologist</h4>
                  <p className="text-xs text-gray-400 mt-0.5">Deep chemical and dermal composition knowledge.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-teal-brand shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-sans font-semibold text-sm text-charcoal-brand">Advanced Clinical Equipment</h4>
                  <p className="text-xs text-gray-400 mt-0.5">Imported certified medical lasers and extractors.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-teal-brand shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-sans font-semibold text-sm text-charcoal-brand">Personalized Consultations</h4>
                  <p className="text-xs text-gray-400 mt-0.5">Custom skincare charts tailored for every patient.</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                const target = document.querySelector("#booking");
                target?.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-teal-brand hover:bg-teal-brand-hover text-white px-7 py-3 rounded-full font-semibold text-xs uppercase tracking-wider transition-all mt-4 cursor-pointer"
            >
              Request Free Skin Consult
            </button>
          </div>
        </div>
      </section>

      {/* 3. CLINICAL SERVICES SECTION */}
      <section id="services" className="py-20 bg-grey-brand">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 flex flex-col items-center gap-3">
            <span className="text-teal-brand font-semibold text-xs uppercase tracking-widest">
              Clinical Catalog
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-brand">
              Elite Skincare & Aesthetics Treatments
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              Every procedure is non-surgical, highly precise, and custom-tailored to stimulate dermal regeneration, using strictly medical-grade skincare compounds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, idx) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 border border-border-brand/40 flex flex-col h-full group"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                  <img 
                    src={service.image} 
                    alt={service.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full border border-gray-100 text-[10px] font-bold text-teal-brand uppercase tracking-wider">
                    {service.category}
                  </div>
                </div>
                <div className="p-8 flex flex-col flex-grow text-left">
                  <h3 className="font-display text-xl font-bold text-charcoal-brand mb-3">
                    {service.name}
                  </h3>
                  <p className="text-gray-500 text-xs sm:text-sm leading-relaxed mb-6 flex-grow">
                    {service.description}
                  </p>
                  
                  {/* Service attributes */}
                  <div className="flex items-center justify-between border-t border-gray-100 pt-5 mt-auto">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-gray-400">Treatment Cost</span>
                      <span className="block text-sm font-bold text-teal-brand">{service.price}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-gray-400">Duration</span>
                      <span className="block text-xs font-semibold text-charcoal-brand text-right">{service.duration}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setBookingForm(prev => ({ ...prev, serviceId: service.id }));
                      const target = document.querySelector("#booking");
                      target?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="w-full mt-6 py-3 bg-teal-brand/10 text-teal-brand hover:bg-teal-brand hover:text-white rounded-xl text-xs font-bold transition-all uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Book Service
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE US SECTION */}
      <section id="why-choose-us" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 flex flex-col items-center gap-3">
            <span className="text-teal-brand font-semibold text-xs uppercase tracking-widest">
              Clinical Authority
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-brand">
              Standards of Luxury Aesthetics Clinic
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              We stand out because we never compromise on safety, utilizing modern clinical lasers and bespoke professional therapy formulas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Reason 1 */}
            <div className="p-8 rounded-[2rem] bg-grey-brand/50 border border-border-brand/40 text-left hover:bg-white hover:shadow-lg transition-all duration-300">
              <div className="p-3 bg-teal-brand/10 text-teal-brand rounded-2xl w-fit mb-6">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-charcoal-brand mb-2">Certified Cosmetology Expert</h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                Javeria is a highly qualified Aesthetician and Cosmetologist with professional training, operating under absolute precision.
              </p>
            </div>

            {/* Reason 2 */}
            <div className="p-8 rounded-[2rem] bg-grey-brand/50 border border-border-brand/40 text-left hover:bg-white hover:shadow-lg transition-all duration-300">
              <div className="p-3 bg-teal-brand/10 text-teal-brand rounded-2xl w-fit mb-6">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-charcoal-brand mb-2">Modern Clinical Equipment</h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                We employ FDA-cleared, medically tested, high-end skincare machinery ensuring superior epidermal penetration without risks.
              </p>
            </div>

            {/* Reason 3 */}
            <div className="p-8 rounded-[2rem] bg-grey-brand/50 border border-border-brand/40 text-left hover:bg-white hover:shadow-lg transition-all duration-300">
              <div className="p-3 bg-teal-brand/10 text-teal-brand rounded-2xl w-fit mb-6">
                <Heart className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-charcoal-brand mb-2">Bespoke Patient-Focused Care</h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                Your skin composition is fully charted. We personalize serums, acids, and treatments to match your specific concerns and tone.
              </p>
            </div>

            {/* Reason 4 */}
            <div className="p-8 rounded-[2rem] bg-grey-brand/50 border border-border-brand/40 text-left hover:bg-white hover:shadow-lg transition-all duration-300">
              <div className="p-3 bg-teal-brand/10 text-teal-brand rounded-2xl w-fit mb-6">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-charcoal-brand mb-2">Hygienic, Sterile Environment</h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                We hold a zero-contamination standard. Every tool is chemically sterilized or disposable for maximum patient safety.
              </p>
            </div>

            {/* Reason 5 */}
            <div className="p-8 rounded-[2rem] bg-grey-brand/50 border border-border-brand/40 text-left hover:bg-white hover:shadow-lg transition-all duration-300">
              <div className="p-3 bg-teal-brand/10 text-teal-brand rounded-2xl w-fit mb-6">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-charcoal-brand mb-2">Affordable Luxury Packages</h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                Premium skincare shouldn't be completely inaccessible. We provide high-end, clinically superior results at transparent pricing.
              </p>
            </div>

            {/* Reason 6 */}
            <div className="p-8 rounded-[2rem] bg-grey-brand/50 border border-border-brand/40 text-left hover:bg-white hover:shadow-lg transition-all duration-300">
              <div className="p-3 bg-teal-brand/10 text-teal-brand rounded-2xl w-fit mb-6">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-charcoal-brand mb-2">Spectacular, Visible Glows</h3>
              <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
                Witness visible dermal differences starting from your very first Hydra Facial or Peeling session. Natural, long-lasting skincare results.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TREATMENT GALLERY */}
      <section id="gallery" className="py-20 bg-grey-brand">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col items-center gap-3">
            <span className="text-teal-brand font-semibold text-xs uppercase tracking-widest">
              Visual Portfolio
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-brand">
              Our Luxury Clinical Gallery
            </h2>
            <p className="text-sm text-gray-400">
              Explore our sanitized treatment spaces, high-end dermal machinery, and radiant patient outcomes.
            </p>
          </div>

          {/* Categories Tab Navigation */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {galleryCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setGalleryFilter(cat)}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  galleryFilter === cat
                    ? "bg-teal-brand text-white shadow-md shadow-teal-brand/10"
                    : "bg-white text-gray-500 hover:text-teal-brand border border-gray-150"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Gallery Grid */}
          <motion.div 
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredGallery.map((item) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  key={item.id}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm group border border-border-brand/40 aspect-[4/5] relative"
                >
                  <img 
                    src={item.image} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Subtle hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-brand/80 via-charcoal-brand/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6 text-left">
                    <span className="text-[10px] text-teal-brand font-bold uppercase tracking-widest">
                      {item.category}
                    </span>
                    <h4 className="font-display text-lg font-bold text-white mt-1">
                      {item.title}
                    </h4>
                    <p className="text-white/60 text-xs mt-1 font-light leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 6. BEFORE & AFTER SECTION */}
      <section id="before-after" className="py-20 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 flex flex-col items-center gap-3">
            <span className="text-teal-brand font-semibold text-xs uppercase tracking-widest">
              Visible Proof
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-brand">
              Clinical Transformation Results
            </h2>
            <p className="text-sm text-gray-400">
              Slide back and forth on our comparison deck to view real skincare achievements, proving the clinical precision of Javeria's procedures.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Selection Cards */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              {beforeAfterCases.map((cs, idx) => (
                <button
                  key={cs.id}
                  onClick={() => {
                    setActiveBACase(idx);
                    setComparisonSliderPos(50);
                  }}
                  className={`p-6 rounded-2xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${
                    activeBACase === idx
                      ? "border-teal-brand bg-teal-brand/5 shadow-md"
                      : "border-gray-150 bg-white hover:bg-gray-50"
                  }`}
                >
                  <span className={`text-[10px] uppercase tracking-widest font-bold ${activeBACase === idx ? "text-teal-brand" : "text-gray-400"}`}>
                    Case Study 0{idx + 1} • {cs.duration}
                  </span>
                  <h4 className="font-display text-lg font-bold text-charcoal-brand">
                    {cs.title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1">
                    <strong>Concern:</strong> {cs.concern}
                  </p>
                </button>
              ))}
            </div>

            {/* Right Interactive Drag Comparison Slider */}
            <div className="lg:col-span-8 flex flex-col items-center">
              <div className="w-full max-w-xl flex flex-col gap-3">
                <div 
                  className="relative w-full aspect-[4/3] rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white select-none cursor-ew-resize"
                  onMouseMove={handleBACardMouseMove}
                  onTouchMove={handleBACardTouch}
                  onMouseDown={() => setIsDraggingSlider(true)}
                  onMouseUp={() => setIsDraggingSlider(false)}
                  onMouseLeave={() => setIsDraggingSlider(false)}
                >
                  {/* Before Image (Left side) */}
                  <img 
                    src={beforeAfterCases[activeBACase].beforeImage} 
                    alt="Before Skin Treatment" 
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  />
                  <div className="absolute top-4 left-4 bg-charcoal-brand/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                    Before
                  </div>

                  {/* After Image (Right side - sliding container) */}
                  <div 
                    className="absolute top-0 right-0 bottom-0 overflow-hidden pointer-events-none"
                    style={{ left: `${comparisonSliderPos}%` }}
                  >
                    <img 
                      src={beforeAfterCases[activeBACase].afterImage} 
                      alt="After Skin Treatment" 
                      className="absolute top-0 right-0 h-full object-cover max-w-none pointer-events-none"
                      style={{ 
                        width: "100%",
                        height: "100%",
                        left: `-${comparisonSliderPos}%`,
                        transform: "none"
                      }}
                    />
                  </div>
                  <div className="absolute top-4 right-4 bg-teal-brand/80 backdrop-blur-sm text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                    After
                  </div>

                  {/* Slider Control Line & Handle */}
                  <div 
                    className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize flex items-center justify-center pointer-events-none"
                    style={{ left: `${comparisonSliderPos}%` }}
                  >
                    <div className="w-8 h-8 rounded-full bg-white shadow-lg border-2 border-teal-brand flex items-center justify-center">
                      <Eye className="h-4 w-4 text-teal-brand animate-pulse" />
                    </div>
                  </div>
                </div>

                {/* Case Info Footer */}
                <div className="p-5 bg-grey-brand/50 rounded-2xl text-left border border-border-brand/40 mt-2">
                  <h5 className="font-sans font-bold text-sm text-charcoal-brand">
                    Active Clinical Observation:
                  </h5>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    <strong>Concern:</strong> {beforeAfterCases[activeBACase].concern} <br />
                    <strong>Outcome:</strong> <span className="text-teal-brand font-semibold">{beforeAfterCases[activeBACase].result}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. PATIENT TESTIMONIALS */}
      <section id="testimonials" className="py-20 bg-grey-brand overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 flex flex-col items-center gap-3">
            <span className="text-teal-brand font-semibold text-xs uppercase tracking-widest">
              Success Reviews
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-brand">
              Beloved by Glowing Clients
            </h2>
            <p className="text-sm text-gray-400">
              Read real first-hand stories from patients who achieved incredible skincare transformations.
            </p>
          </div>

          <div className="relative max-w-3xl mx-auto flex flex-col items-center">
            {testimonials.length > 0 ? (
              <div className="w-full relative min-h-[240px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTestimonial}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.4 }}
                    className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-border-brand/40 text-center flex flex-col items-center gap-5 relative"
                  >
                    {/* Stars */}
                    <div className="flex items-center gap-1">
                      {Array.from({ length: testimonials[activeTestimonial].rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>

                    <p className="font-display text-base md:text-lg italic text-gray-600 leading-relaxed max-w-xl">
                      "{testimonials[activeTestimonial].text}"
                    </p>

                    <div>
                      <h4 className="font-sans font-bold text-sm text-charcoal-brand">
                        {testimonials[activeTestimonial].name}
                      </h4>
                      <p className="text-[10px] text-teal-brand uppercase tracking-widest font-semibold mt-0.5">
                        {testimonials[activeTestimonial].role}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Control Arrows */}
                <div className="flex items-center justify-center gap-3 mt-8">
                  <button
                    onClick={prevTestimonial}
                    className="p-3 bg-white hover:bg-teal-brand hover:text-white rounded-full transition-all border border-gray-150 text-gray-500 shadow-sm cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-xs text-gray-400 font-mono">
                    {activeTestimonial + 1} / {testimonials.length}
                  </span>
                  <button
                    onClick={nextTestimonial}
                    className="p-3 bg-white hover:bg-teal-brand hover:text-white rounded-full transition-all border border-gray-150 text-gray-500 shadow-sm cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-400">No testimonials published yet.</p>
            )}
          </div>
        </div>
      </section>

      {/* 8. APPOINTMENT BOOKING SECTION */}
      <section id="booking" className="py-20 bg-white relative">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-gradient-to-br from-charcoal-brand to-[#2b2b2d] rounded-[3rem] p-8 md:p-14 text-white relative overflow-hidden shadow-2xl">
            {/* Soft decorative light */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-teal-brand/20 rounded-full filter blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-teal-brand/10 rounded-full filter blur-3xl" />

            <div className="relative flex flex-col gap-8 text-center items-center">
              <div className="flex flex-col items-center gap-2">
                <span className="text-teal-brand font-bold text-xs uppercase tracking-widest">
                  Secure Your Visit
                </span>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-white leading-tight">
                  Schedule Clinical Appointment
                </h2>
                <p className="text-xs sm:text-sm text-white/60 max-w-md">
                  Once submitted, our reception team will contact you on WhatsApp/Phone within 1 hour to finalize your time slot.
                </p>
              </div>

              {!bookingSuccess ? (
                <form onSubmit={handleBookingSubmit} className="w-full grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
                  {/* Full Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase tracking-wider text-white/60 font-semibold pl-1">
                      Full Name *
                    </label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Dr. Aisha Khan"
                      value={bookingForm.name}
                      onChange={e => setBookingForm(prev => ({ ...prev, name: e.target.value }))}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-teal-brand transition-colors"
                    />
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase tracking-wider text-white/60 font-semibold pl-1">
                      Email Address *
                    </label>
                    <input 
                      type="email" 
                      required
                      placeholder="e.g. name@domain.com"
                      value={bookingForm.email}
                      onChange={e => setBookingForm(prev => ({ ...prev, email: e.target.value }))}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-teal-brand transition-colors"
                    />
                  </div>

                  {/* Phone */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase tracking-wider text-white/60 font-semibold pl-1">
                      Phone / WhatsApp Number *
                    </label>
                    <input 
                      type="tel" 
                      required
                      placeholder="e.g. +92 300 1234567"
                      value={bookingForm.phone}
                      onChange={e => setBookingForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-teal-brand transition-colors"
                    />
                  </div>

                  {/* Date */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase tracking-wider text-white/60 font-semibold pl-1">
                      Preferred Date *
                    </label>
                    <input 
                      type="date" 
                      required
                      value={bookingForm.date}
                      onChange={e => setBookingForm(prev => ({ ...prev, date: e.target.value }))}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-teal-brand transition-colors"
                    />
                  </div>

                  {/* Time */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase tracking-wider text-white/60 font-semibold pl-1">
                      Preferred Hour Slot *
                    </label>
                    <select 
                      required
                      value={bookingForm.time}
                      onChange={e => setBookingForm(prev => ({ ...prev, time: e.target.value }))}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-teal-brand transition-colors"
                    >
                      <option value="" className="text-charcoal-brand">Select Hour</option>
                      <option value="11:00 AM" className="text-charcoal-brand">11:00 AM - 12:00 PM</option>
                      <option value="12:00 PM" className="text-charcoal-brand">12:00 PM - 01:00 PM</option>
                      <option value="01:00 PM" className="text-charcoal-brand">01:00 PM - 02:00 PM</option>
                      <option value="02:00 PM" className="text-charcoal-brand">02:00 PM - 03:00 PM</option>
                      <option value="03:00 PM" className="text-charcoal-brand">03:00 PM - 04:00 PM</option>
                      <option value="04:00 PM" className="text-charcoal-brand">04:00 PM - 05:00 PM</option>
                      <option value="05:00 PM" className="text-charcoal-brand">05:00 PM - 06:00 PM</option>
                      <option value="06:00 PM" className="text-charcoal-brand">06:00 PM - 07:00 PM</option>
                      <option value="07:00 PM" className="text-charcoal-brand">07:00 PM - 08:00 PM</option>
                    </select>
                  </div>

                  {/* Service */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase tracking-wider text-white/60 font-semibold pl-1">
                      Select Treatment *
                    </label>
                    <select 
                      required
                      value={bookingForm.serviceId}
                      onChange={e => setBookingForm(prev => ({ ...prev, serviceId: e.target.value }))}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-teal-brand transition-colors"
                    >
                      <option value="" className="text-charcoal-brand">Select Treatment</option>
                      {services.map(svc => (
                        <option key={svc.id} value={svc.id} className="text-charcoal-brand">{svc.name} - {svc.price}</option>
                      ))}
                      <option value="general-consultation" className="text-charcoal-brand">Skin Consultation</option>
                    </select>
                  </div>

                  {/* Location */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase tracking-wider text-white/60 font-semibold pl-1">
                      Clinic Location *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBookingForm(prev => ({ ...prev, location: "Lahore" }))}
                        className={`py-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          bookingForm.location === "Lahore"
                            ? "bg-teal-brand border-teal-brand text-white"
                            : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                        }`}
                      >
                        Lahore Center
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingForm(prev => ({ ...prev, location: "Burewala" }))}
                        className={`py-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          bookingForm.location === "Burewala"
                            ? "bg-teal-brand border-teal-brand text-white"
                            : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                        }`}
                      >
                        Burewala Center
                      </button>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] uppercase tracking-wider text-white/60 font-semibold pl-1">
                      Skincare Concerns / Notes
                    </label>
                    <input 
                      type="text" 
                      placeholder="e.g. prone to hyperpigmentation, dry skin"
                      value={bookingForm.notes}
                      onChange={e => setBookingForm(prev => ({ ...prev, notes: e.target.value }))}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-teal-brand transition-colors"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="md:col-span-2 mt-4">
                    <button
                      type="submit"
                      disabled={bookingLoading}
                      className="w-full bg-gradient-to-r from-teal-brand to-teal-brand-hover text-white py-4 rounded-xl font-bold text-sm tracking-wider uppercase transition-all shadow-lg hover:shadow-teal-brand/20 cursor-pointer"
                    >
                      {bookingLoading ? "Securing slot..." : "Confirm My Appointment Request"}
                    </button>
                  </div>
                </form>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-8 bg-teal-brand/10 border border-teal-brand/35 rounded-3xl flex flex-col items-center text-center gap-4"
                >
                  <div className="h-12 w-12 rounded-full bg-teal-brand flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    Request Received Successfully!
                  </h3>
                  <p className="text-sm text-white/70 max-w-sm leading-relaxed">
                    Thank you for choosing Javeria's Aesthetics. Our reception manager will review your submission and contact you directly via WhatsApp on your phone number to secure your clinical time.
                  </p>
                  <button
                    onClick={() => setBookingSuccess(false)}
                    className="mt-2 text-xs font-semibold uppercase text-teal-brand border border-teal-brand px-5 py-2.5 rounded-full hover:bg-teal-brand hover:text-white transition-all cursor-pointer"
                  >
                    Book Another Slot
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 9. LOCATIONS SECTION */}
      <section id="locations" className="py-20 bg-grey-brand">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 flex flex-col items-center gap-3">
            <span className="text-teal-brand font-semibold text-xs uppercase tracking-widest">
              Clinic Venues
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-brand">
              Two Premier Luxury Centers
            </h2>
            <p className="text-sm text-gray-400">
              Visit our pristine, fully-equipped spaces for specialized physical consultations and skincare procedures.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Lahore Location Card */}
            <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-border-brand/40 flex flex-col md:flex-row text-left group">
              <div className="w-full md:w-1/2 aspect-square md:aspect-auto relative bg-gray-100">
                <img 
                  src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=600" 
                  alt="DHA Lahore Clinic Location" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="w-full md:w-1/2 p-8 flex flex-col justify-between">
                <div className="flex flex-col gap-4">
                  <span className="text-xs font-extrabold uppercase text-teal-brand tracking-widest bg-teal-brand/10 px-3 py-1 rounded-full w-fit">
                    Lahore
                  </span>
                  <h3 className="font-display text-2xl font-bold text-charcoal-brand leading-none">
                    DHA Phase 5 Center
                  </h3>
                  <p className="text-gray-400 text-xs sm:text-sm mt-1 leading-relaxed">
                    {config?.lahoreAddress || "Phase 5, DHA, Lahore, Pakistan"}
                  </p>
                  <ul className="text-xs text-gray-500 space-y-2 pt-3 border-t border-gray-100">
                    <li className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-teal-brand shrink-0" />
                      <span>{config?.openingHours || "Mon - Sat: 11:00 AM - 08:00 PM"}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-teal-brand shrink-0" />
                      <span>{config?.phone || "+92 300 1234567"}</span>
                    </li>
                  </ul>
                </div>
                
                <a 
                  href="https://maps.google.com" 
                  target="_blank" 
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center justify-center gap-2 bg-charcoal-brand text-white hover:bg-teal-brand py-3 rounded-xl text-xs font-bold transition-all uppercase tracking-wider cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Get Directions Link
                </a>
              </div>
            </div>

            {/* Burewala Location Card */}
            <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-border-brand/40 flex flex-col md:flex-row text-left group">
              <div className="w-full md:w-1/2 aspect-square md:aspect-auto relative bg-gray-100">
                <img 
                  src="https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&q=80&w=600" 
                  alt="Burewala Clinic Location" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="w-full md:w-1/2 p-8 flex flex-col justify-between">
                <div className="flex flex-col gap-4">
                  <span className="text-xs font-extrabold uppercase text-teal-brand tracking-widest bg-teal-brand/10 px-3 py-1 rounded-full w-fit">
                    Burewala
                  </span>
                  <h3 className="font-display text-2xl font-bold text-charcoal-brand leading-none">
                    Multan Road Center
                  </h3>
                  <p className="text-gray-400 text-xs sm:text-sm mt-1 leading-relaxed">
                    {config?.burewalaAddress || "Main Boulevard, Multan Road, Burewala, Pakistan"}
                  </p>
                  <ul className="text-xs text-gray-500 space-y-2 pt-3 border-t border-gray-100">
                    <li className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-teal-brand shrink-0" />
                      <span>{config?.openingHours || "Mon - Sat: 11:00 AM - 08:00 PM"}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-teal-brand shrink-0" />
                      <span>{config?.phone || "+92 300 1234567"}</span>
                    </li>
                  </ul>
                </div>
                
                <a 
                  href="https://maps.google.com" 
                  target="_blank" 
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center justify-center gap-2 bg-charcoal-brand text-white hover:bg-teal-brand py-3 rounded-xl text-xs font-bold transition-all uppercase tracking-wider cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Get Directions Link
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. CONTACT SECTION */}
      <section id="contact" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left Contact Coordinates */}
            <div className="lg:col-span-5 flex flex-col items-start gap-6 text-left">
              <span className="text-teal-brand font-semibold text-xs uppercase tracking-widest">
                Support Hub
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-brand">
                Reach Out To Our Skincare Specialists
              </h2>
              <p className="text-gray-500 text-sm leading-relaxed max-w-md">
                Have any pre-treatment questions about Chemical Peels or PRP Restorations? Submit our message box or dial our clinical helpdesk directly.
              </p>

              <div className="flex flex-col gap-4 mt-2 w-full max-w-sm">
                <a 
                  href={`tel:${config?.phone || "+923001234567"}`}
                  className="p-5 bg-grey-brand rounded-2xl flex items-center gap-4 hover:bg-teal-brand/5 border border-border-brand/20 transition-all cursor-pointer"
                >
                  <div className="p-3 bg-teal-brand/10 text-teal-brand rounded-xl">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-gray-400">Direct Call Link</span>
                    <span className="block text-sm font-bold text-charcoal-brand mt-0.5">{config?.phone || "+92 300 1234567"}</span>
                  </div>
                </a>

                <a 
                  href={`https://wa.me/${config?.whatsapp?.replace(/[^0-9]/g, "") || "923001234567"}`}
                  target="_blank" 
                  rel="noreferrer"
                  className="p-5 bg-[#25d366]/5 rounded-2xl flex items-center gap-4 hover:bg-[#25d366]/10 border border-[#25d366]/20 transition-all cursor-pointer"
                >
                  <div className="p-3 bg-[#25d366]/15 text-[#25d366] rounded-xl">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-gray-400">WhatsApp Support</span>
                    <span className="block text-sm font-bold text-charcoal-brand mt-0.5">Chat Directly On Mobile</span>
                  </div>
                </a>
              </div>
            </div>

            {/* Right Contact Form Box */}
            <div className="lg:col-span-7">
              <div className="bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-xl border border-border-brand/40">
                <h3 className="font-display text-2xl font-bold text-charcoal-brand mb-6 text-left">
                  Send A Message
                </h3>

                {contactSuccess ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 bg-teal-brand/10 text-teal-brand-hover rounded-2xl text-sm font-semibold text-left flex items-start gap-3 border border-teal-brand/20"
                  >
                    <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Message Transmitted!</p>
                      <p className="text-xs font-normal text-gray-500 mt-1">Our customer relationships manager will get back to your email within 1 business day.</p>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="flex flex-col gap-4 text-left">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold pl-1">Name</label>
                        <input 
                          type="text" 
                          required
                          placeholder="Your Name"
                          value={contactForm.name}
                          onChange={e => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                          className="bg-grey-brand border border-gray-150 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-brand focus:bg-white transition-all"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold pl-1">Email</label>
                        <input 
                          type="email" 
                          required
                          placeholder="Your Email"
                          value={contactForm.email}
                          onChange={e => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                          className="bg-grey-brand border border-gray-150 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-brand focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold pl-1">Phone</label>
                        <input 
                          type="tel" 
                          required
                          placeholder="Your Phone Number"
                          value={contactForm.phone}
                          onChange={e => setContactForm(prev => ({ ...prev, phone: e.target.value }))}
                          className="bg-grey-brand border border-gray-150 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-brand focus:bg-white transition-all"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold pl-1">Subject</label>
                        <input 
                          type="text" 
                          placeholder="How can we help?"
                          value={contactForm.subject}
                          onChange={e => setContactForm(prev => ({ ...prev, subject: e.target.value }))}
                          className="bg-grey-brand border border-gray-150 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-brand focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold pl-1">Message</label>
                      <textarea 
                        required
                        rows={4}
                        placeholder="Write your detailed request or dermal concerns..."
                        value={contactForm.message}
                        onChange={e => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                        className="bg-grey-brand border border-gray-150 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-brand focus:bg-white transition-all resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={contactLoading}
                      className="mt-2 py-4 bg-teal-brand hover:bg-teal-brand-hover text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-teal-brand/10"
                    >
                      {contactLoading ? "Transmitting..." : "Send Message"}
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Call to Action WhatsApp Widget */}
      <a
        href={`https://wa.me/${config?.whatsapp?.replace(/[^0-9]/g, "") || "923001234567"}`}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-40 p-4 bg-[#25d366] text-white rounded-full shadow-2xl hover:scale-110 transition-transform duration-300 flex items-center justify-center border border-white/20 group cursor-pointer"
        title="Book on WhatsApp"
      >
        <MessageCircle className="h-6 w-6" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-[120px] transition-all duration-300 font-sans font-bold text-xs uppercase tracking-wider pl-0 group-hover:pl-2 whitespace-nowrap">
          WhatsApp Us
        </span>
      </a>

      {/* Back to top button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-6 left-6 z-40 p-3.5 bg-charcoal-brand text-white hover:bg-teal-brand rounded-full shadow-2xl hover:scale-105 transition-all duration-300 border border-white/10 flex items-center justify-center cursor-pointer"
        title="Back to Top"
      >
        <ChevronRight className="h-4 w-4 -rotate-90" />
      </button>
    </div>
  );
}
