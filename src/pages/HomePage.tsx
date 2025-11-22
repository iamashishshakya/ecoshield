// Path: Client/src/pages/HomePage.tsx
import { ArrowRight, AlertCircle, Globe2, BookOpen, ExternalLink, Earth, Shield, Thermometer, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import apiClient from "@/lib/apiClient";

// Assets (Assuming these paths are correct in your environment)
import earthHero from "@/assest/VIDEO-2025-10-11-09-55-45.mp4";
import appMockup from "@/assest/PHOTO-2025-10-11-09-55-32.jpg";

// --- Data Definitions (Kept from old code) ---

const partners = [
  {
    name: "NASA",
    description: "Space research and ozone monitoring data",
    logo: "https://images.unsplash.com/photo-1581822261290-991b38693d1b?auto=format&fit=crop&w=200&q=80",
    web: "https://www.nasa.gov/"
  },
  {
    name: "WHO",
    description: "Global health guidance and UV safety standards",
    logo: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=200&q=80",
    web: "https://www.who.int/"
  },
  {
    name: "AAD",
    description: "Skin health research and protection protocols",
    logo: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=200&q=80",
    web: "https://www.icmr.gov.in/icmrobject/uploads/STWs/1725967364_dermatology_all.pdf"
  },
];

interface EcoShieldData {
  temperature: number;
  description: string;
  uvIndex: number;
  aqi: number;
  ecoShieldGrade: string;
  locationName: string;
}

// --- Framer Motion Variants for Reusable Animations ---

const containerVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.8, 
      ease: "easeOut",
      staggerChildren: 0.1 // Stagger effect on children elements
    } 
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};


