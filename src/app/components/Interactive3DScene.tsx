import React, { useState, useEffect, useRef } from 'react';

interface Interactive3DSceneProps {
  className?: string;
  variant?: 'floating-orbs' | 'spinning-logo' | 'particle-system';
}

export function Interactive3DScene({ className = "", variant = 'floating-orbs' }: Interactive3DSceneProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();
  const timeRef = useRef(0);

  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        setMousePosition({ x: x * 100, y: y * 100 });
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', updateMousePosition);
      return () => container.removeEventListener('mousemove', updateMousePosition);
    }
  }, []);

  // Animation loop for continuous movement
  useEffect(() => {
    const animate = () => {
      timeRef.current += 0.016; // ~60fps
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const FloatingOrbs = () => (
    <>
      {/* Main Interactive Orb */}
      <div 
        className="absolute w-32 h-32 rounded-full opacity-80 transition-all duration-1000 ease-out"
        style={{
          background: 'radial-gradient(circle, rgba(0, 212, 230, 0.6) 0%, rgba(0, 188, 212, 0.4) 40%, transparent 70%)',
          transform: `translate3d(${50 + mousePosition.x * 0.3}%, ${30 + mousePosition.y * 0.2}%, 0) scale(${isHovered ? 1.2 : 1})`,
          filter: 'blur(8px)',
          boxShadow: '0 0 80px rgba(0, 212, 230, 0.4), inset 0 0 40px rgba(255, 255, 255, 0.3)'
        }}
      />
      
      {/* Secondary Orbs */}
      <div 
        className="absolute w-24 h-24 rounded-full opacity-60 transition-transform duration-700"
        style={{
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.5) 0%, rgba(37, 99, 235, 0.3) 50%, transparent 80%)',
          transform: `translate3d(${20 - mousePosition.x * 0.2}%, ${60 - mousePosition.y * 0.15}%, 0) rotate(${timeRef.current * 20}deg)`,
          filter: 'blur(6px)',
          boxShadow: '0 0 60px rgba(59, 130, 246, 0.3)'
        }}
      />
      
      <div 
        className="absolute w-20 h-20 rounded-full opacity-50 transition-transform duration-500"
        style={{
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, rgba(124, 58, 237, 0.2) 60%, transparent 90%)',
          transform: `translate3d(${70 + mousePosition.x * 0.1}%, ${70 + mousePosition.y * 0.1}%, 0) rotate(${-timeRef.current * 15}deg)`,
          filter: 'blur(4px)',
          boxShadow: '0 0 50px rgba(139, 92, 246, 0.2)'
        }}
      />

      {/* Floating Particles */}
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 rounded-full opacity-70"
          style={{
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, transparent 70%)',
            transform: `translate3d(${15 + (i * 12) + Math.sin(timeRef.current + i) * 10}%, ${25 + (i * 8) + Math.cos(timeRef.current * 0.8 + i) * 15}%, 0)`,
            filter: 'blur(0.5px)',
            boxShadow: '0 0 10px rgba(255, 255, 255, 0.5)',
            animationDelay: `${i * 0.2}s`
          }}
        />
      ))}
    </>
  );

  const SpinningLogo = () => (
    <>
      {/* Central Rotating Element */}
      <div 
        className="absolute w-40 h-40 rounded-full border-2 border-cyan-400/30 transition-all duration-1000"
        style={{
          left: '50%',
          top: '50%',
          transform: `translate(-50%, -50%) rotate(${timeRef.current * 30}deg) scale(${isHovered ? 1.3 : 1})`,
          background: 'conic-gradient(from 0deg, transparent, rgba(0, 212, 230, 0.2), transparent, rgba(59, 130, 246, 0.15), transparent)',
          filter: 'blur(2px)',
          boxShadow: 'inset 0 0 40px rgba(0, 212, 230, 0.3), 0 0 80px rgba(0, 212, 230, 0.2)'
        }}
      />
      
      {/* Inner Ring */}
      <div 
        className="absolute w-24 h-24 rounded-full border border-blue-400/40"
        style={{
          left: '50%',
          top: '50%',
          transform: `translate(-50%, -50%) rotate(${-timeRef.current * 45}deg)`,
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)',
          filter: 'blur(1px)'
        }}
      />

      {/* Orbiting Elements */}
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-4 h-4 rounded-full"
          style={{
            background: `radial-gradient(circle, ${
              i === 0 ? 'rgba(0, 212, 230, 0.8)' : 
              i === 1 ? 'rgba(59, 130, 246, 0.7)' : 
              'rgba(139, 92, 246, 0.6)'
            } 0%, transparent 70%)`,
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) rotate(${timeRef.current * 60 + i * 120}deg) translateX(80px) rotate(${-timeRef.current * 60}deg)`,
            filter: 'blur(1px)',
            boxShadow: `0 0 20px ${
              i === 0 ? 'rgba(0, 212, 230, 0.4)' : 
              i === 1 ? 'rgba(59, 130, 246, 0.3)' : 
              'rgba(139, 92, 246, 0.3)'
            }`
          }}
        />
      ))}
    </>
  );

  const ParticleSystem = () => (
    <>
      {/* Central Energy Core */}
      <div 
        className="absolute w-16 h-16 rounded-full transition-all duration-700"
        style={{
          left: '50%',
          top: '50%',
          transform: `translate(-50%, -50%) scale(${isHovered ? 1.5 : 1})`,
          background: 'radial-gradient(circle, rgba(0, 212, 230, 0.9) 0%, rgba(0, 212, 230, 0.3) 40%, transparent 70%)',
          filter: 'blur(4px)',
          boxShadow: '0 0 60px rgba(0, 212, 230, 0.6), inset 0 0 20px rgba(255, 255, 255, 0.4)'
        }}
      />

      {/* Particle Field */}
      {Array.from({ length: 20 }).map((_, i) => {
        const angle = (i / 20) * Math.PI * 2;
        const radius = 60 + Math.sin(timeRef.current * 2 + i) * 20;
        const x = 50 + Math.cos(angle + timeRef.current * 0.5) * (radius + mousePosition.x * 0.1);
        const y = 50 + Math.sin(angle + timeRef.current * 0.5) * (radius + mousePosition.y * 0.1);
        
        return (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full opacity-80"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              background: `radial-gradient(circle, ${
                i % 3 === 0 ? 'rgba(0, 212, 230, 0.9)' : 
                i % 3 === 1 ? 'rgba(59, 130, 246, 0.8)' : 
                'rgba(139, 92, 246, 0.7)'
              } 0%, transparent 70%)`,
              transform: `translate(-50%, -50%) scale(${0.5 + Math.sin(timeRef.current * 3 + i) * 0.5})`,
              filter: 'blur(0.5px)',
              boxShadow: `0 0 8px ${
                i % 3 === 0 ? 'rgba(0, 212, 230, 0.6)' : 
                i % 3 === 1 ? 'rgba(59, 130, 246, 0.5)' : 
                'rgba(139, 92, 246, 0.4)'
              }`
            }}
          />
        );
      })}

      {/* Energy Waves */}
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full border opacity-30"
          style={{
            left: '50%',
            top: '50%',
            width: `${100 + i * 40}px`,
            height: `${100 + i * 40}px`,
            transform: `translate(-50%, -50%) scale(${1 + Math.sin(timeRef.current * 2 - i * 0.5) * 0.2})`,
            borderColor: 'rgba(0, 212, 230, 0.3)',
            borderWidth: '1px',
            filter: 'blur(1px)',
            animationDelay: `${i * 0.3}s`
          }}
        />
      ))}
    </>
  );

  const renderScene = () => {
    switch (variant) {
      case 'spinning-logo':
        return <SpinningLogo />;
      case 'particle-system':
        return <ParticleSystem />;
      default:
        return <FloatingOrbs />;
    }
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-full h-96 overflow-hidden rounded-2xl cursor-pointer ${className}`}
      style={{
        background: 'radial-gradient(circle at 30% 40%, rgba(0, 212, 230, 0.05) 0%, transparent 50%), radial-gradient(circle at 70% 60%, rgba(59, 130, 246, 0.03) 0%, transparent 50%)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 10px 30px rgba(0, 0, 0, 0.1)'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {renderScene()}
      
      {/* Interactive Feedback */}
      <div 
        className="absolute inset-0 rounded-2xl transition-all duration-500 pointer-events-none"
        style={{
          background: isHovered 
            ? 'radial-gradient(circle at 50% 50%, rgba(0, 212, 230, 0.08) 0%, transparent 60%)'
            : 'transparent',
          boxShadow: isHovered 
            ? 'inset 0 0 50px rgba(0, 212, 230, 0.1), 0 0 30px rgba(0, 212, 230, 0.15)'
            : 'none'
        }}
      />
      
      {/* Overlay Text (Optional) */}
      <div className="absolute bottom-4 left-4 text-white/70 text-sm font-medium">
        Interactive 3D Experience
      </div>
    </div>
  );
}