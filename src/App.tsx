import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import { WebsiteConfig } from "./types";

export default function App() {
  const [currentView, setCurrentView] = useState<"home" | "admin">("home");
  const [config, setConfig] = useState<WebsiteConfig | null>(null);

  useEffect(() => {
    // Fetch website configuration for layout footer
    fetch("/api/website-config")
      .then((res) => res.json())
      .then((data) => setConfig(data))
      .catch(() => {});
  }, []);

  const handleNavigateToSection = (sectionId: string) => {
    setCurrentView("home");
    setTimeout(() => {
      const element = document.querySelector(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-grey-brand/10">
      <Navbar 
        currentView={currentView} 
        onViewChange={(view) => setCurrentView(view)} 
        isAuthenticated={!!localStorage.getItem("adminToken")}
      />
      
      {/* Dynamic Main Layout */}
      <div className={currentView === "home" ? "pt-0" : "pt-[72px]"}>
        {currentView === "home" ? (
          <Home onNavigateToSection={handleNavigateToSection} />
        ) : (
          <Admin />
        )}
      </div>

      {currentView === "home" && (
        <Footer config={config} onNavigateToSection={handleNavigateToSection} />
      )}
    </div>
  );
}