export default function HomePage() {
  const [ecoData, setEcoData] = useState<EcoShieldData | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // --- Geolocation and Data Fetching Logic (Kept) ---
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await apiClient.get<EcoShieldData>('/environment/public', {
            params: { lat: latitude, lon: longitude },
          });
          setEcoData(response.data);
        } catch (error) {
          console.error("Failed to fetch public environment data", error);
          setLocationError("Could not fetch data.");
        }
      },
      (error) => {
        console.error("Geolocation failed:", error);
        setLocationError("Location access denied.");
      }
    );
  }, []);

  // --- UV Level Helper (Refined) ---
  const getUVLevel = (index: number | null) => {
    if (index === null) return { level: "Loading...", color: "bg-gray-400", risk: "Unknown" };
    if (index <= 2) return { level: "Low", color: "bg-secondary/80", risk: "Minimal Risk" }; // Secondary Green for Low/Safe
    if (index <= 5) return { level: "Moderate", color: "bg-yellow-500", risk: "Caution Advised" };
    if (index <= 7) return { level: "High", color: "bg-orange-500", risk: "Protection Required" };
    if (index <= 10) return { level: "Very High", color: "bg-red-600", risk: "High Risk" };
    return { level: "Extreme", color: "bg-purple-700", risk: "Extreme Danger" };
  };

  const uvInfo = ecoData ? getUVLevel(ecoData.uvIndex) : getUVLevel(null);

  const scrollToLearnMore = () => {
    const element = document.getElementById("how-it-works");
    element?.scrollIntoView({ behavior: "smooth" });
  };
  
  const currentUVIndex = ecoData?.uvIndex ?? '—';
  const currentRiskText = uvInfo.risk;
  const currentRiskColor = uvInfo.color;


  return (
    <div className="py-0">
      
      {/* 1. HERO SECTION: Unique & Smooth Animation */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        
        {/* Animated Video Background */}
        <div className="absolute inset-0 overflow-hidden">
          <video
            className="w-full h-full object-cover"
            src={earthHero} 
            autoPlay
            loop
            muted
            playsInline
          />
          {/* ✅ FIX: Use a theme-independent transparent black gradient overlay so video doesn't turn white in light mode */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" /> 
        </div>

        {/* Content with Framer Motion */}
        <motion.div 
          className="container relative z-10 px-6 py-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
            
            {/* Left Content */}
            <div className="space-y-8">
              <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm">
                <span className="text-sm font-medium text-primary-glow">Your Personal Eco Guardian</span>
              </motion.div>

              <motion.h1 variants={itemVariants} className="text-5xl md:text-6xl lg:text-7xl font-black leading-tight">
                Protect Yourself,{" "}
                {/* Text-gradient for a modern high-tech look */}
                <span className="text-gradient">Protect Earth</span> 
              </motion.h1>

              <motion.p variants={itemVariants} className="text-xl text-muted-foreground max-w-xl">
                Real-time UV monitoring, personalized protection advice, and environmental awareness—all in one smart platform.
              </motion.p>

              {/* Enhanced Button Hover Effect */}
              <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
                <Button size="lg" className="group h-12 hover:bg-white hover:text-primary transition-colors duration-300">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button variant="outline" size="lg" className="h-12 border-primary text-primary hover:bg-primary/10 transition-colors" onClick={scrollToLearnMore}>
                  Learn More
                </Button>
              </motion.div>
            </div>

            {/* Right - Live UV Card (Functional & Interactive) */}
            <motion.div variants={itemVariants} className="flex justify-center lg:justify-end">
              {/* Added a strong hover effect to highlight this key card */}
              <Card className="p-8 w-full max-w-sm space-y-6 bg-card/70 backdrop-blur-xl border-border/50 shadow-2xl transition-all duration-500 hover:scale-[1.02] hover:shadow-primary/50">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    Live UV Index
                  </h3>
                  {locationError && <AlertCircle className="h-5 w-5 text-destructive animate-pulse" />}
                  {!ecoData && !locationError && <Globe2 className="h-5 w-5 text-primary animate-spin" />}
                  {ecoData && <p className="text-sm text-primary font-bold">{ecoData.locationName}</p>}
                </div>

                <div className="space-y-2">
                  <div className="text-7xl font-black text-primary">{currentUVIndex}</div>
                  <div className={`inline-block px-4 py-1 rounded-full ${currentRiskColor}/20 border border-currentRiskColor/50`}>
                    <span className="text-sm font-bold" style={{ color: currentRiskColor.split('-')[1] }}>{currentRiskText}</span>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed">
                  {currentRiskText === "Minimal Risk" 
                    ? "Enjoy the day! Minimal sun protection is needed." 
                    : "Immediate protection required. Seek shade during midday hours and apply high SPF."}
                </p>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </section>


      {/* 2. PROBLEM/SOLUTION SECTION: Detailed Content Sequence */}
      <motion.section 
        id="how-it-works"
        className="py-24 px-6"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        <div className="container max-w-6xl mx-auto">
          <motion.h2 variants={itemVariants} className="text-4xl md:text-5xl font-black text-center mb-16">
            What if the greatest threat to your health was{" "}
            <span className="text-gradient">invisible?</span>
          </motion.h2>

          <div className="grid md:grid-cols-2 gap-12 items-start">
            
            {/* Left Column - Text Details */}
            <motion.div variants={itemVariants} className="space-y-10">
              <div className="space-y-4 border-l-4 border-primary pl-4">
                <h3 className="text-2xl font-bold">The Shield is Thinning (Ozone Depletion)</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Our planet's ozone layer, which protects us from harmful ultraviolet (UV) radiation, 
                  continues to face unprecedented challenges. Climate change and industrial emissions 
                  accelerate ozone depletion, fundamentally altering how UV radiation impacts life on Earth. 
                  Knowing your local risk is the first step to protection.
                  <a href="https://www.epa.gov/ozone-layer-protection" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary-glow inline-flex items-center gap-1 transition-colors ml-2">
                    Learn more from EPA <ExternalLink className="h-3 w-3" />
                  </a>
                </p>
              </div>

              <div className="space-y-4 border-l-4 border-secondary pl-4">
                <h3 className="text-2xl font-bold">The Damage is Real (Health Impact)</h3>
                <p className="text-muted-foreground leading-relaxed">
                  90% of skin aging is caused by sun exposure, and UV radiation is the leading cause of
                  most skin cancers. The threat is invisible, cumulative, and affects everyone—regardless
                  of skin tone or location. EcoShield gives you the data to fight back daily.
                  <a href="https://www.skincancer.org/risk-factors/uv-radiation/" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary-glow inline-flex items-center gap-1 transition-colors ml-2">
                    Skin Cancer Foundation <ExternalLink className="h-3 w-3" />
                  </a>
                </p>
              </div>
            </motion.div>

            {/* Right Column - Video */}
            <motion.div variants={itemVariants} className="relative shadow-2xl rounded-2xl overflow-hidden">
              <div className="aspect-video rounded-2xl overflow-hidden border border-border">
                <video
                  controls
                  poster="https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=800&q=80"
                  className="w-full h-full object-cover"
                >
                  <source src="https://www.youtube.com/watch?v=dQw4w9WgXcQ" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>


      {/* 3. CORE FEATURES SECTION: Detailed Content & Sequential Animation */}
      <motion.section 
        className="py-24 px-6 bg-card/20"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        <div className="container max-w-6xl mx-auto space-y-32">
          <motion.h2 variants={itemVariants} className="text-4xl md:text-5xl font-black text-center mb-24">
            The EcoShield System: <span className="text-gradient">Three Pillars of Protection</span>
          </motion.h2>

          {/* Feature 1 - MyShield: Personalized Health Guardian */}
          <motion.div variants={itemVariants} className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <div className="inline-block px-4 py-1 rounded-full bg-primary/10 border border-primary/30">
                <a href="/login" className="text-sm font-semibold text-primary">{"MyShield ->"}</a>
              </div>
              <h2 className="text-4xl md:text-5xl font-black">
                Your Personal Weather & <span className="text-gradient">UV Analyst</span>
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Track real-time UV levels, receive personalized sun protection advice based on your
                skin type, and get smart notifications before UV exposure peaks. Your health guardian,
                always in your pocket, ensuring you never risk unnecessary sun damage.
              </p>
              <ul className="space-y-3">
                {["Real-time UV index tracking", "Personalized protection recommendations", "Smart notification system", "Skin type-based analysis"].map((feature, i) => (
                  <motion.li key={i} variants={itemVariants} className="flex items-center gap-3 group">
                    <Shield className="h-5 w-5 text-primary group-hover:scale-110 transition-transform" />
                    <span className="text-muted-foreground group-hover:text-foreground transition-colors">{feature}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* Mockup with Hover Animation */}
            <motion.div variants={itemVariants} className="flex justify-center order-1 md:order-2">
              <img
                src={appMockup}
                alt="MyShield App Dashboard"
                className="w-full max-w-sm drop-shadow-2xl transition-transform duration-500 hover:rotate-2 hover:scale-[1.05]"
              />
            </motion.div>
          </motion.div>

          {/* Feature 2 - RegenEarth: Global Community Action (Color Accent Change for contrast) */}
          <motion.div variants={itemVariants} className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div variants={itemVariants} className="flex justify-center">
              <div className="relative w-80 h-80 transition-transform duration-500 hover:scale-[1.05]">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 blur-3xl animate-pulse" />
                <div className="relative w-full h-full flex items-center justify-center">
                  <Earth className="w-48 h-48 text-secondary-glow animate-rotate-slow" strokeWidth={1} /> 
                </div>
              </div>
            </motion.div>

            <div className="space-y-6">
              <div className="inline-block px-4 py-1 rounded-full bg-secondary/10 border border-secondary/30">
                <a href="/regen-earth" className="text-sm font-semibold text-secondary">{"RegenEarth ->"}</a>
              </div>
              <h2 className="text-4xl md:text-5xl font-black">
                Join the Mission to <span className="text-gradient-secondary">Heal Our Planet</span>
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Connect with a global community committed to environmental action. Track your carbon
                footprint, participate in local sustainability initiatives, and see the real-time impact
                of collective efforts to restore Earth's protective ozone layer.
              </p>
              <ul className="space-y-3">
                {["Global community of eco-warriors", "Track collective environmental impact", "Join local sustainability initiatives", "Real-time planetary health metrics"].map((feature, i) => (
                  <motion.li key={i} variants={itemVariants} className="flex items-center gap-3 group">
                    <Users className="h-5 w-5 text-secondary group-hover:scale-110 transition-transform" />
                    <span className="text-muted-foreground group-hover:text-foreground transition-colors">{feature}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>



          {/* Feature 3 - Chronical: Knowledge & Education */}
          <motion.div variants={itemVariants} className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <div className="inline-block px-4 py-1 rounded-full bg-primary/10 border border-primary/30">
                <a href="/chronicle" className="text-sm font-semibold text-primary">{"Chronical ->"}</a>
              </div>
              <h2 className="text-4xl md:text-5xl font-black">
                Knowledge is Your <span className="text-gradient">Strongest Shield</span>
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Access a curated library of NASA research, expert interviews, and educational content
                about UV radiation, climate change, and personal health. Stay informed with the latest
                scientific discoveries and learn how to adapt to a changing environment.
              </p>
              <ul className="space-y-3">
                {["NASA research & data visualization", "Expert interviews and webinars", "Interactive learning modules", "Latest climate science updates"].map((feature, i) => (
                  <motion.li key={i} variants={itemVariants} className="flex items-center gap-3 group">
                    <BookOpen className="h-5 w-5 text-primary group-hover:scale-110 transition-transform" />
                    <span className="text-muted-foreground group-hover:text-foreground transition-colors">{feature}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

              <motion.div variants={itemVariants} className="flex justify-center order-1 md:order-2">
              <Card className="w-full relative max-w-md aspect-square flex items-center justify-center bg-card/70 backdrop-blur-md transition-all duration-500 hover:shadow-2xl hover:shadow-primary/50">
                <BookOpen className="w-32 h-32 text-primary-glow animate-pulse" strokeWidth={1} />
                <div className="inline-block absolute bottom-8 px-4 py-1 rounded-full bg-primary/10 border border-primary/30">
                <a href="/about" className="text-sm font-semibold text-primary">{"EcoShield ->"}</a>
              </div>
              </Card>
            </motion.div>

          </motion.div>
        </div>
      </motion.section>


      {/* 4. PARTNERS SECTION: Interactive Hover Cards */}
      <motion.section 
        className="py-24 px-6 bg-background/50"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        <div className="container max-w-6xl mx-auto">
          <motion.div variants={itemVariants} className="text-center mb-16 space-y-4">
            <h2 className="text-4xl md:text-5xl font-black">
              Grounded in Science, <span className="text-gradient-secondary">Guided by Experts</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our platform is built on decades of research from the world's leading scientific and health organizations.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {partners.map((partner, index) => (
              // Individual Card Hover Effect: Lift up, change border, de-saturate logo
              <motion.div
                key={index}
                variants={itemVariants}
                className="group p-8 rounded-2xl border border-border bg-card transition-all duration-500 hover:border-secondary hover:shadow-xl hover:shadow-secondary/20 hover:-translate-y-2"
              >
                <a href={partner.web} className="flex flex-col items-center text-center space-y-6">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden border border-border/50 group-hover:border-secondary/50 transition-colors">
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      // Grayscale effect is removed on hover
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" 
                    />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold">{partner.name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {partner.description}
                    </p>
                  </div>
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 5. FINAL CTA SECTION: Bold & Inviting */}
      <motion.section
        className="py-32 px-6 relative overflow-hidden bg-primary/5"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        {/* Subtle background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_hsl(210_80%_60%/0.1),_transparent_60%)]" /> 

        <div className="container max-w-4xl mx-auto text-center relative z-10 space-y-8">
          <motion.h2 variants={itemVariants} className="text-5xl md:text-6xl lg:text-7xl font-black leading-tight">
            Ready to Protect Your{" "}
            <span className="text-gradient">Future?</span>
          </motion.h2>

          <motion.p variants={itemVariants} className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join thousands of people taking control of their health and contributing to a healthier planet today.
          </motion.p>

          <motion.div variants={itemVariants} className="pt-4">
            {/* CTA Button with the requested Inverse Hover Effect */}
            <a href="/login">
              <Button size="lg" className="text-lg px-12 py-6 h-auto group bg-primary text-white hover:bg-white hover:text-primary transition-colors duration-300 border-2 border-transparent hover:border-primary">
              Get Started Now
              <ArrowRight className="ml-2 h-6 w-6 group-hover:translate-x-1 transition-transform" />
            </Button>
            </a>
          </motion.div>

          <motion.p variants={itemVariants} className="text-sm text-muted-foreground pt-4">
            Free to start • No credit card required • Join in 30 seconds
          </motion.p>
        </div>
      </motion.section>
    </div>
  );
}
