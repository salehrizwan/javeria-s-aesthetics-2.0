import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Calendar, Shield, Globe } from "lucide-react";
import Logo from "./Logo";

interface NavbarProps {
  currentView: "home" | "admin";
  onViewChange: (view: "home" | "admin") => void;
  isAuthenticated: boolean;
}

export default function Navbar({ currentView, onViewChange, isAuthenticated }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "About", href: "#about" },
    { name: "Services", href: "#services" },
    { name: "Why Us", href: "#why-choose-us" },
    { name: "Gallery", href: "#gallery" },
    { name: "Before & After", href: "#before-after" },
    { name: "Testimonials", href: "#testimonials" },
    { name: "Contact", href: "#contact" },
  ];

  const handleLinkClick = (href: string) => {
    setMobileMenuOpen(false);
    if (currentView !== "home") {
      onViewChange("home");
      // Delay scroll to allow page to mount
      setTimeout(() => {
        const target = document.querySelector(href);
        target?.scrollIntoView({ behavior: "smooth" });
      }, 300);
    } else {
      const target = document.querySelector(href);
      target?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled || currentView === "admin"
          ? "bg-white/80 backdrop-blur-md shadow-sm border-b border-border-brand py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <div className="cursor-pointer" onClick={() => onViewChange("home")}>
          <Logo className="h-10" />
        </div>

        {/* Desktop Navigation */}
        {currentView === "home" ? (
          <nav className="hidden lg:flex items-center gap-8 font-medium text-sm text-charcoal-brand/80">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => handleLinkClick(link.href)}
                className="hover:text-teal-brand transition-colors duration-300 relative group cursor-pointer"
              >
                {link.name}
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-teal-brand transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </nav>
        ) : (
          <div className="hidden lg:flex items-center gap-2 font-medium text-sm text-charcoal-brand">
            <span className="px-3 py-1 bg-teal-brand/10 text-teal-brand rounded-full text-xs font-semibold flex items-center gap-1.5 border border-teal-brand/20">
              <Shield className="h-3.5 w-3.5" />
              Admin Portal
            </span>
            {isAuthenticated && (
              <span className="text-xs text-charcoal-brand/60">Session Secure</span>
            )}
          </div>
        )}

        {/* CTAs */}
        <div className="hidden lg:flex items-center gap-4">
          {currentView === "home" ? (
            <>
              <button
                onClick={() => onViewChange("admin")}
                className="text-xs font-semibold text-charcoal-brand/70 hover:text-teal-brand flex items-center gap-1.5 py-2 px-3 hover:bg-teal-brand/5 rounded-lg transition-all cursor-pointer"
              >
                <Shield className="h-3.5 w-3.5" />
                Admin
              </button>
              <button
                onClick={() => handleLinkClick("#booking")}
                className="bg-gradient-to-r from-teal-brand to-teal-brand-hover hover:scale-[1.03] text-white px-5 py-2.5 rounded-full font-semibold text-sm shadow-md shadow-teal-brand/20 transition-all duration-300 flex items-center gap-2 cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
                Book Appointment
              </button>
            </>
          ) : (
            <button
              onClick={() => onViewChange("home")}
              className="border border-teal-brand text-teal-brand hover:bg-teal-brand hover:text-white px-5 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 flex items-center gap-2 cursor-pointer"
            >
              <Globe className="h-4 w-4" />
              View Live Website
            </button>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="lg:hidden flex items-center gap-3">
          {currentView === "home" && (
            <button
              onClick={() => onViewChange("admin")}
              className="p-1.5 hover:bg-teal-brand/10 text-charcoal-brand/80 hover:text-teal-brand rounded-lg transition-colors cursor-pointer"
              title="Admin Login"
            >
              <Shield className="h-5 w-5" />
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 hover:bg-teal-brand/10 text-charcoal-brand rounded-lg transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="absolute top-full left-0 right-0 bg-white shadow-lg border-b border-border-brand py-6 px-6 lg:hidden flex flex-col gap-5"
          >
            {currentView === "home" ? (
              <>
                <div className="flex flex-col gap-4 font-semibold text-charcoal-brand">
                  {navLinks.map((link) => (
                    <button
                      key={link.name}
                      onClick={() => handleLinkClick(link.href)}
                      className="text-left py-2 hover:text-teal-brand border-b border-gray-100 transition-colors cursor-pointer"
                    >
                      {link.name}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-3 mt-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onViewChange("admin");
                    }}
                    className="w-full border border-gray-200 text-charcoal-brand py-3 rounded-full font-semibold text-sm flex items-center justify-center gap-2 hover:bg-gray-50 cursor-pointer"
                  >
                    <Shield className="h-4 w-4" />
                    Admin Dashboard
                  </button>
                  <button
                    onClick={() => handleLinkClick("#booking")}
                    className="w-full bg-gradient-to-r from-teal-brand to-teal-brand-hover text-white py-3 rounded-full font-semibold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    <Calendar className="h-4 w-4" />
                    Book Appointment
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 justify-center py-2 px-3 bg-teal-brand/10 text-teal-brand rounded-lg text-sm font-semibold border border-teal-brand/20">
                  <Shield className="h-4 w-4" />
                  Admin Dashboard Portal
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onViewChange("home");
                  }}
                  className="w-full bg-gradient-to-r from-teal-brand to-teal-brand-hover text-white py-3 rounded-full font-semibold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <Globe className="h-4 w-4" />
                  View Live Website
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
