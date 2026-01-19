import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  ScrollControls, 
  Scroll, 
  useScroll, 
  Float, 
  Stars, 
  MeshDistortMaterial, 
  Html,
  Sparkles
} from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Move, Brain, ShieldCheck, Zap, Globe, Cpu, Menu, X, 
  Download, CheckCircle, Lock, BarChart, Code, Database, User 
} from 'lucide-react';
import * as THREE from 'three';

// --- STYLES & ASSETS ---

const theme = {
  abyss: '#050a14',
  nebula: '#4c1d95',
  neon: '#39ff14',
  gold: '#ffd700',
  red: '#ff2a6d',
  text: '#ffffff',
  glass: 'rgba(255, 255, 255, 0.03)',
  glassHover: 'rgba(255, 255, 255, 0.08)'
};

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;500;700&display=swap');
    
    body, html {
      margin: 0;
      padding: 0;
      background-color: ${theme.abyss};
      color: ${theme.text};
      font-family: 'Rajdhani', sans-serif;
      overflow: hidden;
      width: 100vw;
      height: 100vh;
      cursor: none;
    }

    h1, h2, h3, h4 {
      font-family: 'Orbitron', sans-serif;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    .glass-panel {
      background: ${theme.glass};
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255,255,255,0.08);
      box-shadow: 0 4px 30px rgba(0,0,0,0.2);
      transition: all 0.3s ease;
    }
    
    .glass-panel:hover {
      background: ${theme.glassHover};
      border-color: ${theme.neon};
      box-shadow: 0 0 15px rgba(57, 255, 20, 0.1);
    }

    .tech-border {
      position: relative;
    }
    .tech-border::before {
      content: '';
      position: absolute;
      top: 0; left: 0; width: 10px; height: 10px;
      border-top: 2px solid ${theme.neon};
      border-left: 2px solid ${theme.neon};
    }
    .tech-border::after {
      content: '';
      position: absolute;
      bottom: 0; right: 0; width: 10px; height: 10px;
      border-bottom: 2px solid ${theme.neon};
      border-right: 2px solid ${theme.neon};
    }

    /* Custom Scrollbar for Modal */
    ::-webkit-scrollbar { width: 5px; }
    ::-webkit-scrollbar-thumb { background: ${theme.neon}; border-radius: 5px; }
    
    .cursor-follower {
      pointer-events: none;
      position: fixed;
      top: 0; left: 0;
      width: 40px; height: 40px;
      border: 1px solid ${theme.neon};
      border-radius: 50%;
      transform: translate(-50%, -50%);
      z-index: 9999;
      mix-blend-mode: difference;
      transition: width 0.3s, height 0.3s, background-color 0.3s;
    }
    
    .cursor-dot {
      pointer-events: none;
      position: fixed;
      top: 0; left: 0;
      width: 6px; height: 6px;
      background: ${theme.gold};
      border-radius: 50%;
      transform: translate(-50%, -50%);
      z-index: 10000;
    }

    .progress-bar {
      width: 100%;
      height: 4px;
      background: rgba(255,255,255,0.1);
      margin-top: 1rem;
      position: relative;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      background: ${theme.neon};
      box-shadow: 0 0 10px ${theme.neon};
    }
  `}</style>
);

// --- UTILS ---

const ScrambleText = ({ text, className, trigger = true }: { text: string, className?: string, trigger?: boolean }) => {
  const [display, setDisplay] = useState(text);
  const chars = '!<>-_\\/[]{}—=+*^?#________';
  useEffect(() => {
    if (!trigger) return;
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplay(text.split("").map((letter, index) => {
        if (index < iteration) return text[index];
        return chars[Math.floor(Math.random() * chars.length)];
      }).join(""));
      if (iteration >= text.length) clearInterval(interval);
      iteration += 1 / 3;
    }, 30);
    return () => clearInterval(interval);
  }, [text, trigger]);
  return <span className={className}>{display}</span>;
};

// --- UI COMPONENTS (MODALS & OVERLAYS) ---

const DownloadInterface = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Iniciando handshake...");
  const [downloadReady, setDownloadReady] = useState(false);

  useEffect(() => {
    if (isOpen && progress < 100) {
      const interval = setInterval(() => {
        setProgress(prev => {
          const next = prev + Math.random() * 5;
          if (next > 30 && next < 40) setStatus("Verificando compatibilidad biométrica...");
          if (next > 60 && next < 70) setStatus("Desencriptando núcleo AURA...");
          if (next > 90) setStatus("Finalizando instalación...");
          if (next >= 100) {
            clearInterval(interval);
            setDownloadReady(true);
            setStatus("PROTOCOLO COMPLETADO");
            return 100;
          }
          return next;
        });
      }, 100);
      return () => clearInterval(interval);
    } else if (!isOpen) {
      setProgress(0);
      setDownloadReady(false);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            background: 'rgba(5, 10, 20, 0.9)', backdropFilter: 'blur(15px)',
            zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
        >
          <div className="glass-panel tech-border" style={{ padding: '3rem', width: '500px', maxWidth: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 style={{ color: theme.neon, margin: 0 }}>NEURAL LINK INTERFACE</h3>
              <X onClick={onClose} style={{ cursor: 'pointer', color: theme.red }} />
            </div>

            {!downloadReady ? (
              <>
                <div style={{ fontFamily: 'monospace', color: theme.neon, marginBottom: '1rem' }}>
                  {`> ${status}`}
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '5px', marginTop: '1rem', opacity: 0.5 }}>
                  {Array.from({ length: 16 }).map((_, i) => (
                    <div key={i} style={{ height: '4px', background: i < (progress/100)*16 ? theme.neon : '#333' }} />
                  ))}
                </div>
              </>
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <CheckCircle size={48} color={theme.neon} style={{ margin: '0 auto 1rem', display: 'block' }} />
                <p style={{ textAlign: 'center', marginBottom: '2rem' }}>
                  Acceso concedido al núcleo del sistema. Selecciona tu terminal.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                  <button style={{
                    background: theme.neon, color: theme.abyss, border: 'none',
                    padding: '1rem 2rem', fontFamily: 'Orbitron', fontWeight: 'bold', cursor: 'pointer'
                  }}>
                    DESKTOP APP
                  </button>
                  <button style={{
                    background: 'transparent', border: `1px solid ${theme.neon}`, color: theme.neon,
                    padding: '1rem 2rem', fontFamily: 'Orbitron', fontWeight: 'bold', cursor: 'pointer'
                  }}>
                    MOBILE LINK
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// --- 3D SCENE COMPONENTS ---

const Tesseract = ({ position }: { position: [number, number, number] }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const outerRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.x = t * 0.2;
      meshRef.current.rotation.y = t * 0.3;
    }
    if (outerRef.current) {
      outerRef.current.rotation.z = -t * 0.1;
      outerRef.current.rotation.y = Math.sin(t * 0.5) * 0.2;
    }
  });

  return (
    <group position={position}>
      <group ref={outerRef}>
        <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
          <mesh>
            <boxGeometry args={[2.5, 2.5, 2.5]} />
            <meshBasicMaterial color={theme.neon} wireframe transparent opacity={0.1} />
          </mesh>
          <mesh ref={meshRef}>
            <octahedronGeometry args={[1.2, 0]} />
            <MeshDistortMaterial 
              color={theme.nebula} emissive={theme.neon} emissiveIntensity={0.5}
              distort={0.6} speed={2} roughness={0} metalness={0.9}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[3, 0.02, 16, 100]} />
            <meshBasicMaterial color={theme.gold} transparent opacity={0.3} />
          </mesh>
        </Float>
      </group>
    </group>
  );
};

const AuraBot = ({ scrollData }: { scrollData: any }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHover] = useState(false);
  const { viewport } = useThree();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const scrollOffset = scrollData.offset; // 0 to 1

    if (meshRef.current) {
      const targetScale = 1 + Math.sin(t * 2) * 0.1;
      meshRef.current.scale.setScalar(targetScale);
      
      const mouseX = (state.mouse.x * viewport.width) / 2;
      const mouseY = (state.mouse.y * viewport.height) / 2;
      
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, mouseX * 0.1 + 3.5, 0.1);
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, mouseY * 0.1, 0.1);
      
      const material = meshRef.current.material as THREE.MeshStandardMaterial;
      if (scrollOffset < 0.3) {
        material.color.lerp(new THREE.Color(theme.neon), 0.05);
      } else if (scrollOffset < 0.6) {
        material.color.lerp(new THREE.Color(theme.gold), 0.05);
      } else {
        material.color.lerp(new THREE.Color(theme.red), 0.05);
      }
    }
  });

  return (
    <Float speed={5} rotationIntensity={1} floatIntensity={2}>
      <mesh 
        ref={meshRef} position={[3, 0, 0]} 
        onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}
      >
        <sphereGeometry args={[0.5, 64, 64]} />
        <MeshDistortMaterial 
          distort={hovered ? 0.8 : 0.4} speed={hovered ? 5 : 2} 
          roughness={0.2} metalness={1}
        />
      </mesh>
      <pointLight position={[3, 0, 0]} intensity={2} color={theme.neon} distance={5} />
    </Float>
  );
};

const NeuralBackground = () => {
  const pointsRef = useRef<THREE.Points>(null);
  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.02;
      pointsRef.current.rotation.x = state.clock.getElapsedTime() * 0.01;
    }
  });
  return (
    <group>
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <Sparkles count={300} scale={12} size={3} speed={0.4} opacity={0.5} color={theme.nebula} />
      <Sparkles count={100} scale={10} size={5} speed={0.2} opacity={0.8} color={theme.neon} />
    </group>
  );
};

// --- DOM SECTIONS ---

const HeroSection = ({ onOpenDownload }: { onOpenDownload: () => void }) => {
  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: '10vw', position: 'relative' }}>
      <motion.div 
        initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 1 }}
      >
        <h3 style={{ color: theme.gold, fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '8px', height: '8px', background: theme.neon, borderRadius: '50%', boxShadow: `0 0 10px ${theme.neon}` }} />
          <ScrambleText text="SYSTEM STATUS: ONLINE" />
        </h3>
        <h1 style={{ fontSize: 'clamp(3rem, 8vw, 7rem)', lineHeight: 0.9, margin: 0, textShadow: `0 0 30px ${theme.nebula}` }}>
          AURA<br/>
          <span style={{ color: 'transparent', WebkitTextStroke: `2px ${theme.text}` }}>NEXUS</span>
        </h1>
        <p style={{ maxWidth: '500px', fontSize: '1.2rem', marginTop: '2rem', color: '#aaa', borderLeft: `2px solid ${theme.neon}`, paddingLeft: '1rem' }}>
          La interfaz sentiente que fusiona tu inteligencia de negocio con la inmensidad del dato.
        </p>
        
        <div style={{ marginTop: '3rem' }}>
          <button 
            onClick={onOpenDownload}
            style={{ 
              background: theme.neon, color: theme.abyss, border: 'none', 
              padding: '1rem 2rem', fontWeight: 900, fontSize: '1rem',
              clipPath: 'polygon(10% 0, 100% 0, 100% 70%, 90% 100%, 0 100%, 0 30%)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px',
              transition: 'transform 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <Download size={20} /> INICIAR NEURAL LINK
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const SolutionsSection = () => {
  const benefits = [
    { icon: <Zap size={32} color={theme.neon} />, title: "Cognición 24/7", text: "Procesamiento ininterrumpido. AURA-BOT aprende mientras tu equipo descansa." },
    { icon: <Brain size={32} color={theme.gold} />, title: "Aprendizaje Recursivo", text: "El sistema se reescribe a sí mismo para optimizar el ROI basándose en patrones pasados." },
    { icon: <Globe size={32} color={theme.red} />, title: "Omnicanalidad", text: "Integración nativa con CRM, ERP y ecosistemas sociales en tiempo real." }
  ];

  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      <div style={{ width: '80%', maxWidth: '1200px' }}>
        <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h2 style={{ fontSize: '3rem', color: theme.text, marginBottom: '3rem', textAlign: 'left' }}>
            ASISTENTES <span style={{ color: theme.neon }}>AUTÓNOMOS</span>
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            {benefits.map((item, index) => (
              <div key={index} className="glass-panel tech-border" style={{ padding: '2rem', borderRadius: '4px' }}>
                <div style={{ marginBottom: '1.5rem' }}>{item.icon}</div>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{item.title}</h3>
                <p style={{ color: '#ccc', lineHeight: '1.6' }}>{item.text}</p>
                <div style={{ marginTop: '1.5rem', height: '2px', background: `linear-gradient(90deg, ${theme.neon}, transparent)`, width: '50%' }} />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const AgentShowcase = () => {
  const agents = [
    { name: "THE STRATEGIST", role: "Sales & ROI", icon: <BarChart size={24} />, color: theme.gold },
    { name: "THE CREATOR", role: "Content & Design", icon: <Cpu size={24} />, color: theme.neon },
    { name: "THE GUARDIAN", role: "Security & Ethics", icon: <ShieldCheck size={24} />, color: theme.red },
  ];

  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.2)' }}>
      <div style={{ width: '90%', maxWidth: '1400px' }}>
        <motion.h2 
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
          style={{ fontSize: '4rem', textAlign: 'center', marginBottom: '4rem', textShadow: `0 0 20px ${theme.nebula}` }}
        >
          ARQUETIPOS DE <span style={{ color: theme.gold }}>AGENTES</span>
        </motion.h2>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap' }}>
          {agents.map((agent, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.2 }}
              className="glass-panel"
              style={{ 
                width: '300px', height: '400px', borderRadius: '20px', 
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                position: 'relative', overflow: 'hidden', border: `1px solid ${agent.color}`
              }}
            >
              <div style={{ 
                position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', 
                background: `radial-gradient(circle, ${agent.color}22 0%, transparent 70%)` 
              }} />
              
              <div style={{ 
                width: '100px', height: '100px', borderRadius: '50%', border: `2px solid ${agent.color}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem',
                boxShadow: `0 0 30px ${agent.color}44`, color: agent.color
              }}>
                {agent.icon}
              </div>
              
              <h3 style={{ fontSize: '1.5rem', color: agent.color }}>{agent.name}</h3>
              <p style={{ fontFamily: 'monospace', opacity: 0.7 }}>{`// ${agent.role}`}</p>
              
              <button style={{ 
                marginTop: '2rem', background: 'transparent', border: `1px solid ${agent.color}`, 
                color: agent.color, padding: '0.5rem 1.5rem', fontFamily: 'Orbitron', cursor: 'pointer' 
              }}>
                DEPLOY
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ArchitectProfile = () => {
  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ 
        display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '3rem', width: '80%', maxWidth: '1200px',
        background: 'rgba(5, 10, 20, 0.8)', padding: '3rem', border: `1px solid ${theme.glass}`,
        backdropFilter: 'blur(20px)', borderRadius: '10px'
      }}>
        
        {/* Left: ID Card */}
        <div style={{ borderRight: `1px solid ${theme.glass}`, paddingRight: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ width: '150px', height: '150px', background: '#111', borderRadius: '10px', overflow: 'hidden', position: 'relative', border: `1px solid ${theme.neon}` }}>
            <User size={150} color="#333" strokeWidth={0.5} style={{ position: 'absolute', bottom: -20, left: 0 }} />
            <div style={{ position: 'absolute', top: 10, right: 10 }}>
              <Lock size={16} color={theme.red} />
            </div>
            <div style={{ position: 'absolute', bottom: 0, width: '100%', background: theme.neon, color: 'black', fontSize: '0.7rem', textAlign: 'center', fontWeight: 'bold' }}>
              LVL 5 CLEARANCE
            </div>
          </div>
          
          <div>
            <h2 style={{ fontSize: '2rem', lineHeight: 1, marginBottom: '0.5rem' }}>CHRISTOPHER<br/>ORDOÑEZ</h2>
            <p style={{ color: theme.gold, fontFamily: 'monospace' }}>AI ARCHITECT & HEAD OF GROWTH</p>
          </div>

          <div style={{ marginTop: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', opacity: 0.6, marginBottom: '5px' }}>
              <span>ID:</span> <span>AX-992-B</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', opacity: 0.6 }}>
              <span>STATUS:</span> <span style={{ color: theme.neon }}>ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Right: Stats & Bio */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div>
            <h3 style={{ borderBottom: `1px solid ${theme.neon}`, paddingBottom: '10px', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Code size={20} /> MISSION PROFILE
            </h3>
            <p style={{ lineHeight: '1.6', color: '#ddd' }}>
              Arquitecto de soluciones especializado en diseñar ecosistemas de publicidad digital que generan crecimiento exponencial. 
              Pionero en la implementación de 'Embudos de Ventas Cualificadas' potenciados por Inteligencia Artificial.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '8px' }}>
              <h4 style={{ fontSize: '2.5rem', color: theme.neon, margin: 0 }}>+700%</h4>
              <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>PROMEDIO ROI</p>
            </div>
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '8px' }}>
              <h4 style={{ fontSize: '2.5rem', color: theme.gold, margin: 0 }}>7+</h4>
              <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>AÑOS DE EXPERIENCIA</p>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '1rem', marginBottom: '1rem', opacity: 0.8 }}>CORE STACK</h3>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {['Google Cloud AI', 'Microsoft Azure', 'Python', 'React', 'Three.js', 'LLM Engineering'].map(tag => (
                <span key={tag} style={{ 
                  background: 'rgba(255,255,255,0.05)', padding: '5px 15px', borderRadius: '20px', 
                  fontSize: '0.8rem', border: `1px solid ${theme.glass}` 
                }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <button style={{ 
            marginTop: 'auto', width: '100%', background: theme.text, color: theme.abyss, 
            padding: '1rem', fontWeight: 'bold', fontFamily: 'Orbitron', cursor: 'pointer',
            border: 'none', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px'
          }}>
            <Database size={18} /> INICIAR PROTOCOLO DE CONTACTO
          </button>
        </div>
      </div>
    </div>
  );
};

// --- NAVIGATION CONTROLLER ---

const OrbitalNav = ({ scrollTo }: { scrollTo: (idx: number) => void }) => {
  const [open, setOpen] = useState(false);
  const items = [
    { label: 'HOME', icon: <Cpu size={16} />, idx: 0 },
    { label: 'SOLUCIONES', icon: <Zap size={16} />, idx: 1 },
    { label: 'MUNDOS', icon: <Globe size={16} />, idx: 2 },
    { label: 'PERFIL', icon: <User size={16} />, idx: 3 }
  ];

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 100 }}>
      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 20 }}
            style={{ position: 'absolute', bottom: '80px', right: '0', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-end' }}
          >
            {items.map((item, i) => (
              <div 
                key={i} 
                onClick={() => { scrollTo(item.idx); setOpen(false); }}
                className="nav-item glass-panel" 
                style={{ 
                  padding: '10px 20px', borderRadius: '50px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '10px', color: theme.neon
                }}
              >
                <span className="nav-text" style={{ fontFamily: 'Orbitron', fontSize: '0.9rem' }}>{item.label}</span>
                {item.icon}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      
      <button 
        onClick={() => setOpen(!open)}
        style={{
          width: '60px', height: '60px', borderRadius: '50%', background: theme.glass,
          border: `2px solid ${open ? theme.neon : theme.text}`, color: 'white',
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          boxShadow: `0 0 20px ${open ? theme.neon : 'rgba(0,0,0,0.5)'}`, transition: 'all 0.3s'
        }}
      >
        {open ? <X /> : <Menu />}
      </button>
    </div>
  );
};

// --- MAIN APP COMPOSITION ---

const AppContent = ({ onOpenDownload }: { onOpenDownload: () => void }) => {
  const scroll = useScroll();
  
  // Expose scroll function to Nav
  const scrollTo = (index: number) => {
    scroll.el.scrollTo({ top: index * window.innerHeight, behavior: 'smooth' });
  };

  return (
    <>
      <Scroll>
        <NeuralBackground />
        <Tesseract position={[0, 0, 0]} />
        <AuraBot scrollData={scroll} />
      </Scroll>
      
      <Scroll html>
        <HeroSection onOpenDownload={onOpenDownload} />
        <SolutionsSection />
        <AgentShowcase />
        <ArchitectProfile />
        
        {/* Navigation lives inside Scroll HTML to access useScroll hook context indirectly via props if needed, 
            but here we pass the handler down from the parent component logic or render it here.
            Since OrbitalNav is fixed, rendering it here works perfectly. */}
        <OrbitalNav scrollTo={scrollTo} />
      </Scroll>
    </>
  );
};

const App = () => {
  const [downloadOpen, setDownloadOpen] = useState(false);

  return (
    <>
      <GlobalStyles />
      <Cursor />
      <DownloadInterface isOpen={downloadOpen} onClose={() => setDownloadOpen(false)} />
      
      <div style={{ width: '100vw', height: '100vh' }}>
        <Canvas shadows camera={{ position: [0, 0, 10], fov: 35 }}>
          <color attach="background" args={[theme.abyss]} />
          
          <EffectComposer enableNormalPass={false}>
            <Bloom luminanceThreshold={1} mipmapBlur intensity={1.5} />
            <Noise opacity={0.05} />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
            <ChromaticAberration offset={new THREE.Vector2(0.002, 0.002)} radialModulation={false} modulationOffset={0} blendFunction={BlendFunction.NORMAL} />
          </EffectComposer>

          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />

          <ScrollControls pages={4} damping={0.2}>
            <AppContent onOpenDownload={() => setDownloadOpen(true)} />
          </ScrollControls>
        </Canvas>
      </div>
      
      <div style={{ position: 'fixed', top: '2rem', left: '2rem', zIndex: 90, pointerEvents: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '10px', height: '10px', background: theme.neon, borderRadius: '50%', boxShadow: `0 0 10px ${theme.neon}` }} />
          <span style={{ fontFamily: 'Orbitron', fontSize: '0.8rem', letterSpacing: '2px' }}>AURA-NEXUS v2.0</span>
        </div>
      </div>
    </>
  );
};

// --- CURSOR ---
const Cursor = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [clicking, setClicking] = useState(false);
  useEffect(() => {
    const move = (e: MouseEvent) => setMousePosition({ x: e.clientX, y: e.clientY });
    const down = () => setClicking(true);
    const up = () => setClicking(false);
    window.addEventListener('mousemove', move);
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
    };
  }, []);
  return (
    <>
      <div className="cursor-follower" style={{ left: mousePosition.x, top: mousePosition.y, width: clicking ? '30px' : '50px', height: clicking ? '30px' : '50px', borderColor: clicking ? theme.neon : theme.gold }} />
      <div className="cursor-dot" style={{ left: mousePosition.x, top: mousePosition.y }} />
    </>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);