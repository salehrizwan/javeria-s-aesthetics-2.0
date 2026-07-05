import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { db } from "./src/lib/firebase";
import { 
  collection, 
  getDocs, 
  getDoc, 
  setDoc, 
  doc, 
  deleteDoc, 
  updateDoc, 
  query, 
  orderBy,
  addDoc
} from "firebase/firestore";

dotenv.config();

const app = express();
const PORT = 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

// Middleware
app.use(express.json());

// Token-based Admin Authentication Helpers
const TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function generateToken(): string {
  const expiresAt = Date.now() + TOKEN_EXPIRY_MS;
  const rawToken = `${ADMIN_PASSWORD}:${expiresAt}`;
  return Buffer.from(rawToken).toString("base64");
}

function verifyToken(token: string | undefined): boolean {
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const [password, expiresAtStr] = decoded.split(":");
    const expiresAt = parseInt(expiresAtStr, 10);
    
    if (password !== ADMIN_PASSWORD) return false;
    if (Date.now() > expiresAt) return false;
    return true;
  } catch (e) {
    return false;
  }
}

// Authentication Middleware
const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];
  
  if (verifyToken(token)) {
    next();
  } else {
    res.status(401).json({ error: "Unauthorized access" });
  }
};

// Seed Data helper
async function seedDefaultData() {
  try {
    // 1. Seed Config
    const configRef = doc(db, "website_config", "settings");
    const configSnap = await getDoc(configRef);
    if (!configSnap.exists()) {
      await setDoc(configRef, {
        id: "settings",
        heroTitle: "Elegance Redefined, Beauty Perfected",
        heroSubtitle: "Experience Pakistan's elite medical-grade skincare and non-surgical aesthetic transformations with a certified, patient-focused expert.",
        aboutText: "Welcome to Javeria's Aesthetics, Lahore and Burewala's premier medical-grade aesthetic clinic. Under the expert guidance of Javeria, a Certified Aesthetician and Professional Cosmetologist, we combine state-of-the-art global clinical equipment with highly personalized skincare programs. We prioritize safety, meticulous hygiene, and natural, breathtaking results for every client.",
        aboutYears: "8+ Years of Clinical Excellence",
        phone: "+92 300 1234567",
        whatsapp: "+92 300 1234567",
        email: "info@javeriasaesthetics.com",
        lahoreAddress: "Phase 5, DHA, Lahore, Pakistan",
        burewalaAddress: "Main Boulevard, Multan Road, Burewala, Pakistan",
        openingHours: "Mon - Sat: 11:00 AM - 08:00 PM, Sunday: Closed"
      });
      console.log("Seeded website config.");
    }

    // 2. Seed Services
    const servicesCol = collection(db, "services");
    const servicesSnap = await getDocs(servicesCol);
    if (servicesSnap.empty || servicesSnap.size < 3) {
      const defaultServices = [
        {
          id: "hydra-facial",
          name: "Hydra Facial",
          description: "Deep cleansing, exfoliation, and intense hydration with rich multi-action skin serums.",
          longDescription: "Our signature medical-grade Hydra Facial is an advanced multi-step treatment that deep-cleanses, evenly exfoliates, extracts skin impurities, and infuses your skin with rich antioxidants, hyaluronic acid, and peptides. Restores elasticity, tightens pores, and delivers an immediate luminous skin glow.",
          price: "PKR 12,000",
          duration: "60 Mins",
          image: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=800",
          category: "Facials",
          order: 1
        },
        {
          id: "skin-rejuvenation",
          name: "Skin Rejuvenation",
          description: "Laser and collagen therapy to restore firm, radiant, and youthful skin tone.",
          longDescription: "An elite clinic rejuvenation treatment combining light therapies and clinical collagen stimulants to target fine lines, surface dullness, and uneven skin tones. This procedure triggers the skin's natural deep-healing cascade to firm, lift, and renew from within.",
          price: "PKR 18,000",
          duration: "45 Mins",
          image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800",
          category: "Rejuvenation",
          order: 2
        },
        {
          id: "chemical-peel",
          name: "Chemical Peel",
          description: "Medical-grade exfoliation for treating hyperpigmentation, active acne, and blemishes.",
          longDescription: "A curated formulation of clinical acids customized precisely to your unique skin type. This peel gently removes dead outer layers of skin, promoting rapid cellular turnover to diminish sun spots, stubborn acne scars, hyperpigmentation, and fine lines.",
          price: "PKR 10,000",
          duration: "30 Mins",
          image: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800",
          category: "Peels",
          order: 3
        },
        {
          id: "microneedling",
          name: "Microneedling",
          description: "Collagen Induction Therapy to smooth acne scars and refine skin texture.",
          longDescription: "Advanced mechanical microneedling (Dermapen) that creates controlled micro-channels in the skin. This triggers a powerful natural healing response, multiplying collagen and elastin production to smooth out deep acne scars, stretch marks, and enlarged pores.",
          price: "PKR 15,000",
          duration: "75 Mins",
          image: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&q=80&w=800",
          category: "Collagen",
          order: 4
        },
        {
          id: "prp-therapy",
          name: "PRP Therapy",
          description: "Platelet-Rich Plasma therapy for cellular tissue repair and hair restoration.",
          longDescription: "Our clinical PRP therapy uses your body's own platelet-rich plasma to stimulate deep cellular renewal. Highly effective for both facial rejuvenation (delivering a gorgeous, bouncy skin glow) and activating inactive hair follicles on the scalp to promote natural density.",
          price: "PKR 25,000",
          duration: "90 Mins",
          image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800",
          category: "Therapies",
          order: 5
        },
        {
          id: "acne-treatment",
          name: "Acne Treatment",
          description: "Advanced clinical solution designed to clear active breakouts and regulate sebum.",
          longDescription: "A medical-grade combination therapy targeting acne-causing bacteria. Includes deep-pore extraction, specialized blue light therapy, and sebum-regulating serums to treat active cystic acne, reduce redness, and prevent future scarring.",
          price: "PKR 8,500",
          duration: "60 Mins",
          image: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&q=80&w=800",
          category: "Acne Care",
          order: 6
        }
      ];

      for (const svc of defaultServices) {
        await setDoc(doc(db, "services", svc.id), svc);
      }
      console.log("Seeded services.");
    }

    // 3. Seed Gallery
    const galleryCol = collection(db, "gallery");
    const gallerySnap = await getDocs(galleryCol);
    if (gallerySnap.empty) {
      const defaultGallery = [
        {
          id: "g1",
          title: "Premium Treatment Room",
          description: "Our state-of-the-art sterile clinic treatment room located in Lahore.",
          image: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=800",
          category: "Clinic",
          createdAt: new Date().toISOString()
        },
        {
          id: "g2",
          title: "Hydra Facial Glow",
          description: "Instant skin hydration and glass glow following our multi-step facial.",
          image: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&q=80&w=800",
          category: "Results",
          createdAt: new Date().toISOString()
        },
        {
          id: "g3",
          title: "Clinical Microneedling",
          description: "Dermapen treatment focused on reducing stubborn acne scarring and hyperpigmentation.",
          image: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&q=80&w=800",
          category: "Treatments",
          createdAt: new Date().toISOString()
        },
        {
          id: "g4",
          title: "Medical Grade Skin Peel",
          description: "Targeted peeling formulation to lift deep melanin and sun spots.",
          image: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=800",
          category: "Treatments",
          createdAt: new Date().toISOString()
        }
      ];

      for (const item of defaultGallery) {
        await setDoc(doc(db, "gallery", item.id), item);
      }
      console.log("Seeded gallery items.");
    }

    // 4. Seed Testimonials
    const testimonialsCol = collection(db, "testimonials");
    const testimonialsSnap = await getDocs(testimonialsCol);
    if (testimonialsSnap.empty) {
      const defaultTestimonials = [
        {
          id: "t1",
          name: "Dr. Aisha Khan",
          role: "Client from Lahore",
          rating: 5,
          text: "Javeria's expertise is absolutely unmatched. My skin has never felt so hydrated and smooth. The Hydra Facial is a life-changing treatment!",
          visible: true,
          createdAt: new Date().toISOString()
        },
        {
          id: "t2",
          name: "Sarah Malik",
          role: "Client from Burewala",
          rating: 5,
          text: "The clinical chemical peel cleared my stubborn acne scars in only three sessions. Extremely professional, clean, and patient-focused care.",
          visible: true,
          createdAt: new Date().toISOString()
        },
        {
          id: "t3",
          name: "Zainab Omar",
          role: "Client from Lahore",
          rating: 5,
          text: "Highly recommend the PRP Therapy. The clinic maintains exceptional international hygiene standards, advanced machinery, and personalized consultations.",
          visible: true,
          createdAt: new Date().toISOString()
        }
      ];

      for (const test of defaultTestimonials) {
        await setDoc(doc(db, "testimonials", test.id), test);
      }
      console.log("Seeded testimonials.");
    }

  } catch (err) {
    console.error("Error seeding default data:", err);
  }
}

