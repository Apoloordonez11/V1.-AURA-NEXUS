import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { 
  ScrollControls, 
  Scroll, 
  useScroll, 
  Float, 
  Stars, 
  MeshDistortMaterial, 
  Text as Text3D,
  Html,
  Trail,
  Sparkles
} from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { motion, AnimatePresence, useSpring, useMotionValue } from 'framer-motion';
import { Move, Brain, ShieldCheck, Zap, Globe, Cpu, ChevronRight, Menu, X } from 'lucide-react';
import * as THREE from 'three';

// --- STYLES & ASSETS ---

const theme = {
  abyss: '#050a14',
  nebula: '#4c1d95',
  neon: '#39ff14',
  gold: '#ffd700',
  text: '#ffffff',
  glass: 'rgba(255, 255, 255, 0.05)'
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
      overflow: hidden; /* Handle scroll via R3F ScrollControls */
      width: 100vw;
      height: 100vh;
      cursor: none; /* Custom cursor */
    }

    h1, h2, h3 {
      font-family: 'Orbitron', sans-serif;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    .glitch-effect {
      position: relative;
    }
    
    .glass-panel {
      background: ${theme.glass};
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255,255,255,0.1);
      box-shadow: 0 4px 30px rgba(0,0,0,0.1);
    }

    ::selection {
      background: ${theme.neon};
      color: ${theme.abyss};
    }
    
    .cursor-follower {
      pointer-events: none;
      position: fixed;
      top: 0;
      left: 0;
      width: 40px;
      height: 40px;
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
      top: 0;
      left: 0;
      width: 8px;
      height: 8px;
      background: ${theme.gold};
      border-radius: 50%;
      transform: translate(-50%, -50%);
      z-index: 10000;
    }

    .nav-item:hover .nav-text {
      opacity: 1;
      transform: translateX(10px);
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
      setDisplay(
        text
          .split("")
          .map((letter, index) => {
            if (index < iteration) return text[index];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );
      if (iteration >= text.length) clearInterval(interval);
      iteration += 1 / 3;
    }, 30);
    return () => clearInterval(interval);
  }, [text, trigger]);

  return <span className={className}>{display}</span>;
};

// --- 3D COMPONENTS ---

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
          {/* Core Wireframe */}
          <mesh>
            <boxGeometry args={[2.5, 2.5, 2.5]} />
            <meshBasicMaterial color={theme.neon} wireframe transparent opacity={0.1} />
          </mesh>
          {/* Inner Liquid Core */}
          <mesh ref={meshRef}>
            <octahedronGeometry args={[1.2, 0]} />
            <MeshDistortMaterial 
              color={theme.nebula} 
              emissive={theme.neon}
              emissiveIntensity={0.5}
              distort={0.6} 
              speed={2} 
              roughness={0}
              metalness={0.9}
            />
          </mesh>
          {/* Orbital Rings */}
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
      // Polymorphic behavior based on scroll
      // Top: Sphere (Potential)
      // Middle: Cube (Structure/SaaS)
      // Bottom: Fluid (Creativity)
      
      const targetScale = 1 + Math.sin(t * 2) * 0.1;
      meshRef.current.scale.setScalar(targetScale);
      
      // Follow subtle mouse movement in 3D space
      const mouseX = (state.mouse.x * viewport.width) / 2;
      const mouseY = (state.mouse.y * viewport.height) / 2;
      
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, mouseX * 0.2 + 3, 0.1);
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, mouseY * 0.2, 0.1);
      
      // Color shift
      const material = meshRef.current.material as THREE.MeshStandardMaterial;
      if (scrollOffset < 0.3) {
        material.color.lerp(new THREE.Color(theme.gold), 0.05);
        material.emissive.lerp(new THREE.Color(theme.nebula), 0.05);
      } else if (scrollOffset < 0.6) {
        material.color.lerp(new THREE.Color(theme.neon), 0.05);
        material.emissive.lerp(new THREE.Color(theme.abyss), 0.05);
      } else {
        material.color.lerp(new THREE.Color('#ff0055'), 0.05); // Creative Red
      }
    }
  });

  return (
    <Float speed={5} rotationIntensity={1} floatIntensity={2}>
      <mesh 
        ref={meshRef} 
        position={[3, 0, 0]} 
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
      >
        <sphereGeometry args={[0.6, 64, 64]} />
        <MeshDistortMaterial 
          distort={hovered ? 0.8 : 0.3} 
          speed={hovered ? 4 : 2} 
          roughness={0.2}
          metalness={1}
        />
      </mesh>
      {/* Aura Glow */}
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
      <Sparkles count={500} scale={12} size={4} speed={0.4} opacity={0.5} color={theme.nebula} />
      <Sparkles count={200} scale={10} size={6} speed={0.2} opacity={0.8} color={theme.neon} />
    </group>
  );
};

