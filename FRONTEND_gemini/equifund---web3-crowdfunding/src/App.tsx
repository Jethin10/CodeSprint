import { motion, useScroll, useTransform, useSpring, useMotionValue, useMotionTemplate, AnimatePresence } from 'motion/react';
import { ArrowRight, Shield, Zap, Coins, ChevronRight, Activity, Lock, Layers, Code, CheckCircle2, Search, Filter, Plus, X, Wallet, TrendingUp, Users, Clock, ArrowUpRight, ArrowDownRight, Unlock, PieChart, Star, MessageSquare, BarChart3 } from 'lucide-react';
import { useRef, useEffect, useState, Suspense, createContext, useContext } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PresentationControls, Environment } from '@react-three/drei';
import * as THREE from 'three';
import Lenis from 'lenis';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';

// --- Auth Context ---
interface AuthContextType {
  isAuthenticated: boolean;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  const login = () => setIsAuthenticated(true);
  const logout = () => setIsAuthenticated(false);
  
  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Protected Route ---
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  return <>{children}</>;
};

// --- Login Page ---
function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const from = location.state?.from?.pathname || "/explore";

  const handleLogin = (e?: React.FormEvent, type: string = 'regular') => {
    if (e) e.preventDefault();
    setIsLoading(type);
    // Simulate network request
    setTimeout(() => {
      login();
      navigate(from, { replace: true });
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/[0.02] blur-[120px] rounded-full pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md"
      >
        <div className="glass-panel p-8 md:p-10 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          
          <div className="flex items-center gap-3 mb-8 justify-center">
            <div className="w-8 h-8 bg-white rounded-sm" />
            <span className="font-bold text-2xl tracking-tight">Feedpulse</span>
          </div>
          
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2 tracking-tight">Welcome back</h1>
            <p className="text-gray-400">Sign in to submit ratings & view live feedback</p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <button 
              onClick={() => handleLogin(undefined, 'investor')}
              disabled={isLoading !== null}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading === 'investor' ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : null}
              Demo User
            </button>
            <button 
              onClick={() => handleLogin(undefined, 'founder')}
              disabled={isLoading !== null}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading === 'founder' ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : null}
              Demo Admin
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <button 
              onClick={() => handleLogin(undefined, 'google')}
              disabled={isLoading !== null}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading === 'google' ? (
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              )}
              Google
            </button>
            <button 
              onClick={() => handleLogin(undefined, 'apple')}
              disabled={isLoading !== null}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading === 'apple' ? (
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.71.825-1.326 2.286-1.12 3.667 1.347.104 2.564-.636 3.407-1.655z" />
                </svg>
              )}
              Apple
            </button>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="h-[1px] flex-1 bg-white/10" />
            <span className="text-xs text-gray-500 uppercase tracking-wider">or continue with email</span>
            <div className="h-[1px] flex-1 bg-white/10" />
          </div>
          
          <form onSubmit={(e) => handleLogin(e, 'regular')} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-400 ml-1">Email address</label>
              <input 
                type="email" 
                required
                defaultValue="user@feedpulse.app"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-white focus:outline-none focus:border-white/30 transition-colors"
                placeholder="Enter your email"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label className="text-sm font-medium text-gray-400">Password</label>
                <a href="#" className="text-sm text-white/50 hover:text-white transition-colors">Forgot?</a>
              </div>
              <input 
                type="password" 
                required
                defaultValue="password123"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-white focus:outline-none focus:border-white/30 transition-colors"
                placeholder="••••••••"
              />
            </div>
            
            <button 
              type="submit" 
              disabled={isLoading !== null}
              className="w-full bg-white text-black font-medium rounded-2xl px-5 py-3.5 mt-2 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-all duration-300 disabled:opacity-70 disabled:hover:scale-100 flex items-center justify-center gap-2"
            >
              {isLoading === 'regular' ? (
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full"
                />
              ) : (
                "Sign In"
              )}
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              Don't have an account? <a href="#" className="text-white hover:underline">Request access</a>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// --- Magnetic Button Component ---
const MagneticButton = ({ children, className = "", ...props }: any) => {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const handleMouse = (e: React.MouseEvent<HTMLButtonElement>) => {
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current!.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    x.set(middleX * 0.2);
    y.set(middleY * 0.2);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      animate={{ x: x.get(), y: y.get() }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
};

// --- Central Focal Point: Premium Dark Metal Core ---
const PremiumEscrowCore = () => {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.15;
      groupRef.current.rotation.x = Math.sin(t * 0.1) * 0.2;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.2) * 0.1;
      ring1Ref.current.rotation.y = t * -0.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = Math.PI / 2 + Math.cos(t * 0.15) * 0.15;
      ring2Ref.current.rotation.y = t * 0.05;
    }
  });

  return (
    <group>
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
        <group ref={groupRef}>
          {/* Central Abstract Shape - Smooth Dark Metal Torus Knot */}
          <mesh>
            <torusKnotGeometry args={[1.2, 0.35, 128, 32]} />
            <meshPhysicalMaterial
              color="#050505"
              metalness={1}
              roughness={0.1}
              clearcoat={1}
              clearcoatRoughness={0.1}
              envMapIntensity={2}
            />
          </mesh>
        </group>

        {/* Orbiting Minimalist Rings */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[2.6, 0.005, 16, 100]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.15} />
        </mesh>
        <mesh ref={ring2Ref}>
          <torusGeometry args={[3.0, 0.005, 16, 100]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.08} />
        </mesh>
      </Float>
    </group>
  );
};

const Particles = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const [positions] = useState(() => {
    const pos = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) {
      const r = 4 + Math.random() * 3;
      const theta = 2 * Math.PI * Math.random();
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  });

  useFrame((state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y -= delta * 0.05;
      pointsRef.current.rotation.x -= delta * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.015} color="#ffffff" transparent opacity={0.3} sizeAttenuation={true} />
    </points>
  );
};

const Hero3D = ({ scrollYProgress }: { scrollYProgress: any }) => {
  const smoothProgress = useSpring(scrollYProgress, { damping: 30, stiffness: 50, mass: 1 });
  
  const scale = useTransform(smoothProgress, [0, 0.5], [1, 0.7]);
  const y = useTransform(smoothProgress, [0, 1], [0, -300]);
  const opacity = useTransform(smoothProgress, [0, 0.3], [1, 0]);
  const rotate = useTransform(smoothProgress, [0, 1], [0, 15]);

  return (
    <motion.div 
      style={{ scale, y, opacity, rotate }}
      className="fixed top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] flex items-center justify-center z-0 pointer-events-none"
    >
      <Canvas 
        camera={{ position: [0, 0, 8], fov: 45 }} 
        className="pointer-events-auto cursor-grab active:cursor-grabbing"
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.2} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} color="#ffffff" />
          <spotLight position={[-10, -10, -10]} angle={0.15} penumbra={1} intensity={0.5} color="#ffffff" />
          <Environment preset="studio" />
          <Particles />
          <PresentationControls 
            global={false}
            config={{ mass: 2, tension: 500 }} 
            snap={{ mass: 4, tension: 1500 }} 
            rotation={[0, 0.3, 0]} 
            polar={[-Math.PI / 3, Math.PI / 3]} 
            azimuth={[-Math.PI / 1.4, Math.PI / 2]}
          >
            <PremiumEscrowCore />
          </PresentationControls>
        </Suspense>
      </Canvas>
    </motion.div>
  );
};