// Run Seeding on Boot
seedDefaultData();

// ==================== API ROUTES ====================

// --- Authentication ---
app.post("/api/auth/login", (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    const token = generateToken();
    res.json({ success: true, token });
  } else {
    res.status(401).json({ error: "Invalid password" });
  }
});

app.get("/api/auth/status", (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];
  if (verifyToken(token)) {
    res.json({ authenticated: true });
  } else {
    res.json({ authenticated: false });
  }
});

// --- Services Endpoints ---
app.get("/api/services", async (req, res) => {
  try {
    const q = query(collection(db, "services"));
    const snap = await getDocs(q);
    const services = snap.docs.map(doc => doc.data());
    // Sort by order ascending
    services.sort((a, b) => (a.order || 0) - (b.order || 0));
    res.json(services);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/services", requireAdmin, async (req, res) => {
  try {
    const service = req.body;
    if (!service.id) {
      service.id = service.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    }
    await setDoc(doc(db, "services", service.id), service);
    res.status(201).json(service);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/services/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const service = req.body;
    await updateDoc(doc(db, "services", id), service);
    res.json({ success: true, service });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/services/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteDoc(doc(db, "services", id));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Gallery Endpoints ---
app.get("/api/gallery", async (req, res) => {
  try {
    const snap = await getDocs(collection(db, "gallery"));
    const items = snap.docs.map(doc => doc.data());
    res.json(items);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/gallery", requireAdmin, async (req, res) => {
  try {
    const item = req.body;
    if (!item.id) {
      item.id = "g-" + Math.random().toString(36).substr(2, 9);
    }
    item.createdAt = new Date().toISOString();
    await setDoc(doc(db, "gallery", item.id), item);
    res.status(201).json(item);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/gallery/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteDoc(doc(db, "gallery", id));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Testimonials Endpoints ---
app.get("/api/testimonials", async (req, res) => {
  try {
    const snap = await getDocs(collection(db, "testimonials"));
    const items = snap.docs.map(doc => doc.data());
    res.json(items);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/testimonials", requireAdmin, async (req, res) => {
  try {
    const testimonial = req.body;
    if (!testimonial.id) {
      testimonial.id = "t-" + Math.random().toString(36).substr(2, 9);
    }
    testimonial.createdAt = new Date().toISOString();
    await setDoc(doc(db, "testimonials", testimonial.id), testimonial);
    res.status(201).json(testimonial);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/testimonials/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    await updateDoc(doc(db, "testimonials", id), updateData);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/testimonials/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteDoc(doc(db, "testimonials", id));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Appointments Endpoints ---
app.get("/api/appointments", requireAdmin, async (req, res) => {
  try {
    const snap = await getDocs(collection(db, "appointments"));
    const appointments = snap.docs.map(doc => doc.data());
    // Sort newest first
    appointments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(appointments);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/appointments", async (req, res) => {
  try {
    const appointment = req.body;
    if (!appointment.id) {
      appointment.id = "apt-" + Math.random().toString(36).substr(2, 9);
    }
    appointment.createdAt = new Date().toISOString();
    appointment.status = appointment.status || "Pending";
    await setDoc(doc(db, "appointments", appointment.id), appointment);
    res.status(201).json(appointment);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/appointments/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    await updateDoc(doc(db, "appointments", id), updateData);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/appointments/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteDoc(doc(db, "appointments", id));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Contact Messages Endpoints ---
app.get("/api/contact-messages", requireAdmin, async (req, res) => {
  try {
    const snap = await getDocs(collection(db, "contact_messages"));
    const messages = snap.docs.map(doc => doc.data());
    // Sort newest first
    messages.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(messages);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/contact-messages", async (req, res) => {
  try {
    const message = req.body;
    if (!message.id) {
      message.id = "msg-" + Math.random().toString(36).substr(2, 9);
    }
    message.createdAt = new Date().toISOString();
    message.read = false;
    await setDoc(doc(db, "contact_messages", message.id), message);
    res.status(201).json(message);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/contact-messages/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    await updateDoc(doc(db, "contact_messages", id), updateData);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/contact-messages/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteDoc(doc(db, "contact_messages", id));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Website Config Endpoints ---
app.get("/api/website-config", async (req, res) => {
  try {
    const configSnap = await getDoc(doc(db, "website_config", "settings"));
    if (configSnap.exists()) {
      res.json(configSnap.data());
    } else {
      res.status(404).json({ error: "Website configuration not found" });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/website-config", requireAdmin, async (req, res) => {
  try {
    const updateData = req.body;
    await updateDoc(doc(db, "website_config", "settings"), updateData);
    res.json({ success: true, config: updateData });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== VITE & STATIC FILES SETUP ====================

async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start();