// --- DOM SECTIONS ---

const HeroSection = () => {
  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: '10vw', position: 'relative' }}>
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        <h3 style={{ color: theme.gold, fontSize: '1.2rem', marginBottom: '1rem' }}>
          <ScrambleText text="SYSTEM STATUS: ONLINE" />
        </h3>
        <h1 style={{ fontSize: '6rem', lineHeight: 0.9, margin: 0, textShadow: `0 0 20px ${theme.nebula}` }}>
          AURA<br/>
          <span style={{ color: 'transparent', WebkitTextStroke: `2px ${theme.text}` }}>NEXUS</span>
        </h1>
        <p style={{ maxWidth: '500px', fontSize: '1.2rem', marginTop: '2rem', color: '#aaa' }}>
          El nexo entre la inteligencia universal y tu éxito empresarial. 
          Experimenta la simbiosis digital.
        </p>
        
        <div style={{ marginTop: '3rem', display: 'flex', gap: '2rem' }}>
          <button style={{ 
            background: theme.neon, 
            color: theme.abyss, 
            border: 'none', 
            padding: '1rem 2rem', 
            fontWeight: 900, 
            fontSize: '1rem',
            clipPath: 'polygon(10% 0, 100% 0, 100% 70%, 90% 100%, 0 100%, 0 30%)',
            cursor: 'pointer'
          }}>
            INICIAR NEURAL LINK
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const SolutionsSection = () => {
  const [mode, setMode] = useState<'saas' | 'consulting'>('saas');
  
  const handleMouseMove = (e: React.MouseEvent) => {
    const width = window.innerWidth;
    if (e.clientX < width / 2) setMode('saas');
    else setMode('consulting');
  };

  return (
    <div 
      onMouseMove={handleMouseMove}
      style={{ 
        height: '100vh', 
        width: '100vw', 
        display: 'flex', 
        position: 'relative',
        background: `linear-gradient(90deg, ${theme.abyss} 0%, rgba(76, 29, 149, 0.2) 100%)`
      }}
    >
      <div style={{
        position: 'absolute',
        top: 0, left: 0, width: '50%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: mode === 'saas' ? 'rgba(57, 255, 20, 0.05)' : 'transparent',
        borderRight: '1px solid rgba(255,255,255,0.1)',
        transition: 'all 0.5s ease'
      }}>
        <div style={{ padding: '4rem', opacity: mode === 'saas' ? 1 : 0.3, transform: mode === 'saas' ? 'scale(1.05)' : 'scale(1)', transition: 'all 0.5s' }}>
          <Cpu size={64} color={theme.neon} />
          <h2 style={{ fontSize: '3rem', color: theme.neon }}>SaaS CORE</h2>
          <p>Arquitectura de datos autónoma. Dashboards predictivos impulsados por AURA-BOT.</p>
          <ul style={{ listStyle: 'none', padding: 0, marginTop: '2rem' }}>
             {['Data Mining', 'Predictive AI', 'Auto-Scaling'].map(item => (
               <li key={item} style={{ borderBottom: `1px solid ${theme.neon}`, padding: '10px 0', fontFamily: 'Orbitron' }}>+ {item}</li>
             ))}
          </ul>
        </div>
      </div>

      <div style={{
        position: 'absolute',
        top: 0, right: 0, width: '50%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: mode === 'consulting' ? 'rgba(255, 215, 0, 0.05)' : 'transparent',
        transition: 'all 0.5s ease'
      }}>
        <div style={{ padding: '4rem', opacity: mode === 'consulting' ? 1 : 0.3, transform: mode === 'consulting' ? 'scale(1.05)' : 'scale(1)', transition: 'all 0.5s' }}>
          <Brain size={64} color={theme.gold} />
          <h2 style={{ fontSize: '3rem', color: theme.gold }}>CONSULTORÍA ÉTICA</h2>
          <p>Estrategia humana aumentada. Elevamos el potencial de tu equipo con sabiduría artificial.</p>
           <ul style={{ listStyle: 'none', padding: 0, marginTop: '2rem' }}>
             {['Human-AI Hybrid', 'Ethical Guidelines', 'Legacy Upgrade'].map(item => (
               <li key={item} style={{ borderBottom: `1px solid ${theme.gold}`, padding: '10px 0', fontFamily: 'Orbitron' }}>+ {item}</li>
             ))}
          </ul>
        </div>
      </div>
      
      {/* Central Splitter */}
      <div style={{
        position: 'absolute', left: '50%', top: '10%', bottom: '10%', width: '1px', background: 'rgba(255,255,255,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <div style={{ background: theme.abyss, padding: '10px', border: '1px solid white' }}>VS</div>
      </div>
    </div>
  );
};

const ExperiencePortal = () => {
  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
       <motion.div 
         initial={{ scale: 0.8, opacity: 0 }}
         whileInView={{ scale: 1, opacity: 1 }}
         style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}
       >
         <h2 style={{ fontSize: '4rem', marginBottom: '2rem' }}>EXTEND <span style={{ color: theme.nebula }}>REALITY</span></h2>
         <div className="glass-panel" style={{ padding: '3rem', borderRadius: '20px', maxWidth: '600px', margin: '0 auto' }}>
            <Globe size={48} style={{ marginBottom: '1rem' }} />
            <p>El monitor es una barrera que vamos a romper. Escanea para liberar el Tesseracto en tu habitación.</p>
            <div style={{ 
              width: '200px', 
              height: '200px', 
              background: 'white', 
              margin: '2rem auto', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}>
              {/* Fake QR */}
              <div style={{ width: '180px', height: '180px', background: 'black' }}>
                 <div style={{ color: 'white', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>
                   [ AR PORTAL LINK ]
                 </div>
              </div>
            </div>
            <button style={{ 
              background: 'transparent', 
              border: `1px solid ${theme.text}`, 
              color: theme.text, 
              padding: '1rem 3rem',
              cursor: 'pointer',
              fontFamily: 'Orbitron'
            }}>
              ACTIVAR WEBCAM
            </button>
         </div>
       </motion.div>
    </div>
  );
};

// --- NAVIGATION & UI OVERLAYS ---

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
      <div 
        className="cursor-follower" 
        style={{ 
          left: mousePosition.x, 
          top: mousePosition.y,
          width: clicking ? '30px' : '50px',
          height: clicking ? '30px' : '50px',
          borderColor: clicking ? theme.neon : theme.gold
        }} 
      />
      <div 
        className="cursor-dot" 
        style={{ left: mousePosition.x, top: mousePosition.y }} 
      />
    </>
  );
};

const OrbitalNav = () => {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 100 }}>
      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            style={{ position: 'absolute', bottom: '80px', right: '0', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-end' }}
          >
            {[
              { label: 'SOLUCIONES', icon: <Zap size={16} /> },
              { label: 'MUNDOS', icon: <Globe size={16} /> },
              { label: 'CONTACTO', icon: <Move size={16} /> }
            ].map((item, i) => (
              <div key={i} className="nav-item glass-panel" style={{ 
                padding: '10px 20px', 
                borderRadius: '50px', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: theme.neon
              }}>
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
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: theme.glass,
          border: `2px solid ${open ? theme.neon : theme.text}`,
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: `0 0 20px ${open ? theme.neon : 'rgba(0,0,0,0.5)'}`,
          transition: 'all 0.3s'
        }}
      >
        {open ? <X /> : <Menu />}
      </button>
    </div>
  );
};

// --- MAIN APP COMPOSITION ---

const AppContent = () => {
  const scrollData = useScroll();

  return (
    <>
      {/* 3D SCENE CONTENT */}
      <Scroll>
        <NeuralBackground />
        <Tesseract position={[0, 0, 0]} />
        <AuraBot scrollData={scrollData} />
      </Scroll>
      
      {/* HTML CONTENT LAYERS */}
      <Scroll html>
        <HeroSection />
        <SolutionsSection />
        <ExperiencePortal />
      </Scroll>
    </>
  );
};

const App = () => {
  return (
    <>
      <GlobalStyles />
      <Cursor />
      
      <div style={{ width: '100vw', height: '100vh' }}>
        <Canvas shadows camera={{ position: [0, 0, 10], fov: 35 }}>
          <color attach="background" args={[theme.abyss]} />
          
          {/* Post Processing */}
          <EffectComposer disableNormalPass>
            <Bloom luminanceThreshold={1} mipmapBlur intensity={1.5} />
            <Noise opacity={0.05} />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
            <ChromaticAberration offset={new THREE.Vector2(0.002, 0.002)} radialModulation={false} modulationOffset={0} blendFunction={BlendFunction.NORMAL} />
          </EffectComposer>

          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />

          {/* Scroll System */}
          <ScrollControls pages={3} damping={0.1}>
            <AppContent />
          </ScrollControls>
        </Canvas>
      </div>

      <OrbitalNav />
      
      {/* Fixed Branding Overlay */}
      <div style={{ position: 'fixed', top: '2rem', left: '2rem', zIndex: 90, pointerEvents: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '10px', height: '10px', background: theme.neon, borderRadius: '50%', boxShadow: `0 0 10px ${theme.neon}` }} />
          <span style={{ fontFamily: 'Orbitron', fontSize: '0.8rem', letterSpacing: '2px' }}>AURA-NEXUS v1.0</span>
        </div>
      </div>
    </>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);