// --- 3D Tilt Bento Card ---
const TiltCard = ({ children, className = "", delay = 0 }: any) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useTransform(y, [-0.5, 0.5], ["5deg", "-5deg"]);
  const rotateY = useTransform(x, [-0.5, 0.5], ["-5deg", "5deg"]);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseXPos = event.clientX - rect.left;
    const mouseYPos = event.clientY - rect.top;
    
    const xPct = mouseXPos / width - 0.5;
    const yPct = mouseYPos / height - 0.5;
    
    x.set(xPct);
    y.set(yPct);
    mouseX.set(mouseXPos);
    mouseY.set(mouseYPos);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      className={`glass-panel rounded-3xl p-10 relative group perspective-[1000px] ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Hover Spotlight */}
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition duration-500 group-hover:opacity-100 z-0"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              600px circle at ${mouseX}px ${mouseY}px,
              rgba(255,255,255,0.08),
              transparent 80%
            )
          `,
        }}
      />
      <div className="relative z-10 h-full flex flex-col" style={{ transform: "translateZ(30px)" }}>
        {children}
      </div>
    </motion.div>
  );
};

// --- Custom Cursor ---
const CustomCursor = () => {
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX - 16);
      cursorY.set(e.clientY - 16);
    };
    window.addEventListener('mousemove', moveCursor);
    return () => window.removeEventListener('mousemove', moveCursor);
  }, []);

  return (
    <motion.div
      className="fixed top-0 left-0 w-8 h-8 border border-white/30 rounded-full pointer-events-none z-[100] mix-blend-difference hidden md:block"
      style={{ x: cursorX, y: cursorY }}
      transition={{ type: "spring", stiffness: 500, damping: 28, mass: 0.5 }}
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-white rounded-full" />
    </motion.div>
  );
};

