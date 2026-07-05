import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShieldAlert, 
  Key, 
  LogOut, 
  Calendar, 
  Sparkles, 
  Image as ImageIcon, 
  MessageSquare, 
  FileText, 
  Check, 
  Trash2, 
  Edit3, 
  Search, 
  Plus, 
  X, 
  Filter,
  CheckCircle,
  Eye,
  EyeOff,
  User,
  Settings,
  MapPin,
  Clock,
  Phone,
  Mail,
  ShieldCheck,
  ChevronRight,
  RefreshCw,
  Star
} from "lucide-react";
import { Appointment, Service, GalleryItem, Testimonial, ContactMessage, WebsiteConfig } from "../types";

export default function Admin() {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Active panel tab state
  const [activeTab, setActiveTab] = useState<"dashboard" | "appointments" | "services" | "gallery" | "testimonials" | "messages" | "config">("dashboard");

  // System states
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [config, setConfig] = useState<WebsiteConfig | null>(null);
  const [sysLoading, setSysLoading] = useState(true);

  // Action/Modal states
  const [successToast, setSuccessToast] = useState("");
  const [errorToast, setErrorToast] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; type: string } | null>(null);

  // Search/Filter states
  const [aptSearch, setAptSearch] = useState("");
  const [aptFilter, setAptFilter] = useState("All"); // All, Pending, Confirmed, Completed, Cancelled

  // Form edit states
  const [isAddingApt, setIsAddingApt] = useState(false);
  const [editingApt, setEditingApt] = useState<Appointment | null>(null);
  const [aptForm, setAptForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    serviceId: "",
    location: "Lahore" as "Lahore" | "Burewala",
    notes: ""
  });

  const [isEditingService, setIsEditingService] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    longDescription: "",
    price: "",
    duration: "",
    image: "",
    category: "",
    order: 0
  });

  const [isAddingGallery, setIsAddingGallery] = useState(false);
  const [galleryForm, setGalleryForm] = useState({
    title: "",
    description: "",
    image: "",
    category: ""
  });

  const [isAddingTestimonial, setIsAddingTestimonial] = useState(false);
  const [testimonialForm, setTestimonialForm] = useState({
    name: "",
    role: "",
    rating: 5,
    text: "",
    visible: true
  });

  const [configForm, setConfigForm] = useState({
    heroTitle: "",
    heroSubtitle: "",
    aboutText: "",
    phone: "",
    whatsapp: "",
    email: "",
    lahoreAddress: "",
    burewalaAddress: "",
    openingHours: ""
  });

  // Verify authentication on mount
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      verifyTokenOnServer(token);
    } else {
      setIsAuthenticated(false);
      setSysLoading(false);
    }
  }, []);

  const verifyTokenOnServer = async (token: string) => {
    try {
      const res = await fetch("/api/auth/status", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.authenticated) {
        setIsAuthenticated(true);
        fetchDashboardData();
      } else {
        localStorage.removeItem("adminToken");
        setIsAuthenticated(false);
      }
    } catch (e) {
      setIsAuthenticated(false);
    } finally {
      setSysLoading(false);
    }
  };

  const fetchDashboardData = async () => {
    const token = localStorage.getItem("adminToken");
    if (!token) return;
    setSysLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [resApts, resSvc, resGal, resTest, resMsg, resConf] = await Promise.all([
        fetch("/api/appointments", { headers }).then(r => r.json()),
        fetch("/api/services").then(r => r.json()),
        fetch("/api/gallery").then(r => r.json()),
        fetch("/api/testimonials").then(r => r.json()),
        fetch("/api/contact-messages", { headers }).then(r => r.json()),
        fetch("/api/website-config").then(r => r.json())
      ]);

      setAppointments(resApts);
      setServices(resSvc);
      setGallery(resGal);
      setTestimonials(resTest);
      setMessages(resMsg);
      setConfig(resConf);

      // Prepopulate config form
      if (resConf) {
        setConfigForm({
          heroTitle: resConf.heroTitle || "",
          heroSubtitle: resConf.heroSubtitle || "",
          aboutText: resConf.aboutText || "",
          phone: resConf.phone || "",
          whatsapp: resConf.whatsapp || "",
          email: resConf.email || "",
          lahoreAddress: resConf.lahoreAddress || "",
          burewalaAddress: resConf.burewalaAddress || "",
          openingHours: resConf.openingHours || ""
        });
      }
    } catch (err) {
      triggerToast("Error fetching live dashboard metrics.", "error");
    } finally {
      setSysLoading(false);
    }
  };

  const triggerToast = (msg: string, type: "success" | "error" = "success") => {
    if (type === "success") {
      setSuccessToast(msg);
      setTimeout(() => setSuccessToast(""), 4000);
    } else {
      setErrorToast(msg);
      setTimeout(() => setErrorToast(""), 4000);
    }
  };

  // --- Login Submit ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("adminToken", data.token);
        setIsAuthenticated(true);
        fetchDashboardData();
      } else {
        setAuthError(data.error || "Access Denied. Invalid password.");
      }
    } catch (err) {
      setAuthError("Network connection failure.");
    } finally {
      setAuthLoading(false);
    }
  };

  // --- Logout ---
  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setIsAuthenticated(false);
    setAppointments([]);
    setMessages([]);
    triggerToast("Logged out successfully.");
  };

  // --- Delete handlers ---
  const performDeletion = async () => {
    if (!deleteTarget) return;
    const { id, type } = deleteTarget;
    const token = localStorage.getItem("adminToken");
    if (!token) return;

    try {
      let endpoint = "";
      if (type === "appointment") endpoint = `/api/appointments/${id}`;
      else if (type === "service") endpoint = `/api/services/${id}`;
      else if (type === "gallery") endpoint = `/api/gallery/${id}`;
      else if (type === "testimonial") endpoint = `/api/testimonials/${id}`;
      else if (type === "message") endpoint = `/api/contact-messages/${id}`;

      const res = await fetch(endpoint, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        triggerToast(`${type.charAt(0).toUpperCase() + type.slice(1)} removed successfully.`);
        fetchDashboardData();
      } else {
        triggerToast(`Failed to remove ${type}.`, "error");
      }
    } catch (e) {
      triggerToast("Error committing database write.", "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  // --- Appointment operations ---
  const handleSaveApt = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("adminToken");
    if (!token) return;

    try {
      const isEditing = !!editingApt;
      const method = isEditing ? "PUT" : "POST";
      const endpoint = isEditing ? `/api/appointments/${editingApt.id}` : "/api/appointments";
      
      const payload = isEditing ? { ...editingApt, ...aptForm } : aptForm;

      const res = await fetch(endpoint, {
        method,
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        triggerToast(isEditing ? "Appointment updated." : "Appointment added.");
        setIsAddingApt(false);
        setEditingApt(null);
        setAptForm({
          name: "",
          email: "",
          phone: "",
          date: "",
          time: "",
          serviceId: "",
          location: "Lahore",
          notes: ""
        });
        fetchDashboardData();
      } else {
        triggerToast("Failed to save appointment.", "error");
      }
    } catch (err) {
      triggerToast("Error saving data.", "error");
    }
  };

  const handleUpdateAptStatus = async (id: string, status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled') => {
    const token = localStorage.getItem("adminToken");
    if (!token) return;
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        triggerToast(`Appointment status changed to ${status}.`);
        fetchDashboardData();
      }
    } catch (err) {
      triggerToast("Failed to change status.", "error");
    }
  };

  // --- Service operations ---
  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("adminToken");
    if (!token) return;

    try {
      const isEditing = !!editingService;
      const method = isEditing ? "PUT" : "POST";
      const endpoint = isEditing ? `/api/services/${editingService.id}` : "/api/services";
      
      const payload = isEditing ? { ...editingService, ...serviceForm } : serviceForm;

      const res = await fetch(endpoint, {
        method,
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        triggerToast(isEditing ? "Service updated successfully." : "Service created successfully.");
        setIsEditingService(false);
        setEditingService(null);
        setServiceForm({
          name: "",
          description: "",
          longDescription: "",
          price: "",
          duration: "",
          image: "",
          category: "",
          order: 0
        });
        fetchDashboardData();
      } else {
        triggerToast("Failed to save service.", "error");
      }
    } catch (err) {
      triggerToast("Error saving service.", "error");
    }
  };

  // --- Gallery operations ---
  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("adminToken");
    if (!token) return;

    try {
      const res = await fetch("/api/gallery", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(galleryForm)
      });

      if (res.ok) {
        triggerToast("Gallery image published.");
        setIsAddingGallery(false);
        setGalleryForm({ title: "", description: "", image: "", category: "" });
        fetchDashboardData();
      }
    } catch (err) {
      triggerToast("Error adding image.", "error");
    }
  };

  // --- Testimonial operations ---
  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("adminToken");
    if (!token) return;

    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(testimonialForm)
      });

      if (res.ok) {
        triggerToast("Review published.");
        setIsAddingTestimonial(false);
        setTestimonialForm({ name: "", role: "", rating: 5, text: "", visible: true });
        fetchDashboardData();
      }
    } catch (err) {
      triggerToast("Error publishing review.", "error");
    }
  };

  const handleToggleTestimonialVisibility = async (id: string, visible: boolean) => {
    const token = localStorage.getItem("adminToken");
    if (!token) return;
    try {
      const res = await fetch(`/api/testimonials/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ visible })
      });
      if (res.ok) {
        triggerToast(visible ? "Review is now visible." : "Review hidden.");
        fetchDashboardData();
      }
    } catch (err) {
      triggerToast("Error changing review state.", "error");
    }
  };

  // --- Contact Message operations ---
  const handleMarkMessageRead = async (id: string, read: boolean) => {
    const token = localStorage.getItem("adminToken");
    if (!token) return;
    try {
      const res = await fetch(`/api/contact-messages/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ read })
      });
      if (res.ok) {
        triggerToast(read ? "Message marked as read." : "Message marked as unread.");
        fetchDashboardData();
      }
    } catch (err) {
      triggerToast("Error marking message status.", "error");
    }
  };

  // --- Configuration operations ---
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("adminToken");
    if (!token) return;

    try {
      const res = await fetch("/api/website-config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(configForm)
      });

      if (res.ok) {
        triggerToast("Website configurations updated successfully!");
        fetchDashboardData();
      } else {
        triggerToast("Failed to save settings.", "error");
      }
    } catch (err) {
      triggerToast("Error updating settings.", "error");
    }
  };

  // ==================== VIEWS RENDERING ====================

  // --- RENDER 1: LOGIN PAGE ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-grey-brand/50 flex items-center justify-center py-12 px-6">
        <div className="absolute top-10 flex flex-col items-center select-none">
          <span className="font-sans font-bold text-xl tracking-wider text-charcoal-brand">JAVERIA'S</span>
          <span className="font-display font-medium text-xs tracking-[0.25em] text-teal-brand uppercase mt-0.5">AESTHETICS</span>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 sm:p-12 rounded-[2.5rem] shadow-xl border border-border-brand/40 w-full max-w-md text-center"
        >
          <div className="p-4 bg-teal-brand/10 text-teal-brand rounded-2xl w-fit mx-auto mb-6">
            <Key className="h-6 w-6" />
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-brand">
            Clinician Access Portal
          </h2>
          <p className="text-gray-400 text-xs sm:text-sm mt-1 mb-8 leading-relaxed">
            Please enter your administrative clinic password to unlock data management sheets.
          </p>

          <form onSubmit={handleLogin} className="flex flex-col gap-4 text-left">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold pl-1">
                Security Password
              </label>
              <input 
                type="password"
                required
                placeholder="••••••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="bg-grey-brand border border-gray-150 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-brand focus:bg-white transition-all text-center tracking-widest"
              />
            </div>

            {authError && (
              <div className="p-3 bg-red-50 text-red-500 rounded-lg text-xs font-semibold flex items-center gap-2 border border-red-100">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full mt-2 py-3.5 bg-teal-brand hover:bg-teal-brand-hover text-white rounded-xl font-bold text-sm tracking-wider uppercase transition-all shadow-md cursor-pointer"
            >
              {authLoading ? "Verifying..." : "Access Dashboard"}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Filter Appointments
  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = apt.name.toLowerCase().includes(aptSearch.toLowerCase()) || 
                          apt.phone.includes(aptSearch) || 
                          apt.email.toLowerCase().includes(aptSearch.toLowerCase());
    const matchesFilter = aptFilter === "All" || apt.status === aptFilter;
    return matchesSearch && matchesFilter;
  });

  const unreadMessagesCount = messages.filter(m => !m.read).length;
  const pendingAppointmentsCount = appointments.filter(a => a.status === "Pending").length;

  return (
    <div className="min-h-screen bg-grey-brand flex">
      {/* 1. SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-charcoal-brand text-white border-r border-white/5 flex flex-col justify-between shrink-0">
        <div className="flex flex-col">
          {/* Sidebar Header */}
          <div className="p-6 border-b border-white/5 flex flex-col select-none">
            <span className="font-sans font-extrabold text-sm tracking-wider text-white">JAVERIA'S</span>
            <span className="font-display font-medium text-[10px] tracking-[0.2em] text-teal-brand uppercase mt-0.5">ADMIN PORTAL</span>
          </div>

          {/* Nav Items */}
          <nav className="p-4 flex flex-col gap-1.5 text-left text-sm text-white/70">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${
                activeTab === "dashboard" ? "bg-teal-brand text-white font-semibold" : "hover:bg-white/5 hover:text-white"
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>Metrics Overview</span>
            </button>
            <button
              onClick={() => setActiveTab("appointments")}
              className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all cursor-pointer ${
                activeTab === "appointments" ? "bg-teal-brand text-white font-semibold" : "hover:bg-white/5 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4" />
                <span>Appointments</span>
              </div>
              {pendingAppointmentsCount > 0 && (
                <span className="text-[10px] font-bold bg-amber-500 text-charcoal-brand px-1.5 py-0.5 rounded-full">
                  {pendingAppointmentsCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("services")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${
                activeTab === "services" ? "bg-teal-brand text-white font-semibold" : "hover:bg-white/5 hover:text-white"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              <span>Services Catalog</span>
            </button>
            <button
              onClick={() => setActiveTab("gallery")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${
                activeTab === "gallery" ? "bg-teal-brand text-white font-semibold" : "hover:bg-white/5 hover:text-white"
              }`}
            >
              <ImageIcon className="h-4 w-4" />
              <span>Gallery Items</span>
            </button>
            <button
              onClick={() => setActiveTab("testimonials")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${
                activeTab === "testimonials" ? "bg-teal-brand text-white font-semibold" : "hover:bg-white/5 hover:text-white"
              }`}
            >
              <Star className="h-4 w-4" />
              <span>Reviews Catalog</span>
            </button>
            <button
              onClick={() => setActiveTab("messages")}
              className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all cursor-pointer ${
                activeTab === "messages" ? "bg-teal-brand text-white font-semibold" : "hover:bg-white/5 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="h-4 w-4" />
                <span>Inbox Messages</span>
              </div>
              {unreadMessagesCount > 0 && (
                <span className="text-[10px] font-bold bg-teal-brand text-white px-1.5 py-0.5 rounded-full">
                  {unreadMessagesCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("config")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${
                activeTab === "config" ? "bg-teal-brand text-white font-semibold" : "hover:bg-white/5 hover:text-white"
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>Website Editor</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all text-xs font-semibold cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-grow flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-white border-b border-border-brand/40 px-8 py-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-charcoal-brand uppercase tracking-wider">
            {activeTab === "dashboard" ? "Metrics Overview" : 
             activeTab === "appointments" ? "Appointments Ledger" :
             activeTab === "services" ? "Services Catalog Editor" :
             activeTab === "gallery" ? "Clinical Gallery Editor" :
             activeTab === "testimonials" ? "Client Review Ledger" :
             activeTab === "messages" ? "Dermal Inquiry Inbox" : "Clinical Website Content Editor"}
          </h2>

          <div className="flex items-center gap-4">
            <button
              onClick={fetchDashboardData}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer text-gray-500"
              title="Refresh Data"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <span className="text-xs text-gray-400">
              Welcome, Clinic Admin
            </span>
          </div>
        </header>

        {/* Dashboard Panels Wrapper */}
        <div className="p-8 flex-grow overflow-y-auto">
          {sysLoading ? (
            <div className="h-64 flex items-center justify-center flex-col gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-brand/20 border-t-teal-brand"></div>
              <span className="text-xs text-gray-400">Writing database states...</span>
            </div>
          ) : (
            <>
              {/* --- TAB A: OVERVIEW METRICS DASHBOARD --- */}
              {activeTab === "dashboard" && (
                <div className="flex flex-col gap-8 text-left">
                  {/* Grid Stat Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Stat A */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-border-brand/40">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs text-gray-400 font-semibold block uppercase tracking-wider">Appointments</span>
                          <span className="block text-3xl font-bold font-display mt-2 text-charcoal-brand">
                            {appointments.length}
                          </span>
                        </div>
                        <div className="p-3 bg-teal-brand/10 text-teal-brand rounded-xl">
                          <Calendar className="h-5 w-5" />
                        </div>
                      </div>
                      <span className="block text-xs text-amber-500 mt-4 font-semibold">
                        {pendingAppointmentsCount} pending authorization
                      </span>
                    </div>

                    {/* Stat B */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-border-brand/40">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs text-gray-400 font-semibold block uppercase tracking-wider">Inbox Submissions</span>
                          <span className="block text-3xl font-bold font-display mt-2 text-charcoal-brand">
                            {messages.length}
                          </span>
                        </div>
                        <div className="p-3 bg-teal-brand/10 text-teal-brand rounded-xl">
                          <MessageSquare className="h-5 w-5" />
                        </div>
                      </div>
                      <span className="block text-xs text-teal-brand font-semibold mt-4">
                        {unreadMessagesCount} unread customer messages
                      </span>
                    </div>

                    {/* Stat C */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-border-brand/40">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs text-gray-400 font-semibold block uppercase tracking-wider">Clinical Services</span>
                          <span className="block text-3xl font-bold font-display mt-2 text-charcoal-brand">
                            {services.length}
                          </span>
                        </div>
                        <div className="p-3 bg-teal-brand/10 text-teal-brand rounded-xl">
                          <Sparkles className="h-5 w-5" />
                        </div>
                      </div>
                      <span className="block text-xs text-gray-400 mt-4">
                        Active medical treatments
                      </span>
                    </div>

                    {/* Stat D */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-border-brand/40">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs text-gray-400 font-semibold block uppercase tracking-wider">Testimonials</span>
                          <span className="block text-3xl font-bold font-display mt-2 text-charcoal-brand">
                            {testimonials.length}
                          </span>
                        </div>
                        <div className="p-3 bg-teal-brand/10 text-teal-brand rounded-xl">
                          <Star className="h-5 w-5" />
                        </div>
                      </div>
                      <span className="block text-xs text-gray-400 mt-4">
                        Published reviews
                      </span>
                    </div>
                  </div>

                  {/* Recent Activity Grid split-screen */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Appointments */}
                    <div className="bg-white p-6 rounded-2xl border border-border-brand/40 flex flex-col">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-display font-bold text-lg text-charcoal-brand">
                          Recent Appointment Queries
                        </h4>
                        <button 
                          onClick={() => setActiveTab("appointments")}
                          className="text-xs font-bold text-teal-brand hover:underline"
                        >
                          Manage Ledger
                        </button>
                      </div>
                      <div className="divide-y divide-gray-100 flex-grow">
                        {appointments.slice(0, 5).map(apt => (
                          <div key={apt.id} className="py-3 flex justify-between items-center text-sm">
                            <div>
                              <strong className="block text-charcoal-brand">{apt.name}</strong>
                              <span className="text-xs text-gray-400">{apt.phone} • {apt.date} at {apt.time}</span>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                              apt.status === "Pending" ? "bg-amber-100 text-amber-600" :
                              apt.status === "Confirmed" ? "bg-teal-brand/10 text-teal-brand" :
                              apt.status === "Completed" ? "bg-gray-100 text-gray-600" : "bg-red-50 text-red-500"
                            }`}>
                              {apt.status}
                            </span>
                          </div>
                        ))}
                        {appointments.length === 0 && (
                          <p className="text-xs text-gray-400 py-6">No appointment bookings logged.</p>
                        )}
                      </div>
                    </div>

                    {/* Recent Inquiries */}
                    <div className="bg-white p-6 rounded-2xl border border-border-brand/40 flex flex-col">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-display font-bold text-lg text-charcoal-brand">
                          Customer Dermal Inquiries
                        </h4>
                        <button 
                          onClick={() => setActiveTab("messages")}
                          className="text-xs font-bold text-teal-brand hover:underline"
                        >
                          Manage Inbox
                        </button>
                      </div>
                      <div className="divide-y divide-gray-100 flex-grow">
                        {messages.slice(0, 5).map(msg => (
                          <div key={msg.id} className="py-3 flex justify-between items-start text-sm">
                            <div className="max-w-[75%]">
                              <strong className={`block text-charcoal-brand ${!msg.read ? "font-bold text-teal-brand" : ""}`}>
                                {msg.name} {!msg.read && "• (Unread)"}
                              </strong>
                              <p className="text-xs text-gray-400 truncate mt-0.5">{msg.message}</p>
                            </div>
                            <span className="text-[10px] text-gray-400">
                              {new Date(msg.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                        {messages.length === 0 && (
                          <p className="text-xs text-gray-400 py-6">No contact messages logged.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* --- TAB B: APPOINTMENTS LEDGER --- */}
              {activeTab === "appointments" && (
                <div className="flex flex-col gap-6 text-left">
                  {/* Search and control bar */}
                  <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-white p-4 rounded-xl border border-border-brand/40">
                    <div className="flex items-center gap-2 bg-grey-brand px-4 py-2.5 rounded-xl border border-gray-150 flex-grow max-w-md">
                      <Search className="h-4 w-4 text-gray-400 shrink-0" />
                      <input 
                        type="text" 
                        placeholder="Search by client name, email, or phone..."
                        value={aptSearch}
                        onChange={e => setAptSearch(e.target.value)}
                        className="bg-transparent border-none outline-none text-sm w-full focus:ring-0"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Filter className="h-3.5 w-3.5" />
                        <span>Filter:</span>
                      </div>
                      <select
                        value={aptFilter}
                        onChange={e => setAptFilter(e.target.value)}
                        className="bg-grey-brand px-3 py-2 rounded-lg text-xs font-semibold focus:outline-none border border-gray-200"
                      >
                        <option value="All">All Appointments</option>
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>

                      <button
                        onClick={() => {
                          setIsAddingApt(true);
                          setEditingApt(null);
                        }}
                        className="bg-teal-brand text-white text-xs font-bold uppercase tracking-wider py-2.5 px-4 rounded-lg flex items-center gap-1.5 hover:bg-teal-brand-hover transition-colors cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        Add Appointment
                      </button>
                    </div>
                  </div>

                  {/* Add/Edit Modal (inline form for clean space saving) */}
                  <AnimatePresence>
                    {isAddingApt && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-white p-6 rounded-2xl border border-teal-brand/30"
                      >
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="font-display font-bold text-lg text-charcoal-brand">
                            {editingApt ? "Edit Appointment Details" : "Log New Clinical Appointment"}
                          </h4>
                          <button 
                            onClick={() => {
                              setIsAddingApt(false);
                              setEditingApt(null);
                            }}
                            className="p-1 hover:bg-gray-100 rounded-full cursor-pointer text-gray-400"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <form onSubmit={handleSaveApt} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <input 
                            type="text" 
                            required
                            placeholder="Client Full Name"
                            value={aptForm.name}
                            onChange={e => setAptForm(prev => ({ ...prev, name: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                          <input 
                            type="email" 
                            required
                            placeholder="Client Email"
                            value={aptForm.email}
                            onChange={e => setAptForm(prev => ({ ...prev, email: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                          <input 
                            type="tel" 
                            required
                            placeholder="Phone Number"
                            value={aptForm.phone}
                            onChange={e => setAptForm(prev => ({ ...prev, phone: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                          <input 
                            type="date" 
                            required
                            value={aptForm.date}
                            onChange={e => setAptForm(prev => ({ ...prev, date: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                          <input 
                            type="text" 
                            required
                            placeholder="Time Slot (e.g. 11:00 AM)"
                            value={aptForm.time}
                            onChange={e => setAptForm(prev => ({ ...prev, time: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                          <select 
                            required
                            value={aptForm.serviceId}
                            onChange={e => setAptForm(prev => ({ ...prev, serviceId: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          >
                            <option value="">Select Treatment</option>
                            {services.map(svc => (
                              <option key={svc.id} value={svc.id}>{svc.name}</option>
                            ))}
                            <option value="general-consultation">Skin Consultation</option>
                          </select>
                          <select 
                            required
                            value={aptForm.location}
                            onChange={e => setAptForm(prev => ({ ...prev, location: e.target.value as "Lahore" | "Burewala" }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          >
                            <option value="Lahore">Lahore Center</option>
                            <option value="Burewala">Burewala Center</option>
                          </select>
                          <input 
                            type="text" 
                            placeholder="Clinical concerns / notes"
                            value={aptForm.notes}
                            onChange={e => setAptForm(prev => ({ ...prev, notes: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none md:col-span-2"
                          />
                          <div className="md:col-span-3 flex justify-end gap-3 mt-2">
                            <button
                              type="button"
                              onClick={() => {
                                setIsAddingApt(false);
                                setEditingApt(null);
                              }}
                              className="px-4 py-2 border border-gray-200 text-xs font-semibold rounded-lg hover:bg-gray-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-5 py-2 bg-teal-brand text-white text-xs font-bold rounded-lg hover:bg-teal-brand-hover transition-colors cursor-pointer"
                            >
                              {editingApt ? "Save Changes" : "Log Appointment"}
                            </button>
                          </div>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Table Data list */}
                  <div className="bg-white rounded-2xl border border-border-brand/40 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-grey-brand border-b border-gray-150 text-xs text-gray-400 font-semibold uppercase">
                          <th className="p-4 pl-6">Client Name</th>
                          <th className="p-4">Contact Coordinate</th>
                          <th className="p-4">Date & Time</th>
                          <th className="p-4">Location</th>
                          <th className="p-4">Treatment</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 pr-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-sm">
                        {filteredAppointments.map(apt => {
                          const associatedService = services.find(s => s.id === apt.serviceId)?.name || "Skin Consultation";
                          return (
                            <tr key={apt.id} className="hover:bg-gray-50/50">
                              <td className="p-4 pl-6">
                                <strong className="block text-charcoal-brand font-semibold">{apt.name}</strong>
                                {apt.notes && <span className="text-[11px] text-gray-400 italic block mt-0.5">Notes: {apt.notes}</span>}
                              </td>
                              <td className="p-4">
                                <span className="block">{apt.phone}</span>
                                <span className="block text-xs text-gray-400">{apt.email}</span>
                              </td>
                              <td className="p-4">
                                <span className="block font-medium">{apt.date}</span>
                                <span className="block text-xs text-gray-400">{apt.time}</span>
                              </td>
                              <td className="p-4">
                                <span className="px-2 py-0.5 bg-teal-brand/10 text-teal-brand text-[10px] font-bold rounded">
                                  {apt.location}
                                </span>
                              </td>
                              <td className="p-4 text-xs font-semibold text-gray-600">
                                {associatedService}
                              </td>
                              <td className="p-4">
                                <select
                                  value={apt.status}
                                  onChange={e => handleUpdateAptStatus(apt.id, e.target.value as any)}
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border focus:outline-none ${
                                    apt.status === "Pending" ? "bg-amber-50 text-amber-500 border-amber-200" :
                                    apt.status === "Confirmed" ? "bg-teal-brand/10 text-teal-brand border-teal-brand/20" :
                                    apt.status === "Completed" ? "bg-green-50 text-green-500 border-green-200" : "bg-red-50 text-red-400 border-red-100"
                                  }`}
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Confirmed">Confirmed</option>
                                  <option value="Completed">Completed</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </td>
                              <td className="p-4 pr-6 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => {
                                      setEditingApt(apt);
                                      setAptForm({
                                        name: apt.name,
                                        email: apt.email,
                                        phone: apt.phone,
                                        date: apt.date,
                                        time: apt.time,
                                        serviceId: apt.serviceId,
                                        location: apt.location,
                                        notes: apt.notes || ""
                                      });
                                      setIsAddingApt(true);
                                    }}
                                    className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-teal-brand transition-colors cursor-pointer"
                                  >
                                    <Edit3 className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteTarget({ id: apt.id, type: "appointment" })}
                                    className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                        {filteredAppointments.length === 0 && (
                          <tr>
                            <td colSpan={7} className="text-center p-8 text-gray-400">
                              No matching appointment bookings found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* --- TAB C: SERVICES CATALOG EDITOR --- */}
              {activeTab === "services" && (
                <div className="flex flex-col gap-6 text-left">
                  <div className="flex justify-between items-center">
                    <h4 className="font-display font-bold text-lg text-charcoal-brand">
                      Clinic Services Database
                    </h4>
                    <button
                      onClick={() => {
                        setIsEditingService(true);
                        setEditingService(null);
                        setServiceForm({
                          name: "",
                          description: "",
                          longDescription: "",
                          price: "",
                          duration: "",
                          image: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=800",
                          category: "Skin Care",
                          order: services.length + 1
                        });
                      }}
                      className="bg-teal-brand text-white text-xs font-bold uppercase tracking-wider py-2.5 px-4 rounded-lg flex items-center gap-1.5 hover:bg-teal-brand-hover transition-colors cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      Add Treatment Service
                    </button>
                  </div>

                  {/* Add/Edit modal drawer */}
                  <AnimatePresence>
                    {isEditingService && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-white p-6 rounded-2xl border border-teal-brand/30 flex flex-col gap-4"
                      >
                        <div className="flex justify-between items-center">
                          <h4 className="font-display font-bold text-base text-charcoal-brand">
                            {editingService ? `Edit Service: ${editingService.name}` : "Configure New Medical Treatment"}
                          </h4>
                          <button 
                            onClick={() => {
                              setIsEditingService(false);
                              setEditingService(null);
                            }}
                            className="p-1 hover:bg-gray-100 rounded-full cursor-pointer text-gray-400"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <form onSubmit={handleSaveService} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Treatment Name *</label>
                            <input 
                              type="text" required
                              placeholder="e.g. Laser Resurfacing"
                              value={serviceForm.name}
                              onChange={e => setServiceForm(prev => ({ ...prev, name: e.target.value }))}
                              className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Category Category *</label>
                            <input 
                              type="text" required
                              placeholder="e.g. Laser Care"
                              value={serviceForm.category}
                              onChange={e => setServiceForm(prev => ({ ...prev, category: e.target.value }))}
                              className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Cost (PKR) *</label>
                            <input 
                              type="text" required
                              placeholder="e.g. PKR 15,000"
                              value={serviceForm.price}
                              onChange={e => setServiceForm(prev => ({ ...prev, price: e.target.value }))}
                              className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Duration *</label>
                            <input 
                              type="text" required
                              placeholder="e.g. 60 Mins"
                              value={serviceForm.duration}
                              onChange={e => setServiceForm(prev => ({ ...prev, duration: e.target.value }))}
                              className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5 md:col-span-2">
                            <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Service Thumbnail Image URL *</label>
                            <input 
                              type="text" required
                              placeholder="Unsplash / Web direct link"
                              value={serviceForm.image}
                              onChange={e => setServiceForm(prev => ({ ...prev, image: e.target.value }))}
                              className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5 md:col-span-2">
                            <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Short Card Description *</label>
                            <input 
                              type="text" required
                              placeholder="Brevity description for directory card"
                              value={serviceForm.description}
                              onChange={e => setServiceForm(prev => ({ ...prev, description: e.target.value }))}
                              className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5 md:col-span-2">
                            <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Detailed Procedure Description *</label>
                            <textarea 
                              required rows={3}
                              placeholder="Step-by-step clinical process detailed explanations"
                              value={serviceForm.longDescription}
                              onChange={e => setServiceForm(prev => ({ ...prev, longDescription: e.target.value }))}
                              className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none resize-none"
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Catalog Sort Order (Number)</label>
                            <input 
                              type="number"
                              value={serviceForm.order}
                              onChange={e => setServiceForm(prev => ({ ...prev, order: parseInt(e.target.value, 10) || 0 }))}
                              className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                            />
                          </div>

                          <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                            <button
                              type="button"
                              onClick={() => {
                                setIsEditingService(false);
                                setEditingService(null);
                              }}
                              className="px-4 py-2 border border-gray-200 text-xs font-semibold rounded-lg hover:bg-gray-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-5 py-2 bg-teal-brand text-white text-xs font-bold rounded-lg hover:bg-teal-brand-hover transition-colors cursor-pointer"
                            >
                              Save Treatment
                            </button>
                          </div>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Services Grid cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {services.map(svc => (
                      <div key={svc.id} className="bg-white rounded-2xl border border-border-brand/40 overflow-hidden shadow-sm flex flex-col justify-between">
                        <div className="p-6 flex gap-4">
                          <img 
                            src={svc.image} 
                            alt={svc.name} 
                            className="w-20 h-20 rounded-xl object-cover shrink-0 bg-gray-150"
                          />
                          <div className="flex-grow">
                            <div className="flex justify-between items-start">
                              <h5 className="font-display font-bold text-lg text-charcoal-brand">{svc.name}</h5>
                              <span className="text-[10px] bg-teal-brand/10 text-teal-brand font-bold px-2 py-0.5 rounded uppercase">
                                {svc.category}
                              </span>
                            </div>
                            <p className="text-xs text-gray-400 mt-1 line-clamp-2">{svc.description}</p>
                            <div className="flex gap-4 mt-3 text-xs font-semibold text-gray-600">
                              <span><strong>Cost:</strong> {svc.price}</span>
                              <span><strong>Duration:</strong> {svc.duration}</span>
                            </div>
                          </div>
                        </div>

                        <div className="px-6 py-4 bg-grey-brand/40 border-t border-gray-100 flex justify-between items-center">
                          <span className="text-[10px] text-gray-400 uppercase tracking-wider">Order priority: {svc.order}</span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditingService(svc);
                                setServiceForm({
                                  name: svc.name,
                                  description: svc.description,
                                  longDescription: svc.longDescription || "",
                                  price: svc.price,
                                  duration: svc.duration,
                                  image: svc.image,
                                  category: svc.category,
                                  order: svc.order || 0
                                });
                                setIsEditingService(true);
                              }}
                              className="p-1.5 hover:bg-white rounded-lg text-gray-500 hover:text-teal-brand border border-gray-150 transition-all cursor-pointer"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget({ id: svc.id, type: "service" })}
                              className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 border border-gray-150 transition-all cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --- TAB D: CLINICAL GALLERY EDITOR --- */}
              {activeTab === "gallery" && (
                <div className="flex flex-col gap-6 text-left">
                  <div className="flex justify-between items-center">
                    <h4 className="font-display font-bold text-lg text-charcoal-brand">
                      Clinic Portfolio Gallery
                    </h4>
                    <button
                      onClick={() => setIsAddingGallery(true)}
                      className="bg-teal-brand text-white text-xs font-bold uppercase tracking-wider py-2.5 px-4 rounded-lg flex items-center gap-1.5 hover:bg-teal-brand-hover transition-colors cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      Publish Image Item
                    </button>
                  </div>

                  <AnimatePresence>
                    {isAddingGallery && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-white p-6 rounded-2xl border border-teal-brand/30 flex flex-col gap-4"
                      >
                        <div className="flex justify-between items-center">
                          <h4 className="font-display font-bold text-base text-charcoal-brand">Publish New Gallery Image</h4>
                          <button 
                            onClick={() => setIsAddingGallery(false)}
                            className="p-1 hover:bg-gray-100 rounded-full cursor-pointer text-gray-400"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <form onSubmit={handleAddGallery} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input 
                            type="text" required
                            placeholder="Image Title"
                            value={galleryForm.title}
                            onChange={e => setGalleryForm(prev => ({ ...prev, title: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                          <input 
                            type="text" required
                            placeholder="Category (e.g. Clinic, Results)"
                            value={galleryForm.category}
                            onChange={e => setGalleryForm(prev => ({ ...prev, category: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                          <input 
                            type="text" required
                            placeholder="Direct image URL (Unsplash direct link)"
                            value={galleryForm.image}
                            onChange={e => setGalleryForm(prev => ({ ...prev, image: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none md:col-span-2"
                          />
                          <input 
                            type="text" required
                            placeholder="Detailed caption description"
                            value={galleryForm.description}
                            onChange={e => setGalleryForm(prev => ({ ...prev, description: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none md:col-span-2"
                          />
                          <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                            <button
                              type="button"
                              onClick={() => setIsAddingGallery(false)}
                              className="px-4 py-2 border border-gray-200 text-xs font-semibold rounded-lg hover:bg-gray-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-5 py-2 bg-teal-brand text-white text-xs font-bold rounded-lg hover:bg-teal-brand-hover transition-colors cursor-pointer"
                            >
                              Publish Item
                            </button>
                          </div>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Gallery Items Grid list */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {gallery.map(item => (
                      <div key={item.id} className="bg-white rounded-2xl border border-border-brand/40 overflow-hidden shadow-sm relative group flex flex-col justify-between">
                        <div className="aspect-[4/5] bg-gray-150 relative">
                          <img 
                            src={item.image} 
                            alt={item.title} 
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-teal-brand font-bold text-[10px] px-2.5 py-0.5 rounded-full border border-gray-100 uppercase">
                            {item.category}
                          </span>
                        </div>
                        <div className="p-4 flex flex-col justify-between flex-grow">
                          <div>
                            <h5 className="font-display font-bold text-sm text-charcoal-brand leading-none">{item.title}</h5>
                            <p className="text-gray-400 text-[11px] mt-1 line-clamp-2 leading-relaxed">{item.description}</p>
                          </div>
                          <button
                            onClick={() => setDeleteTarget({ id: item.id, type: "gallery" })}
                            className="mt-3 w-full py-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1.5 border border-red-100 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove Image
                          </button>
                        </div>
                      </div>
                    ))}
                    {gallery.length === 0 && (
                      <p className="text-gray-400 text-sm py-12 col-span-4 text-center">No images published to clinic gallery.</p>
                    )}
                  </div>
                </div>
              )}

              {/* --- TAB E: REVIEWS CATALOG LEDGER --- */}
              {activeTab === "testimonials" && (
                <div className="flex flex-col gap-6 text-left">
                  <div className="flex justify-between items-center">
                    <h4 className="font-display font-bold text-lg text-charcoal-brand">
                      Client Review Management
                    </h4>
                    <button
                      onClick={() => setIsAddingTestimonial(true)}
                      className="bg-teal-brand text-white text-xs font-bold uppercase tracking-wider py-2.5 px-4 rounded-lg flex items-center gap-1.5 hover:bg-teal-brand-hover transition-colors cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      Add Client Review
                    </button>
                  </div>

                  <AnimatePresence>
                    {isAddingTestimonial && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-white p-6 rounded-2xl border border-teal-brand/30 flex flex-col gap-4"
                      >
                        <div className="flex justify-between items-center">
                          <h4 className="font-display font-bold text-base text-charcoal-brand">Publish New Testimonial Review</h4>
                          <button 
                            onClick={() => setIsAddingTestimonial(false)}
                            className="p-1 hover:bg-gray-100 rounded-full cursor-pointer text-gray-400"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <form onSubmit={handleAddTestimonial} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <input 
                            type="text" required
                            placeholder="Patient Full Name"
                            value={testimonialForm.name}
                            onChange={e => setTestimonialForm(prev => ({ ...prev, name: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                          <input 
                            type="text" required
                            placeholder="Subtitle (e.g. Client from Lahore)"
                            value={testimonialForm.role}
                            onChange={e => setTestimonialForm(prev => ({ ...prev, role: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                          <select
                            value={testimonialForm.rating}
                            onChange={e => setTestimonialForm(prev => ({ ...prev, rating: parseInt(e.target.value, 10) || 5 }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          >
                            <option value="5">5 Star Star Rating</option>
                            <option value="4">4 Star Star Rating</option>
                          </select>
                          <textarea 
                            required rows={3}
                            placeholder="Detailed review text content"
                            value={testimonialForm.text}
                            onChange={e => setTestimonialForm(prev => ({ ...prev, text: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none resize-none md:col-span-3"
                          />
                          <div className="md:col-span-3 flex justify-end gap-3 mt-2">
                            <button
                              type="button"
                              onClick={() => setIsAddingTestimonial(false)}
                              className="px-4 py-2 border border-gray-200 text-xs font-semibold rounded-lg hover:bg-gray-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-5 py-2 bg-teal-brand text-white text-xs font-bold rounded-lg hover:bg-teal-brand-hover transition-colors cursor-pointer"
                            >
                              Save Review
                            </button>
                          </div>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Testimonial List database */}
                  <div className="bg-white rounded-2xl border border-border-brand/40 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-grey-brand border-b border-gray-150 text-xs text-gray-400 font-semibold uppercase">
                          <th className="p-4 pl-6">Client Identity</th>
                          <th className="p-4">Rating</th>
                          <th className="p-4">Detailed Testimonial Review Text</th>
                          <th className="p-4">Visible</th>
                          <th className="p-4 pr-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-sm">
                        {testimonials.map(test => (
                          <tr key={test.id} className="hover:bg-gray-50/50">
                            <td className="p-4 pl-6">
                              <strong className="block text-charcoal-brand font-semibold">{test.name}</strong>
                              <span className="text-xs text-gray-400">{test.role}</span>
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-0.5 text-amber-400">
                                {Array.from({ length: test.rating }).map((_, i) => (
                                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400 shrink-0" />
                                ))}
                              </div>
                            </td>
                            <td className="p-4 text-xs italic text-gray-500 max-w-sm">
                              "{test.text}"
                            </td>
                            <td className="p-4">
                              <button
                                onClick={() => handleToggleTestimonialVisibility(test.id, !test.visible)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer border ${
                                  test.visible 
                                    ? "bg-teal-brand/10 text-teal-brand border-teal-brand/20" 
                                    : "bg-gray-100 text-gray-400 border-gray-200"
                                }`}
                              >
                                {test.visible ? "Showing" : "Hidden"}
                              </button>
                            </td>
                            <td className="p-4 pr-6 text-right">
                              <button
                                onClick={() => setDeleteTarget({ id: test.id, type: "testimonial" })}
                                className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 border border-gray-150 transition-all cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* --- TAB F: DERMAL INQUIRY INBOX --- */}
              {activeTab === "messages" && (
                <div className="flex flex-col gap-6 text-left">
                  <h4 className="font-display font-bold text-lg text-charcoal-brand">
                    Inbound Customer Inquiries Inbox
                  </h4>

                  <div className="flex flex-col gap-4">
                    {messages.map(msg => (
                      <div 
                        key={msg.id} 
                        className={`p-6 rounded-2xl border transition-all ${
                          !msg.read 
                            ? "bg-white border-teal-brand/35 shadow-sm" 
                            : "bg-white/75 border-gray-200"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                          <div className="flex-grow text-left">
                            <div className="flex items-center gap-3">
                              <strong className="font-sans font-bold text-charcoal-brand text-base">
                                {msg.name}
                              </strong>
                              {!msg.read && (
                                <span className="text-[9px] bg-teal-brand text-white font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                                  Unread
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-gray-400 block mt-1">
                              <strong>Email:</strong> {msg.email} • <strong>Phone:</strong> {msg.phone} • <strong>Subject:</strong> {msg.subject || "General Consultation"}
                            </span>
                            <p className="text-gray-600 text-sm leading-relaxed mt-4 bg-grey-brand/50 p-4 rounded-xl border border-gray-150 font-light">
                              {msg.message}
                            </p>
                          </div>

                          <div className="flex sm:flex-col items-stretch gap-2 shrink-0 w-full sm:w-auto">
                            <button
                              onClick={() => handleMarkMessageRead(msg.id, !msg.read)}
                              className={`py-2 px-4 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 border ${
                                !msg.read 
                                  ? "bg-teal-brand text-white hover:bg-teal-brand-hover" 
                                  : "bg-grey-brand text-gray-500 border-gray-200"
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" />
                              {msg.read ? "Mark Unread" : "Mark Read"}
                            </button>
                            <button
                              onClick={() => setDeleteTarget({ id: msg.id, type: "message" })}
                              className="py-2 px-4 bg-red-50 text-red-500 border border-red-100 hover:bg-red-500 hover:text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete Message
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {messages.length === 0 && (
                      <p className="text-center text-gray-400 py-12">No contact messages logged in your inbox.</p>
                    )}
                  </div>
                </div>
              )}

              {/* --- TAB G: CLINICAL WEBSITE CONTENT EDITOR --- */}
              {activeTab === "config" && (
                <div className="flex flex-col gap-6 text-left">
                  <h4 className="font-display font-bold text-lg text-charcoal-brand">
                    Configure Website Copies & Contact Information
                  </h4>

                  <form onSubmit={handleSaveConfig} className="bg-white p-8 rounded-[2rem] border border-border-brand/40 flex flex-col gap-6">
                    {/* Hero Section Card */}
                    <div className="flex flex-col gap-4 border-b border-gray-100 pb-6">
                      <h5 className="font-display font-bold text-base text-teal-brand border-l-2 border-teal-brand pl-3">Hero Landing Section</h5>
                      <div className="grid grid-cols-1 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Landing Core Heading Title *</label>
                          <input 
                            type="text" required
                            value={configForm.heroTitle}
                            onChange={e => setConfigForm(prev => ({ ...prev, heroTitle: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Landing Subtitle Paragraph *</label>
                          <textarea 
                            required rows={2}
                            value={configForm.heroSubtitle}
                            onChange={e => setConfigForm(prev => ({ ...prev, heroSubtitle: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* About Section */}
                    <div className="flex flex-col gap-4 border-b border-gray-100 pb-6">
                      <h5 className="font-display font-bold text-base text-teal-brand border-l-2 border-teal-brand pl-3">About Javeria's Aesthetics</h5>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Clinical Bio Description Paragraph *</label>
                        <textarea 
                          required rows={4}
                          value={configForm.aboutText}
                          onChange={e => setConfigForm(prev => ({ ...prev, aboutText: e.target.value }))}
                          className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none resize-none"
                        />
                      </div>
                    </div>

                    {/* Contact Coordinate section */}
                    <div className="flex flex-col gap-4 border-b border-gray-100 pb-6">
                      <h5 className="font-display font-bold text-base text-teal-brand border-l-2 border-teal-brand pl-3">Clinic Helplines & Hours</h5>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Clinical Phone Number *</label>
                          <input 
                            type="text" required
                            value={configForm.phone}
                            onChange={e => setConfigForm(prev => ({ ...prev, phone: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">WhatsApp Helpline Number *</label>
                          <input 
                            type="text" required
                            value={configForm.whatsapp}
                            onChange={e => setConfigForm(prev => ({ ...prev, whatsapp: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Clinic Email Address *</label>
                          <input 
                            type="email" required
                            value={configForm.email}
                            onChange={e => setConfigForm(prev => ({ ...prev, email: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5 md:col-span-3">
                          <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Clinical Opening Hours *</label>
                          <input 
                            type="text" required
                            value={configForm.openingHours}
                            onChange={e => setConfigForm(prev => ({ ...prev, openingHours: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Venue Addresses */}
                    <div className="flex flex-col gap-4">
                      <h5 className="font-display font-bold text-base text-teal-brand border-l-2 border-teal-brand pl-3">Clinical Venue Locations</h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Lahore Center Address *</label>
                          <input 
                            type="text" required
                            value={configForm.lahoreAddress}
                            onChange={e => setConfigForm(prev => ({ ...prev, lahoreAddress: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] uppercase text-gray-400 font-semibold pl-1">Burewala Center Address *</label>
                          <input 
                            type="text" required
                            value={configForm.burewalaAddress}
                            onChange={e => setConfigForm(prev => ({ ...prev, burewalaAddress: e.target.value }))}
                            className="bg-grey-brand border border-gray-150 rounded-lg px-3.5 py-2 text-sm focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full mt-4 py-4 bg-teal-brand hover:bg-teal-brand-hover text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-teal-brand/10"
                    >
                      Save Configuration Settings
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* 3. CONFIRMATION DELETION SHEET MODAL */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white p-8 rounded-[2rem] border border-gray-150 shadow-2xl max-w-sm w-full text-center flex flex-col items-center gap-5"
            >
              <div className="p-4 bg-red-50 text-red-500 rounded-full w-fit">
                <Trash2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-charcoal-brand">Are you absolutely sure?</h3>
                <p className="text-gray-400 text-xs mt-2 leading-relaxed">
                  This administrative operation will irreversibly purge this {deleteTarget.type} document from Firestore. This action cannot be undone.
                </p>
              </div>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="flex-1 py-3 border border-gray-200 text-xs font-semibold rounded-xl hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={performDeletion}
                  className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
                >
                  Confirm Purge
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* --- TOAST ALERTS (In-house micro alert modules) --- */}
      <AnimatePresence>
        {successToast && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 z-50 bg-charcoal-brand text-white border border-teal-brand/35 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3"
          >
            <div className="p-1 bg-teal-brand rounded-full">
              <Check className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-xs font-semibold">{successToast}</span>
          </motion.div>
        )}
        {errorToast && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 z-50 bg-red-50 text-red-500 border border-red-200 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3"
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span className="text-xs font-semibold">{errorToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
