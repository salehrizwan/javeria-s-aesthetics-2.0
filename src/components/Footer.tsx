import React from "react";
import Logo from "./Logo";
import { Phone, Mail, Clock, MapPin, Instagram, Facebook, MessageCircle } from "lucide-react";
import { WebsiteConfig } from "../types";

interface FooterProps {
  config: WebsiteConfig | null;
  onNavigateToSection: (sectionId: string) => void;
}

export default function Footer({ config, onNavigateToSection }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const handleLinkClick = (e: React.MouseEvent, sectionId: string) => {
    e.preventDefault();
    onNavigateToSection(sectionId);
  };

  return (
    <footer className="bg-charcoal-brand text-white/90 pt-16 pb-8 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div className="flex flex-col gap-5">
          <Logo className="h-10" showText={true} />
          {/* Force custom styling for light-on-dark logo text */}
          <style dangerouslySetInnerHTML={{__html: `
            footer svg path { fill: #0d9488 !important; }
            footer span.text-charcoal-brand { color: #ffffff !important; }
          `}} />
          <p className="text-white/60 text-sm leading-relaxed">
            Pakistan's premium medical-grade clinic delivering world-class skincare treatments, skin rejuvenation, and cosmetic excellence under expert certified supervision.
          </p>
          <div className="flex items-center gap-3 mt-2">
            <a
              href={`https://wa.me/${config?.whatsapp?.replace(/[^0-9]/g, "") || "923001234567"}`}
              target="_blank"
              rel="noreferrer"
              className="p-2.5 bg-teal-brand/10 hover:bg-teal-brand text-teal-brand hover:text-white rounded-full transition-all duration-300 border border-teal-brand/20 cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="p-2.5 bg-teal-brand/10 hover:bg-teal-brand text-teal-brand hover:text-white rounded-full transition-all duration-300 border border-teal-brand/20 cursor-pointer"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="p-2.5 bg-teal-brand/10 hover:bg-teal-brand text-teal-brand hover:text-white rounded-full transition-all duration-300 border border-teal-brand/20 cursor-pointer"
            >
              <Facebook className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Quick Links Column */}
        <div className="flex flex-col gap-4">
          <h4 className="font-display text-lg font-semibold tracking-wide border-l-2 border-teal-brand pl-3 text-white">
            Quick Links
          </h4>
          <ul className="flex flex-col gap-2.5 text-sm text-white/70">
            <li>
              <a href="#about" onClick={(e) => handleLinkClick(e, "#about")} className="hover:text-teal-brand transition-colors cursor-pointer">
                About Javeria
              </a>
            </li>
            <li>
              <a href="#services" onClick={(e) => handleLinkClick(e, "#services")} className="hover:text-teal-brand transition-colors cursor-pointer">
                Clinical Services
              </a>
            </li>
            <li>
              <a href="#why-choose-us" onClick={(e) => handleLinkClick(e, "#why-choose-us")} className="hover:text-teal-brand transition-colors cursor-pointer">
                Why Choose Us
              </a>
            </li>
            <li>
              <a href="#gallery" onClick={(e) => handleLinkClick(e, "#gallery")} className="hover:text-teal-brand transition-colors cursor-pointer">
                Treatment Gallery
              </a>
            </li>
            <li>
              <a href="#before-after" onClick={(e) => handleLinkClick(e, "#before-after")} className="hover:text-teal-brand transition-colors cursor-pointer">
                Before & After
              </a>
            </li>
            <li>
              <a href="#testimonials" onClick={(e) => handleLinkClick(e, "#testimonials")} className="hover:text-teal-brand transition-colors cursor-pointer">
                Patient Testimonials
              </a>
            </li>
          </ul>
        </div>

        {/* Clinical Services Column */}
        <div className="flex flex-col gap-4">
          <h4 className="font-display text-lg font-semibold tracking-wide border-l-2 border-teal-brand pl-3 text-white">
            Our Services
          </h4>
          <ul className="flex flex-col gap-2.5 text-sm text-white/70">
            <li>Hydra Facial Therapy</li>
            <li>Laser Skin Rejuvenation</li>
            <li>Clinical Chemical Peels</li>
            <li>Collagen Microneedling</li>
            <li>Platelet-Rich Plasma (PRP)</li>
            <li>Medical Acne Management</li>
          </ul>
        </div>

        {/* Contact info Column */}
        <div className="flex flex-col gap-4">
          <h4 className="font-display text-lg font-semibold tracking-wide border-l-2 border-teal-brand pl-3 text-white">
            Get In Touch
          </h4>
          <ul className="flex flex-col gap-3.5 text-sm text-white/70">
            <li className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-teal-brand shrink-0 mt-0.5" />
              <div>
                <strong className="block text-white">Lahore Clinic:</strong>
                <span className="text-xs text-white/60">{config?.lahoreAddress || "Phase 5, DHA, Lahore"}</span>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-teal-brand shrink-0 mt-0.5" />
              <div>
                <strong className="block text-white">Burewala Clinic:</strong>
                <span className="text-xs text-white/60">{config?.burewalaAddress || "Main Boulevard, Multan Road, Burewala"}</span>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-teal-brand shrink-0" />
              <span>{config?.phone || "+92 300 1234567"}</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-teal-brand shrink-0" />
              <span className="text-xs">{config?.email || "info@javeriasaesthetics.com"}</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="h-4 w-4 text-teal-brand shrink-0 mt-0.5" />
              <span className="text-xs">{config?.openingHours || "Mon - Sat: 11:00 AM - 08:00 PM"}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/40">
        <p>© {currentYear} Javeria's Aesthetics. All Rights Reserved.</p>
        <p className="flex items-center gap-1.5">
          Certified Aesthetician & Cosmetologist Portal. High Quality Clinical Care.
        </p>
      </div>
    </footer>
  );
}