// --- Navbar Component ---
const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.nav 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${scrolled ? 'bg-black/70 backdrop-blur-2xl border-b border-white/10 py-4 shadow-2xl' : 'bg-transparent py-6 border-b border-transparent mix-blend-difference'}`}
    >
      <Link to="/" className="flex items-center gap-2 cursor-pointer group">
        <div className="w-6 h-6 bg-white rounded-sm group-hover:scale-110 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
        <span className="font-bold text-lg tracking-tight">Feedpulse</span>
      </Link>
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
        {['Features', 'Analytics', 'Docs'].map((item) => (
          <Link key={item} to="/" className="relative text-gray-400 hover:text-white transition-colors duration-300 group py-2">
            {item}
            <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" />
          </Link>
        ))}
        <Link to="/founder" className="relative text-gray-400 hover:text-white transition-colors duration-300 group py-2">
          Admin Panel
          <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" />
        </Link>
        <Link to="/investor" className="relative text-gray-400 hover:text-white transition-colors duration-300 group py-2">
          My Ratings
          <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" />
        </Link>
        <Link to="/pricing" className="relative text-gray-400 hover:text-white transition-colors duration-300 group py-2">
          Pricing
          <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" />
        </Link>
      </div>
      <div className="flex items-center gap-4">
        {isAuthenticated ? (
          <>
            <button onClick={logout} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
              Sign Out
            </button>
            <Link to="/explore">
              <MagneticButton className="px-5 py-2.5 text-sm font-medium bg-white text-black rounded-full hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer">
                Go to App
              </MagneticButton>
            </Link>
          </>
        ) : (
          <>
            <Link to="/login" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link to="/login">
              <MagneticButton className="px-5 py-2.5 text-sm font-medium bg-white text-black rounded-full hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer">
                Launch App
              </MagneticButton>
            </Link>
          </>
        )}
      </div>
    </motion.nav>
  );
};

// --- Pricing Page ---
function PricingPage() {
  return (
    <div className="min-h-screen pt-40 pb-24 px-4 relative overflow-hidden flex flex-col items-center">
      {/* Background Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/[0.03] blur-[120px] rounded-full pointer-events-none" />
      
      <div className="max-w-5xl w-full relative z-10">
        <div className="text-center mb-20">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="text-5xl md:text-7xl font-bold mb-6 tracking-tight"
          >
            Scale Your Feedback
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-xl text-gray-400 max-w-2xl mx-auto"
          >
            Choose the plan that fits your feedback needs. Premium unlocks unlimited targets, priority analytics, and real-time dashboards.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Tier */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-panel p-10 md:p-12 rounded-[2.5rem] border border-white/10 bg-white/[0.02] flex flex-col"
          >
            <div className="mb-8">
              <h3 className="text-2xl font-bold mb-2">Starter</h3>
              <div className="text-gray-400 mb-6">Essential tools for small teams.</div>
              <div className="text-5xl font-light tracking-tighter mb-2">Free</div>
              <div className="text-sm text-gray-500">Forever</div>
            </div>
            
            <div className="space-y-4 mb-12 flex-1">
              {[
                'Up to 3 feedback targets',
                'Real-time average ratings',
                'Basic analytics dashboard',
                'Community access'
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3 text-gray-300">
                  <CheckCircle2 className="w-5 h-5 text-white/50 shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
            
            <button className="w-full py-4 rounded-2xl border border-white/20 text-white font-medium hover:bg-white/5 transition-colors">
              Current Plan
            </button>
          </motion.div>

          {/* Premium Tier */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="glass-panel p-10 md:p-12 rounded-[2.5rem] border border-white/30 bg-white/[0.05] flex flex-col relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/[0.1] blur-[80px] rounded-full pointer-events-none translate-x-1/2 -translate-y-1/2" />
            
            <div className="mb-8 relative z-10">
              <div className="inline-block px-3 py-1 rounded-full bg-white text-black text-xs font-bold uppercase tracking-wider mb-4">
                Recommended
              </div>
              <h3 className="text-2xl font-bold mb-2">Feedpulse Pro</h3>
              <div className="text-gray-400 mb-6">For teams serious about feedback-driven growth.</div>
              <div className="text-5xl font-light tracking-tighter mb-2">$29<span className="text-2xl text-gray-500">/mo</span></div>
              <div className="text-sm text-gray-500">Billed annually</div>
            </div>
            
            <div className="space-y-4 mb-12 flex-1 relative z-10">
              {[
                'Unlimited feedback targets',
                'Real-time Socket.IO live dashboard',
                'Advanced sentiment analytics',
                'Priority webhook integrations',
                'Dedicated support & API access'
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3 text-white">
                  <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
            
            <MagneticButton className="w-full py-4 rounded-2xl bg-white text-black font-medium hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-all duration-300 relative z-10">
              Upgrade to Pro
            </MagneticButton>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// --- Landing Page ---
function LandingPage() {
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const y1 = useTransform(scrollYProgress, [0, 0.2], [0, 200]);
  const opacity1 = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const scale1 = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  const protocolSteps = [
    {
      step: "01",
      title: "Create Feedback Target",
      desc: "Admins define a target with a slug, title, and description. Our API instantly registers it and opens it for ratings.",
      visual: (
        <div className="w-full h-full min-h-[200px] border border-white/10 rounded-2xl bg-black/50 p-6 font-mono text-sm text-green-400 flex flex-col justify-center relative overflow-hidden shadow-inner">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="text-gray-500">// Register Target</span><br/>
            <span className="text-blue-400">const</span> target = <span className="text-yellow-300">await</span> api.<span className="text-purple-400">post</span>(<span className="text-green-400">"/v1/targets"</span>);<br/><br/>
            <span className="text-gray-500">// Set Properties</span><br/>
            {`{ slug: "onboarding-flow",`}<br/>
            &nbsp;&nbsp;{`  title: "Onboarding UX" }`}<br/><br/>
            <span className="text-white">{`> Target Created: onboarding-flow`}</span>
          </motion.div>
        </div>
      )
    },
    {
      step: "02",
      title: "Submit a Rating",
      desc: "Users authenticate via Firebase and submit 1–5 star ratings with optional comments. Feedback is validated and stored instantly.",
      visual: (
        <div className="w-full h-full min-h-[200px] border border-white/10 rounded-2xl bg-black/50 p-6 flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-white/5 blur-[50px] rounded-full pointer-events-none" />
          
          <div className="flex items-center gap-4 relative z-10 w-full max-w-[280px] justify-between">
            <motion.div 
              className="w-20 h-28 rounded-xl bg-white/[0.02] border border-white/10 backdrop-blur-md flex flex-col items-center justify-center gap-3 shadow-2xl relative overflow-hidden"
              initial={{ x: -20, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <Star className="w-6 h-6 text-gray-400" />
              <div className="text-[10px] font-mono text-gray-500 tracking-wider">RATE</div>
            </motion.div>
            
            <motion.div 
              className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center relative overflow-hidden shrink-0"
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <ArrowRight className="w-4 h-4 text-white/70" />
              <motion.div 
                className="absolute inset-0 bg-white/20"
                initial={{ x: "-100%" }}
                whileInView={{ x: "100%" }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              />
            </motion.div>
            
            <motion.div 
              className="w-20 h-28 rounded-xl bg-white/[0.05] border border-white/20 backdrop-blur-md flex flex-col items-center justify-center gap-3 shadow-[0_0_30px_rgba(255,255,255,0.05)] relative overflow-hidden"
              initial={{ x: 20, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
              <div className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center bg-white/5">
                <span className="text-[12px] font-bold text-white">★</span>
              </div>
              <div className="text-[10px] font-mono text-white tracking-wider">SAVED</div>
            </motion.div>
          </div>
        </div>
      )
    },
    {
      step: "03",
      title: "Live Analytics",
      desc: "As ratings flow in, averages and counts are computed in real-time. Socket.IO broadcasts summary updates to every connected client.",
      visual: (
        <div className="w-full h-full min-h-[200px] border border-white/10 rounded-2xl bg-black/50 p-6 flex flex-col justify-between relative overflow-hidden shadow-inner">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-white/5 blur-[50px] rounded-full pointer-events-none" />
          
          <div className="flex justify-between items-start relative z-10">
            <div className="text-white/40 font-mono text-[10px] uppercase tracking-widest">Live Rating Trend</div>
            <div className="text-white font-mono text-xs bg-white/10 px-2 py-1 rounded border border-white/10 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-white" />
              4.3 AVG
            </div>
          </div>
          
          <div className="flex items-end gap-1.5 h-24 mt-8 relative z-10">
            {[20, 35, 25, 45, 30, 55, 40, 70, 50, 85, 65, 100].map((h, i) => (
              <motion.div 
                key={i}
                className="flex-1 bg-white/[0.02] rounded-t-sm relative overflow-hidden border-t border-white/10"
                initial={{ height: "10%" }}
                whileInView={{ height: `${h}%` }}
                transition={{ duration: 1, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.div 
                  className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-transparent to-white/20"
                  initial={{ height: "0%" }}
                  whileInView={{ height: "100%" }}
                  transition={{ duration: 1.5, delay: i * 0.05 + 0.2, ease: "easeOut" }}
                />
              </motion.div>
            ))}
          </div>
          
          {/* Subtle grid lines */}
          <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 opacity-10">
            <div className="w-full h-[1px] bg-white mt-12" />
            <div className="w-full h-[1px] bg-white" />
            <div className="w-full h-[1px] bg-white mb-6" />
          </div>
        </div>
      )
    },
    {
      step: "04",
      title: "Summary Updated",
      desc: "Every new rating recalculates the live average. Connected clients see updates in real-time via WebSocket broadcast.",
      visual: (
        <div className="w-full h-full min-h-[200px] flex flex-col items-center justify-center gap-6">
          <motion.div 
            className="w-24 h-24 rounded-full border-4 border-white/20 flex items-center justify-center relative"
            animate={{ borderColor: ["rgba(255,255,255,0.2)", "rgba(255,255,255,1)", "rgba(255,255,255,0.2)"] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <CheckCircle2 className="w-10 h-10 text-white" />
            <motion.div 
              className="absolute inset-0 rounded-full border-4 border-white"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              style={{ borderTopColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: 'transparent' }}
            />
          </motion.div>
          <div className="text-center">
            <div className="text-white font-bold text-xl mb-1">Summary Live</div>
            <div className="text-green-400 font-mono text-sm">avg: 4.32 · count: 1,247 ratings</div>
          </div>
        </div>
      )
    }
  ];

  return (
    <motion.div 
      ref={containerRef} 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className="relative"
    >
      {/* Central Focal Point */}
      <Hero3D scrollYProgress={scrollYProgress} />

      {/* --- Hero Section --- */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-20 z-10">
        <div className="absolute inset-0 bg-grid-white mask-radial-faded opacity-20 pointer-events-none" />

        <motion.div 
          style={{ y: y1, opacity: opacity1, scale: scale1 }}
          className="container mx-auto px-6 relative z-10 flex flex-col items-center text-center mt-[-15vh]"
        >
          <div className="overflow-hidden mb-4">
            <motion.h1 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-6xl md:text-8xl lg:text-[10rem] font-bold tracking-tighter leading-[0.85]"
            >
              Hear your users.
            </motion.h1>
          </div>
          <div className="overflow-hidden mb-8">
            <motion.h1 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1.2, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-6xl md:text-8xl lg:text-[10rem] font-bold tracking-tighter leading-[0.85] text-transparent bg-clip-text bg-gradient-to-b from-white to-white/20"
            >
              In real time.
            </motion.h1>
          </div>

          <motion.p 
            initial={{ opacity: 0, filter: "blur(10px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ delay: 0.4, duration: 1 }}
            className="max-w-2xl text-lg md:text-xl text-gray-400 font-light mb-12 leading-relaxed"
          >
            The real-time feedback portal that lets users submit ratings and see live averages. 
            Powered by Socket.IO, Firebase Auth, and a blazing fast Fastify API.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="flex flex-col sm:flex-row items-center gap-6 relative z-20"
          >
            <MagneticButton 
              onClick={() => navigate('/create')}
              className="group flex items-center gap-2 px-8 py-4 bg-white text-black rounded-full font-medium text-lg hover:bg-gray-200 transition-colors cursor-pointer"
            >
              Submit Feedback
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </MagneticButton>
            <MagneticButton 
              onClick={() => navigate('/explore')}
              className="px-8 py-4 bg-transparent border border-white/20 text-white rounded-full font-medium text-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              Browse Targets
            </MagneticButton>
          </motion.div>
        </motion.div>
      </section>

      {/* --- Stats Ticker --- */}
      <section className="relative z-20 border-y border-white/10 bg-black/60 backdrop-blur-2xl py-12">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/10">
            {[
              { label: "Total Ratings", value: "42,581" },
              { label: "Active Targets", value: "1,204" },
              { label: "Live Users", value: "3,842" },
              { label: "Avg Rating", value: "4.32" },
            ].map((stat, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="flex flex-col items-center text-center px-4"
              >
                <span className="text-3xl md:text-5xl font-mono font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-b from-white to-white/50">{stat.value}</span>
                <span className="text-xs text-gray-500 uppercase tracking-widest font-mono">{stat.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- Bento Grid Features (Linear Style) --- */}
      <section id="protocol" className="py-40 relative z-20 bg-black">
        <div className="container mx-auto px-6 max-w-7xl">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mb-24"
          >
            <h2 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">A fundamentally better<br/>feedback loop.</h2>
            <p className="text-xl text-gray-400 max-w-2xl">We replaced clunky survey forms with a real-time rating engine. Users get instant visibility. Teams get actionable insights.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Large Feature 1 - FIXED OVERLAP BY USING FLEX ROW */}
            <TiltCard className="md:col-span-2 flex flex-col md:flex-row items-center gap-12 overflow-hidden" delay={0}>
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-white/10 transition-colors duration-700" />
              
              <div className="flex-1 relative z-20">
                <Shield className="w-10 h-10 text-white mb-6" />
                <h3 className="text-3xl font-bold mb-4">Real-Time Averages</h3>
                <p className="text-gray-400 text-lg">Every rating instantly recalculates the live average. Socket.IO pushes updates to all connected clients without a page refresh.</p>
              </div>
              
              {/* Abstract UI Mockup - Now a flex sibling, no absolute positioning overlap */}
              <div className="flex-1 w-full relative z-20">
                <div className="w-full bg-black border border-white/10 rounded-2xl p-6 shadow-2xl transform group-hover:-translate-y-2 group-hover:scale-105 transition-all duration-500">
                  <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
                    <span className="font-mono text-sm">Target: onboarding-flow</span>
                    <span className="text-white bg-white/10 px-2 py-1 rounded text-xs">Avg: 4.3</span>
                  </div>
                  <div className="space-y-4">
                    <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: "60%" }}
                        transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                        className="h-full bg-white relative" 
                      >
                        <div className="absolute top-0 right-0 bottom-0 w-10 bg-gradient-to-r from-transparent to-white/50 blur-sm" />
                      </motion.div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 font-mono">
                      <span>Ratings: 847</span>
                      <span>Trend: ↑ +0.2</span>
                    </div>
                    
                    <div className="flex gap-2 pt-4">
                      <div className="h-8 flex-1 bg-white/10 rounded border border-white/5 flex items-center justify-center text-xs text-white/50">★ ★ ★ ★ ★</div>
                      <div className="h-8 flex-1 bg-white/5 rounded border border-white/5 flex items-center justify-center text-xs text-white/30">Submit</div>
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard>

            {/* Feature 2 */}
            <TiltCard delay={0.2}>
              <Coins className="w-10 h-10 text-white mb-6" />
              <h3 className="text-2xl font-bold mb-4">Firebase Auth</h3>
              <p className="text-gray-400 mb-8">Secure user authentication out of the box. Google, Apple, and email sign-in — every rating is tied to a verified identity.</p>
              
              <div className="mt-auto flex items-end gap-2 h-32 opacity-50 group-hover:opacity-100 transition-opacity">
                {[40, 70, 45, 90, 65, 100].map((h, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ height: 0 }}
                    whileInView={{ height: `${h}%` }}
                    transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
                    className="flex-1 bg-white/20 rounded-t-sm relative overflow-hidden"
                  >
                    <motion.div 
                      animate={{ y: ["100%", "0%"] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 bg-gradient-to-t from-transparent to-white/40" 
                    />
                  </motion.div>
                ))}
              </div>
            </TiltCard>

            {/* Feature 3 */}
            <TiltCard delay={0.1}>
              <Layers className="w-10 h-10 text-white mb-6" />
              <h3 className="text-2xl font-bold mb-4">Star Ratings</h3>
              <p className="text-gray-400">Simple 1–5 star ratings with optional comments. Clean API validation ensures data integrity at every submission.</p>
              <div className="mt-8 flex gap-2 items-end h-16">
                {[1, 2, 3, 4, 5].map((i) => (
                  <motion.div 
                    key={i} 
                    initial={{ height: 10 }}
                    whileInView={{ height: i === 1 ? 64 : 32 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className={`rounded-sm ${i === 1 ? 'w-16 bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)]' : 'w-8 bg-white/20'}`} 
                  />
                ))}
              </div>
            </TiltCard>

            {/* Large Feature 4 */}
            <TiltCard className="md:col-span-2 flex flex-col md:flex-row items-center gap-10 overflow-hidden" delay={0.3}>
              <div className="flex-1 z-20">
                <Zap className="w-10 h-10 text-white mb-6" />
                <h3 className="text-3xl font-bold mb-4">Instant Updates</h3>
                <p className="text-gray-400 text-lg">When a rating is submitted, Socket.IO broadcasts the updated summary to every connected client instantly. No polling required.</p>
                <button className="mt-8 flex items-center gap-2 text-sm font-medium hover:text-gray-300 transition-colors group/btn">
                  View API Docs <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
              
              <div className="flex-1 w-full relative h-64 flex items-center justify-center z-10">
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="w-64 h-64 border border-dashed border-white/20 rounded-full" 
                  />
                  <motion.div 
                    animate={{ rotate: -360 }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute w-40 h-40 border border-white/30 rounded-full" 
                  />
                  <motion.div 
                    whileHover={{ scale: 1.2 }}
                    className="absolute w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(255,255,255,0.6)] cursor-pointer z-30"
                  >
                    <Activity className="w-8 h-8 text-black" />
                  </motion.div>
                  
                  {/* Floating particles */}
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ y: [-10, 10, -10], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 3, delay: i, repeat: Infinity }}
                      className="absolute w-2 h-2 bg-white rounded-full"
                      style={{
                        left: `${30 + i * 20}%`,
                        top: `${20 + i * 30}%`
                      }}
                    />
                  ))}
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* --- Sticky Stack Protocol Flow (Dark Mode, Premium Apple/Linear Feel) --- */}
      <section className="py-40 bg-black text-white relative z-20">
        <div className="container mx-auto px-6 max-w-5xl">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-32"
          >
            <h2 className="text-6xl md:text-7xl font-bold tracking-tight mb-6">How It Works.</h2>
            <p className="text-2xl text-gray-500">A seamless flow from authentication to real-time analytics.</p>
          </motion.div>

          <div className="relative pb-32">
            {protocolSteps.map((step, i) => (
              <motion.div 
                key={i}
                className="sticky rounded-[2.5rem] border border-white/10 border-t-white/20 p-8 md:p-16 mb-24 min-h-[50vh] flex flex-col md:flex-row items-center gap-12 shadow-[0_-20px_50px_rgba(0,0,0,0.8)] bg-[#050505] overflow-hidden"
                style={{ top: `calc(15vh + ${i * 30}px)` }}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ margin: "-100px" }}
                transition={{ duration: 0.6 }}
              >
                {/* Controlled internal white glow */}
                <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-white/[0.08] blur-[120px] rounded-full pointer-events-none -translate-x-1/4 -translate-y-1/4" />
                
                <div className="flex-1 w-full relative z-10">
                  <span className="text-8xl md:text-9xl font-bold text-white/10 absolute top-8 left-8 pointer-events-none">{step.step}</span>
                  <div className="relative z-10 pt-12 md:pt-0">
                    <h3 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">{step.title}</h3>
                    <p className="text-gray-400 text-xl leading-relaxed">{step.desc}</p>
                  </div>
                </div>
                
                <div className="flex-1 w-full flex items-center justify-center relative z-10">
                  {step.visual}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- CTA Section --- */}
      <section className="py-40 relative overflow-hidden bg-black z-20">
        <div className="absolute inset-0 bg-grid-white opacity-10" />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="container mx-auto px-6 relative z-10 text-center"
        >
          <h2 className="text-6xl md:text-8xl font-bold tracking-tighter mb-8">Ready to listen?</h2>
          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">Join the next generation of teams building with real-time feedback and live analytics.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <MagneticButton className="px-10 py-5 bg-white text-black rounded-full font-bold text-lg hover:bg-gray-200 transition-colors">
              Create a Target
            </MagneticButton>
            <MagneticButton className="px-10 py-5 bg-transparent border border-white/20 text-white rounded-full font-bold text-lg hover:bg-white/5 transition-colors">
              Read API Docs
            </MagneticButton>
          </div>
        </motion.div>
      </section>

      {/* --- Footer --- */}
      <footer className="border-t border-white/10 py-12 bg-black relative z-20">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-white rounded-sm" />
            <span className="font-bold tracking-tight">Feedpulse</span>
          </div>
          <div className="flex gap-8 text-sm text-gray-500 font-mono">
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
            <a href="#" className="hover:text-white transition-colors">Discord</a>
            <a href="#" className="hover:text-white transition-colors">Docs</a>
          </div>
        </div>
      </footer>
    </motion.div>
  );
}

// --- Explore Projects Page ---
const ExplorePage = () => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [fundingState, setFundingState] = useState<'idle' | 'input' | 'processing' | 'success'>('idle');
  const [fundAmount, setFundAmount] = useState('');

  const closeModal = () => {
    setSelectedId(null);
    setTimeout(() => {
      setFundingState('idle');
      setFundAmount('');
    }, 300);
  };

  const simulateFunding = () => {
    if (!fundAmount || Number(fundAmount) <= 0) return;
    setFundingState('processing');
    setTimeout(() => {
      setFundingState('success');
    }, 2500);
  };

  const projects = [
    { 
      id: 1, title: "Onboarding Flow", desc: "Rate the new user onboarding experience.", 
      longDesc: "The onboarding flow target collects feedback on the entire first-time user journey — from sign-up to dashboard orientation. Ratings help the product team identify friction points, confusing steps, and moments of delight in the onboarding experience.", 
      raised: 4.3, goal: 5.0, days: 847, category: "UX", backers: 342,
      equity: "4.3", valuation: "847", team: "Product Team",
      highlights: ["Covers sign-up to first action", "Tracks completion rates", "Identifies drop-off points"]
    },
    { 
      id: 2, title: "Checkout Experience", desc: "How smooth is the payment flow?", 
      longDesc: "This target captures user sentiment around the checkout and payment process. From cart review to payment confirmation, every step is measured. The goal is to minimize cart abandonment and maximize user confidence during transactions.", 
      raised: 3.8, goal: 5.0, days: 1205, category: "E-Commerce", backers: 1205,
      equity: "3.8", valuation: "1205", team: "Payments Team",
      highlights: ["Multi-step payment flow", "Cart abandonment tracking", "Payment method satisfaction"]
    },
    { 
      id: 3, title: "Mobile App", desc: "Overall mobile experience rating.", 
      longDesc: "Captures holistic feedback on the mobile application experience. Users rate performance, navigation, visual design, and feature completeness. This target helps prioritize the mobile roadmap based on real user sentiment.", 
      raised: 4.6, goal: 5.0, days: 189, category: "Mobile", backers: 189,
      equity: "4.6", valuation: "189", team: "Mobile Squad",
      highlights: ["Performance & speed", "Navigation clarity", "Feature completeness"]
    },
    { 
      id: 4, title: "Support Chat", desc: "Rate your customer support experience.", 
      longDesc: "Evaluates the quality and effectiveness of customer support interactions. Users rate response time, helpfulness, resolution quality, and overall satisfaction. This data drives support team training and tooling improvements.", 
      raised: 4.1, goal: 5.0, days: 4502, category: "Support", backers: 4502,
      equity: "4.1", valuation: "4502", team: "Support Team",
      highlights: ["Response time tracking", "Resolution quality metrics", "Agent performance insights"]
    },
    { 
      id: 5, title: "API Documentation", desc: "Is our developer documentation clear?", 
      longDesc: "Gathers developer feedback on API documentation quality. Covers clarity of examples, completeness of endpoint descriptions, accuracy of code snippets, and ease of integration. Essential for developer experience improvements.", 
      raised: 3.2, goal: 5.0, days: 56, category: "DevEx", backers: 56,
      equity: "3.2", valuation: "56", team: "DevRel Team",
      highlights: ["Code snippet quality", "Endpoint coverage", "Integration ease"]
    },
    { 
      id: 6, title: "Dashboard Analytics", desc: "Rate the analytics dashboard usability.", 
      longDesc: "Collects feedback on the analytics dashboard experience. Users rate data visualization clarity, loading performance, filter usability, and export functionality. Insights drive dashboard redesign priorities.", 
      raised: 3.9, goal: 5.0, days: 890, category: "Analytics", backers: 890,
      equity: "3.9", valuation: "890", team: "Data Team",
      highlights: ["Chart readability", "Filter & drill-down UX", "Export functionality"]
    },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -40 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen pt-32 pb-24 px-6 md:px-12 container mx-auto"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-5xl md:text-7xl font-bold tracking-tighter mb-4"
          >
            Active Targets
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-gray-400 text-lg max-w-xl"
          >
            Browse feedback targets and submit your ratings. Live averages update in real-time for everyone.
          </motion.p>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="flex items-center gap-4"
        >
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-white transition-colors" />
            <input 
              type="text" 
              placeholder="Search targets..." 
              className="bg-white/5 border border-white/10 rounded-full py-3 pl-11 pr-6 text-sm focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all w-full md:w-64"
            />
          </div>
          <button className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:border-white/30 transition-all">
            <Filter className="w-4 h-4 text-gray-400" />
          </button>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project, i) => (
          <motion.div
            layoutId={`project-${project.id}`}
            key={project.id}
            onClick={() => setSelectedId(project.id)}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="group relative bg-white/[0.02] border border-white/5 rounded-3xl p-8 hover:bg-white/[0.04] transition-colors duration-500 overflow-hidden cursor-pointer"
          >
            {/* Hover Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]">
                  <Layers className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs font-medium px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-400">
                  {project.category}
                </span>
              </div>
              
              <h3 className="text-2xl font-bold tracking-tight mb-2 group-hover:text-white transition-colors">{project.title}</h3>
              <p className="text-sm text-gray-400 mb-8 line-clamp-2">{project.desc}</p>
              
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-white font-medium">{project.raised} <span className="text-gray-500 font-normal">avg rating</span></span>
                  <span className="text-gray-500">out of {project.goal}</span>
                </div>
                
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(project.raised / project.goal) * 100}%` }}
                    transition={{ delay: 0.5 + (0.1 * i), duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full bg-white rounded-full relative"
                  >
                    <div className="absolute inset-0 bg-white blur-[4px] opacity-50" />
                  </motion.div>
                </div>
                
                <div className="flex justify-between text-xs text-gray-500 font-mono pt-2">
                  <span>{Math.round((project.raised / project.goal) * 100)}% SCORE</span>
                  <span>{project.days} RATINGS</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Expanded Project Modal */}
      <AnimatePresence>
        {selectedId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="fixed inset-0 bg-black/60 backdrop-blur-xl z-[100]"
            />
            <div className="fixed inset-0 flex items-center justify-center z-[101] pointer-events-none px-4 md:px-6">
              {(() => {
                const project = projects.find(p => p.id === selectedId);
                if (!project) return null;
                return (
                  <motion.div
                    layoutId={`project-${selectedId}`}
                    className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] p-8 md:p-12 pointer-events-auto relative shadow-[0_0_100px_rgba(255,255,255,0.05)] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        closeModal();
                      }}
                      className="absolute top-6 right-6 md:top-8 md:right-8 w-12 h-12 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full flex items-center justify-center transition-colors z-50 cursor-pointer"
                    >
                      <X className="w-5 h-5 text-gray-400 hover:text-white transition-colors" />
                    </button>

                    <div className="relative z-10 flex flex-col lg:flex-row gap-12 mt-4 md:mt-0">
                      <div className="flex-1 space-y-12">
                        <div>
                          <motion.div 
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                            className="flex items-center gap-4 mb-6"
                          >
                            <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center border border-white/10">
                              <Layers className="w-8 h-8 text-white" />
                            </div>
                            <span className="text-sm font-medium px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-300">
                              {project.category}
                            </span>
                          </motion.div>
                          
                          <motion.h2 
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                            className="text-4xl md:text-6xl font-bold tracking-tighter mb-6"
                          >
                            {project.title}
                          </motion.h2>
                          
                          <motion.p 
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                            className="text-lg text-gray-400 leading-relaxed"
                          >
                            {project.longDesc}
                          </motion.p>
                        </div>

                        <motion.div 
                          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                        >
                          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                            <div className="text-gray-500 text-sm mb-2">Owned By</div>
                            <div className="text-white font-medium">{project.team}</div>
                          </div>
                          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                            <div className="text-gray-500 text-sm mb-2">Total Ratings</div>
                            <div className="text-white font-medium">{project.valuation}</div>
                          </div>
                        </motion.div>

                        <motion.div
                          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                        >
                          <h3 className="text-xl font-bold mb-6">Key Highlights</h3>
                          <ul className="space-y-4">
                            {project.highlights.map((h, i) => (
                              <li key={i} className="flex items-start gap-4 text-gray-400">
                                <CheckCircle2 className="w-6 h-6 text-white/30 shrink-0" />
                                <span className="pt-0.5">{h}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      </div>

                      <motion.div 
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
                        className="w-full lg:w-96 shrink-0"
                      >
                        <div className="sticky top-0 bg-white/[0.02] border border-white/5 rounded-3xl p-8 flex flex-col justify-between min-h-[450px]">
                          <AnimatePresence mode="wait">
                            {fundingState === 'idle' && (
                              <motion.div key="idle" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col h-full justify-between">
                                <div>
                                  <div className="mb-8">
                                    <div className="text-5xl font-light tracking-tighter text-white mb-2">{project.raised}</div>
                                    <div className="text-gray-500">avg rating out of {project.goal}</div>
                                  </div>
                                  
                                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mb-8">
                                    <motion.div 
                                      initial={{ width: 0 }}
                                      animate={{ width: `${(project.raised / project.goal) * 100}%` }}
                                      transition={{ delay: 0.6, duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                                      className="h-full bg-white rounded-full relative"
                                    >
                                      <div className="absolute inset-0 bg-white blur-[4px] opacity-50" />
                                    </motion.div>
                                  </div>

                                  <div className="grid grid-cols-2 gap-6 mb-8">
                                    <div>
                                      <div className="text-2xl font-light text-white mb-1">{project.backers}</div>
                                      <div className="text-xs text-gray-500 uppercase tracking-wider">Ratings</div>
                                    </div>
                                    <div>
                                      <div className="text-2xl font-light text-white mb-1">{project.equity}</div>
                                      <div className="text-xs text-gray-500 uppercase tracking-wider">Avg Score</div>
                                    </div>
                                  </div>
                                </div>

                                <div>
                                  <MagneticButton
                                    onClick={() => setFundingState('input')} 
                                    className="w-full bg-white text-black py-4 rounded-full font-medium hover:scale-105 transition-transform flex items-center justify-center gap-2 cursor-pointer"
                                  >
                                      Submit Rating <ArrowRight className="w-4 h-4" />
                                  </MagneticButton>
                                  <p className="text-center text-xs text-gray-500 mt-6">Your rating updates the live average in real-time.</p>
                                </div>
                              </motion.div>
                            )}

                            {fundingState === 'input' && (
                              <motion.div key="input" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex flex-col h-full justify-between">
                                <div>
                                  <button onClick={() => setFundingState('idle')} className="text-gray-400 hover:text-white mb-6 flex items-center gap-2 text-sm transition-colors cursor-pointer w-fit">
                                    <ArrowRight className="w-4 h-4 rotate-180" /> Back
                                  </button>
                                  <h3 className="text-2xl font-bold mb-6">Rate {project.title}</h3>
                                  
                                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 focus-within:border-white/30 transition-colors">
                                    <div className="text-xs text-gray-500 mb-2">Rating (1-5 Stars)</div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-2xl text-gray-400">★</span>
                                      <input 
                                        type="number" 
                                        value={fundAmount} 
                                        onChange={e => setFundAmount(e.target.value)} 
                                        placeholder="5" 
                                        min="1"
                                        max="5"
                                        className="w-full bg-transparent text-4xl text-white outline-none font-light" 
                                        autoFocus 
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-3 mb-8">
                                    <div className="flex justify-between text-sm">
                                      <span className="text-gray-500">Target</span>
                                      <span className="text-white">{project.title}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                      <span className="text-gray-500">New Est. Average</span>
                                      <span className="text-green-400 font-medium">
                                        {fundAmount ? ((project.raised * project.backers + Number(fundAmount)) / (project.backers + 1)).toFixed(2) : project.raised.toFixed(2)}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <MagneticButton
                                    onClick={simulateFunding} 
                                    disabled={!fundAmount || Number(fundAmount) <= 0}
                                    className="w-full bg-white text-black py-4 rounded-full font-medium hover:scale-105 transition-transform flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:hover:scale-100"
                                  >
                                    Confirm Rating <ArrowRight className="w-4 h-4" />
                                </MagneticButton>
                              </motion.div>
                            )}

                            {fundingState === 'processing' && (
                              <motion.div key="processing" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="flex flex-col h-full items-center justify-center text-center py-12">
                                <div className="w-16 h-16 border-4 border-white/10 border-t-white rounded-full animate-spin mb-8" />
                                <h3 className="text-xl font-bold mb-2">Submitting Rating</h3>
                                <p className="text-gray-400 text-sm">Your rating is being processed...</p>
                              </motion.div>
                            )}

                            {fundingState === 'success' && (
                              <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="flex flex-col h-full items-center justify-center text-center py-8">
                                <div className="w-20 h-20 bg-green-500/10 text-green-400 rounded-full flex items-center justify-center mb-6 border border-green-500/20">
                                  <CheckCircle2 className="w-10 h-10" />
                                </div>
                                <h3 className="text-2xl font-bold mb-2">Rating Submitted!</h3>
                                <p className="text-gray-400 text-sm mb-8">Your feedback for {project.title} is now live.</p>
                                <MagneticButton
                                  onClick={closeModal} 
                                  className="w-full bg-white/10 text-white py-4 px-8 rounded-full font-medium hover:bg-white/20 transition-colors cursor-pointer"
                                >
                                    Done
                                </MagneticButton>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                );
              })()}
            </div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// --- Start Campaign Page (Wizard) ---
const CreatePage = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ 
    name: '', 
    tagline: '',
    category: '',
    goal: '',
    equity: '',
    team: ''
  });
  const navigate = useNavigate();

  const totalSteps = 6;

  const handleNext = (e?: React.KeyboardEvent | React.MouseEvent) => {
    if (e && 'key' in e && (e as React.KeyboardEvent).key !== 'Enter') return;
    if (step < totalSteps) setStep(step + 1);
    else navigate('/explore'); // Mock deploy
  };

  const categories = ["UX", "E-Commerce", "Mobile", "Support", "DevEx", "Analytics"];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden"
    >
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-1 bg-white/10">
        <motion.div 
          className="h-full bg-white"
          animate={{ width: `${(step / totalSteps) * 100}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      <div className="w-full max-w-3xl relative h-[400px]">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <span className="text-gray-500 font-mono text-sm mb-6">01 / 0{totalSteps}</span>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-8">What are you rating?</h2>
              <input 
                autoFocus
                type="text" 
                placeholder="Target Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                onKeyDown={handleNext}
                className="w-full bg-transparent border-b-2 border-white/20 pb-4 text-3xl md:text-5xl font-light focus:outline-none focus:border-white transition-colors placeholder:text-white/20"
              />
              <div className="mt-8 flex items-center gap-4 text-gray-500">
                <button onClick={() => handleNext()} disabled={!formData.name} className="flex items-center gap-2 text-white hover:text-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  Press Enter <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <span className="text-gray-500 font-mono text-sm mb-6">02 / 0{totalSteps}</span>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-8">Describe it briefly.</h2>
              <input 
                autoFocus
                type="text" 
                placeholder="e.g. Rate the checkout experience"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                onKeyDown={handleNext}
                className="w-full bg-transparent border-b-2 border-white/20 pb-4 text-2xl md:text-4xl font-light focus:outline-none focus:border-white transition-colors placeholder:text-white/20"
              />
              <div className="mt-8 flex items-center gap-4 text-gray-500">
                <button onClick={() => handleNext()} disabled={!formData.tagline} className="flex items-center gap-2 text-white hover:text-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  Press Enter <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <span className="text-gray-500 font-mono text-sm mb-6">03 / 0{totalSteps}</span>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-8">Select a category.</h2>
              <div className="flex flex-wrap gap-4">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => {
                      setFormData({ ...formData, category: cat });
                      setTimeout(() => handleNext(), 300);
                    }}
                    className={`px-6 py-3 rounded-full border transition-all duration-300 text-lg ${
                      formData.category === cat 
                        ? 'bg-white text-black border-white' 
                        : 'bg-transparent border-white/20 text-white hover:border-white/60'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <span className="text-gray-500 font-mono text-sm mb-6">04 / 0{totalSteps}</span>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-8">Target Settings.</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="relative">
                  <div className="text-sm text-gray-500 mb-2">Target Slug</div>
                  <input 
                    autoFocus
                    type="text" 
                    placeholder="onboarding-flow"
                    value={formData.goal}
                    onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                    className="w-full bg-transparent border-b-2 border-white/20 pb-4 text-3xl md:text-5xl font-light focus:outline-none focus:border-white transition-colors placeholder:text-white/20"
                  />
                </div>
                <div className="relative">
                  <div className="text-sm text-gray-500 mb-2">Max Rating Scale</div>
                  <input 
                    type="number" 
                    placeholder="5"
                    value={formData.equity}
                    onChange={(e) => setFormData({ ...formData, equity: e.target.value })}
                    onKeyDown={handleNext}
                    className="w-full bg-transparent border-b-2 border-white/20 pb-4 text-3xl md:text-5xl font-light focus:outline-none focus:border-white transition-colors placeholder:text-white/20"
                  />
                  <span className="absolute right-0 bottom-4 text-3xl md:text-5xl font-light text-white/50">★</span>
                </div>
              </div>
              <div className="mt-8 flex items-center gap-4 text-gray-500">
                <button onClick={() => handleNext()} disabled={!formData.goal || !formData.equity} className="flex items-center gap-2 text-white hover:text-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  Press Enter <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div 
              key="step5"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <span className="text-gray-500 font-mono text-sm mb-6">05 / 0{totalSteps}</span>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-8">Who owns this target?</h2>
              <input 
                autoFocus
                type="text" 
                placeholder="e.g. Product Team, UX Research"
                value={formData.team}
                onChange={(e) => setFormData({ ...formData, team: e.target.value })}
                onKeyDown={handleNext}
                className="w-full bg-transparent border-b-2 border-white/20 pb-4 text-2xl md:text-4xl font-light focus:outline-none focus:border-white transition-colors placeholder:text-white/20"
              />
              <div className="mt-8 flex items-center gap-4 text-gray-500">
                <button onClick={() => handleNext()} disabled={!formData.team} className="flex items-center gap-2 text-white hover:text-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  Press Enter <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 6 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex flex-col justify-center items-center text-center"
            >
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-8">
                <CheckCircle2 className="w-10 h-10 text-black" />
              </div>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4">Ready to go live.</h2>
              <p className="text-gray-400 text-lg max-w-md mb-12">
                Your feedback target is ready. Once published, users can start submitting ratings immediately.
              </p>
              <MagneticButton
                onClick={handleNext} 
                className="bg-white text-black px-10 py-5 rounded-full text-lg font-medium hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center gap-3"
              >
                  Publish Target <Zap className="w-5 h-5" />
              </MagneticButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// --- Founder Dashboard ---
const FounderDashboard = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen pt-32 pb-24 px-6 md:px-12 container mx-auto"
    >
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">Admin Panel</h1>
        <p className="text-gray-400 text-lg">Manage your feedback targets, track live ratings, and view analytics.</p>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: "Total Ratings", value: "12,481", icon: <Star className="w-5 h-5 text-gray-400" />, trend: "+145 today" },
          { label: "Active Targets", value: "6", icon: <Layers className="w-5 h-5 text-gray-400" />, trend: "+1 this week" },
          { label: "Avg Rating", value: "4.32", icon: <BarChart3 className="w-5 h-5 text-gray-400" />, trend: "+0.08 this week" },
          { label: "Live Users", value: "342", icon: <Users className="w-5 h-5 text-gray-400" />, trend: "Online now" }
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }} className="bg-white/[0.02] border border-white/5 rounded-3xl p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">{stat.icon}</div>
            </div>
            <div className="text-3xl font-light text-white mb-1">{stat.value}</div>
            <div className="text-sm text-gray-500 flex justify-between"><span>{stat.label}</span> <span className="text-green-400/80">{stat.trend}</span></div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Transactions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="lg:col-span-2 bg-white/[0.02] border border-white/5 rounded-3xl p-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><ArrowDownRight className="w-5 h-5 text-green-400" /> Recent Ratings</h3>
          <div className="space-y-4">
            {[
              { address: "alice@gmail.com", amount: "★★★★★ (5)", time: "2 mins ago", tx: "Onboarding Flow" },
              { address: "bob@outlook.com", amount: "★★★★☆ (4)", time: "15 mins ago", tx: "Checkout Experience" },
              { address: "carol@icloud.com", amount: "★★★☆☆ (3)", time: "1 hour ago", tx: "Mobile App" },
              { address: "dave@company.io", amount: "★★★★★ (5)", time: "3 hours ago", tx: "Support Chat" },
            ].map((tx, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.01] border border-white/5 hover:bg-white/[0.03] transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center border border-white/10">
                    <Users className="w-4 h-4 text-gray-400" />
                  </div>
                  <div>
                    <div className="font-mono text-sm text-white">{tx.address}</div>
                    <div className="text-xs text-gray-500">{tx.time}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-green-400 font-medium">{tx.amount}</div>
                  <div className="text-xs text-gray-500 font-mono hover:text-white cursor-pointer transition-colors">{tx.tx}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Escrow Milestones */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-white/[0.02] border border-white/5 rounded-3xl p-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-gray-400" /> Target Performance</h3>
          <div className="relative border-l border-white/10 ml-4 space-y-8 pb-4">
            {[
              { title: "Onboarding Flow", amount: "4.3 avg", status: "Active", date: "847 ratings", icon: <Star className="w-4 h-4 text-black" />, bg: "bg-white" },
              { title: "Checkout Experience", amount: "3.8 avg", status: "Active", date: "1,205 ratings", icon: <Star className="w-4 h-4 text-black" />, bg: "bg-white" },
              { title: "API Documentation", amount: "3.2 avg", status: "Needs Attention", date: "56 ratings", icon: <MessageSquare className="w-4 h-4 text-gray-400" />, bg: "bg-gray-800" },
            ].map((m, i) => (
              <div key={i} className="relative pl-8">
                <div className={`absolute -left-4 top-0 w-8 h-8 rounded-full ${m.bg} flex items-center justify-center border-4 border-[#0a0a0a]`}>
                  {m.icon}
                </div>
                <div className="mb-1 text-sm text-gray-500">{m.date}</div>
                <div className="text-lg font-medium text-white mb-1">{m.title}</div>
                <div className="text-xl font-light text-gray-300">{m.amount}</div>
                <div className={`text-xs mt-2 inline-block px-2 py-1 rounded-md ${m.status === 'Active' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                  {m.status}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

// --- Investor Dashboard ---
const InvestorDashboard = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen pt-32 pb-24 px-6 md:px-12 container mx-auto"
    >
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">My Ratings</h1>
        <p className="text-gray-400 text-lg">Track your submitted ratings, view feedback history, and see how your scores compare.</p>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { label: "Ratings Submitted", value: "24", icon: <Star className="w-5 h-5 text-gray-400" /> },
          { label: "Targets Rated", value: "6", icon: <Layers className="w-5 h-5 text-gray-400" /> },
          { label: "Your Avg Rating", value: "4.2", icon: <TrendingUp className="w-5 h-5 text-gray-400" />, trend: "+0.3" }
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }} className="bg-white/[0.02] border border-white/5 rounded-3xl p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">{stat.icon}</div>
              {stat.trend && <span className="text-green-400/80 text-sm font-medium bg-green-400/10 px-2 py-1 rounded-full">{stat.trend}</span>}
            </div>
            <div className="text-4xl font-light text-white mb-1">{stat.value}</div>
            <div className="text-sm text-gray-500">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Portfolio */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="lg:col-span-2 bg-white/[0.02] border border-white/5 rounded-3xl p-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><Star className="w-5 h-5 text-gray-400" /> Your Rated Targets</h3>
          <div className="space-y-4">
            {[
              { name: "Onboarding Flow", category: "UX", invested: "★★★★★", equity: "5", status: "Active", claimable: "847 total" },
              { name: "Checkout Experience", category: "E-Commerce", invested: "★★★★☆", equity: "4", status: "Active", claimable: "1,205 total" },
              { name: "Mobile App", category: "Mobile", invested: "★★★★★", equity: "5", status: "Active", claimable: "189 total" },
              { name: "Support Chat", category: "Support", invested: "★★★☆☆", equity: "3", status: "Active", claimable: "4,502 total" },
            ].map((proj, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-6 rounded-2xl bg-white/[0.01] border border-white/5 hover:bg-white/[0.03] transition-colors gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                    <Star className="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <div className="font-bold text-lg text-white">{proj.name}</div>
                    <div className="text-xs text-gray-500">{proj.category} • {proj.status}</div>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-right">
                    <div className="text-gray-400 text-sm">Your Rating</div>
                    <div className="text-white font-medium">{proj.invested}</div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <div className="text-gray-400 text-sm">Score</div>
                    <div className="text-white font-medium">{proj.equity}/5</div>
                  </div>
                  <button className="px-4 py-2 rounded-full text-sm font-medium transition-colors bg-white/5 text-gray-400 hover:bg-white/10 cursor-pointer">
                    Update
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-white/[0.02] border border-white/5 rounded-3xl p-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><Activity className="w-5 h-5 text-gray-400" /> Activity</h3>
          <div className="space-y-6">
            {[
              { action: "Rated Onboarding Flow", amount: "★★★★★", time: "2 days ago", icon: <ArrowUpRight className="w-4 h-4 text-green-400" /> },
              { action: "Updated Mobile App", amount: "★★★★★", time: "5 days ago", icon: <ArrowUpRight className="w-4 h-4 text-green-400" /> },
              { action: "Rated Checkout Experience", amount: "★★★★☆", time: "1 week ago", icon: <ArrowUpRight className="w-4 h-4 text-green-400" /> },
              { action: "Rated Support Chat", amount: "★★★☆☆", time: "2 weeks ago", icon: <ArrowDownRight className="w-4 h-4 text-yellow-400" /> },
            ].map((act, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 shrink-0">
                  {act.icon}
                </div>
                <div className="flex-1">
                  <div className="text-sm text-white font-medium">{act.action}</div>
                  <div className="text-xs text-gray-500">{act.time}</div>
                </div>
                <div className={`text-sm font-medium text-yellow-400`}>
                  {act.amount}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

// --- Scroll Provider for Routing ---
const ScrollProvider = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
};

// --- Root App with Router ---
export default function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollProvider>
          <div className="bg-black text-white min-h-screen font-sans selection:bg-white/30 relative cursor-none md:cursor-auto">
            {/* Cinematic Noise Overlay */}
            <div className="fixed inset-0 z-50 pointer-events-none opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>
            
            <CustomCursor />
            <Navbar />
            
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/explore" element={<ProtectedRoute><ExplorePage /></ProtectedRoute>} />
                <Route path="/create" element={<ProtectedRoute><CreatePage /></ProtectedRoute>} />
                <Route path="/founder" element={<ProtectedRoute><FounderDashboard /></ProtectedRoute>} />
                <Route path="/investor" element={<ProtectedRoute><InvestorDashboard /></ProtectedRoute>} />
              </Routes>
            </AnimatePresence>
          </div>
        </ScrollProvider>
      </Router>
    </AuthProvider>
  );
}
