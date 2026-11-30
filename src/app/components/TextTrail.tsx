import { useRef, useEffect } from 'react';

interface TextTrailProps {
  text: string;
  className?: string;
  trailLength?: number;
  trailSpeed?: number;
}

interface TrailPoint {
  x: number;
  y: number;
  opacity: number;
  element: HTMLSpanElement;
}

export function TextTrail({ 
  text, 
  className = "", 
  trailLength = 6, 
  trailSpeed = 16 // 60fps = ~16ms
}: TextTrailProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trailContainerRef = useRef<HTMLDivElement>(null);
  const trailPointsRef = useRef<TrailPoint[]>([]);
  const mousePositionRef = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number>();
  const isMouseOverRef = useRef(false);
  const lastUpdateTimeRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    const trailContainer = trailContainerRef.current;
    
    if (!container || !trailContainer) return;

    // Create trail elements once
    const createTrailElements = () => {
      trailPointsRef.current = [];
      trailContainer.innerHTML = '';
      
      for (let i = 0; i < trailLength; i++) {
        const element = document.createElement('span');
        element.textContent = text;
        element.className = 'absolute whitespace-nowrap select-none pointer-events-none text-trail-ghost';
        element.style.opacity = '0';
        element.style.transform = 'translate(-50%, -50%) scale(0.8)';
        element.style.fontSize = 'inherit';
        element.style.fontWeight = 'inherit';
        element.style.zIndex = (trailLength - i).toString();
        trailContainer.appendChild(element);
        
        trailPointsRef.current.push({
          x: 0,
          y: 0,
          opacity: 0,
          element
        });
      }
    };

    createTrailElements();

    const handleMouseMove = (e: MouseEvent) => {
      if (!container || !trailContainer) return;
      
      const containerRect = container.getBoundingClientRect();
      const trailRect = trailContainer.getBoundingClientRect();
      
      // Position relative to trail container for proper trail placement
      mousePositionRef.current = {
        x: e.clientX - trailRect.left,
        y: e.clientY - trailRect.top
      };
    };

    const handleMouseEnter = () => {
      isMouseOverRef.current = true;
      startAnimation();
    };

    const handleMouseLeave = () => {
      isMouseOverRef.current = false;
      // Fade out trail
      trailPointsRef.current.forEach((point, index) => {
        setTimeout(() => {
          point.element.style.opacity = '0';
        }, index * 50);
      });
    };

    const updateTrail = (currentTime: number) => {
      if (currentTime - lastUpdateTimeRef.current < trailSpeed) {
        if (isMouseOverRef.current) {
          animationFrameRef.current = requestAnimationFrame(updateTrail);
        }
        return;
      }
      
      lastUpdateTimeRef.current = currentTime;

      // Shift trail points with smoother opacity fade
      for (let i = trailPointsRef.current.length - 1; i > 0; i--) {
        trailPointsRef.current[i].x = trailPointsRef.current[i - 1].x;
        trailPointsRef.current[i].y = trailPointsRef.current[i - 1].y;
        trailPointsRef.current[i].opacity = trailPointsRef.current[i - 1].opacity * 0.88; // Smoother fade
      }

      // Add new point at current mouse position with higher initial opacity
      if (trailPointsRef.current.length > 0) {
        trailPointsRef.current[0].x = mousePositionRef.current.x;
        trailPointsRef.current[0].y = mousePositionRef.current.y;
        trailPointsRef.current[0].opacity = isMouseOverRef.current ? 0.95 : 0; // Higher opacity for more glow
      }

      // Update DOM elements efficiently with enhanced glow
      trailPointsRef.current.forEach((point, index) => {
        const scale = 0.75 + point.opacity * 0.25;
        const hue = 220 + index * 20;
        const sat = 80 + point.opacity * 15;
        const light = 55 + point.opacity * 25;
        const blur = (1 - point.opacity) * 4 + 1.5; // More blur for softer effect

        point.element.style.left = `${point.x}px`;
        point.element.style.top = `${point.y}px`;
        point.element.style.opacity = (point.opacity * 0.85).toString(); // Higher opacity
        point.element.style.transform = `translate(-50%, -50%) scale(${scale})`;
        point.element.style.background = `linear-gradient(135deg, hsl(${hue}, ${sat}%, ${light}%), hsl(${hue + 30}, ${sat + 10}%, ${light + 10}%))`;
        point.element.style.webkitBackgroundClip = 'text';
        point.element.style.webkitTextFillColor = 'transparent';
        point.element.style.backgroundClip = 'text';
        point.element.style.filter = `blur(${blur}px) brightness(1.2)`; // Always blur with brightness
      });

      if (isMouseOverRef.current) {
        animationFrameRef.current = requestAnimationFrame(updateTrail);
      }
    };

    const startAnimation = () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      animationFrameRef.current = requestAnimationFrame(updateTrail);
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseenter', handleMouseEnter);
    container.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseenter', handleMouseEnter);
      container.removeEventListener('mouseleave', handleMouseLeave);
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [text, trailLength, trailSpeed]);

  return (
    <div className={`relative ${className}`} style={{ padding: '3rem 4rem' }}>
      {/* Expanded trail container - allows trail to extend well beyond text boundaries */}
      <div 
        ref={trailContainerRef}
        className="absolute pointer-events-none z-10 text-trail-container"
        style={{
          top: 0,
          left: 0,
          right: 0, 
          bottom: 0,
          overflow: 'visible'
        }}
      />
      
      {/* Container for text and mouse tracking - centered within expanded area */}
      <div 
        ref={containerRef} 
        className="relative group inline-block"
        style={{ 
          position: 'relative',
          zIndex: 20
        }}
      >
        {/* Main text with enhanced gradient */}
        <span 
          className="relative z-20 select-none text-trail-main"
          style={{
            background: 'linear-gradient(135deg, #1e40af 0%, #7c3aed 35%, #059669 70%, #dc2626 100%)',
            backgroundSize: '300% 300%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            animation: 'gradientShift 3s ease-in-out infinite'
          }}
        >
          {text}
        </span>
        
        {/* Enhanced glow effect */}
        <div 
          className="absolute pointer-events-none transition-opacity duration-500 opacity-0 group-hover:opacity-100 z-0"
          style={{
            top: '50%',
            left: '50%',
            width: '400%',
            height: '400%',
            transform: 'translate(-50%, -50%)',
            background: 'radial-gradient(ellipse at center, rgba(59, 130, 246, 0.25) 0%, rgba(124, 58, 237, 0.18) 30%, rgba(8, 145, 178, 0.12) 60%, transparent 85%)',
            filter: 'blur(40px)'
          }}
        />
      </div>
    </div>
  );
}