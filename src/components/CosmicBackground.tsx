import { useEffect, useRef } from 'react';

const CosmicBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      particles.forEach((p) => {
        if (p.x > width) p.x = Math.random() * width;
        if (p.y > height) p.y = Math.random() * height;
      });
    };
    window.addEventListener('resize', resize);

    // Mouse interaction
    let mouse = { x: -1000, y: -1000 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseout', handleMouseLeave);

    // Professional colors: Mostly black/grey with occasional red
    const nodeColors = [
      '#000000', // Black
      '#000000', // Black (more weight)
      '#333333', // Dark Grey
      '#666666', // Medium Grey
      '#FF2A2A', // Vibrant Red (less frequent)
    ];

    // Particles — bright nodes
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
    }> = [];
    const isSmall = window.innerWidth < 768;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const numParticles = isSmall ? 35 : 65;

    for (let i = 0; i < numParticles; i++) {
      const color = nodeColors[Math.floor(Math.random() * nodeColors.length)];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        radius: Math.random() * 2 + 0.8,
        color,
      });
    }

    let animationFrame: number;

    const animate = () => {
      // Light base
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        // Bounce off edges
        if (p.x < 0) { p.x = 0; p.vx *= -1; }
        if (p.x > width) { p.x = width; p.vx *= -1; }
        if (p.y < 0) { p.y = 0; p.vy *= -1; }
        if (p.y > height) { p.y = height; p.vy *= -1; }

        // Mouse interaction: gentle push
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 110 && dist > 0) {
          const force = (110 - dist) / 110;
          p.x -= (dx / dist) * force * 0.6;
          p.y -= (dy / dist) * force * 0.6;
        }

        // Connect with other nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx2 = p.x - p2.x;
          const dy2 = p.y - p2.y;
          const d2sq = dx2 * dx2 + dy2 * dy2;
          if (d2sq < 14400) {
            const dist2 = Math.sqrt(d2sq);
            ctx.globalAlpha = 0.22 - (dist2 / 120) * 0.22;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        ctx.globalAlpha = 1;
        // Glow effect
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Draw the solid node
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        // Connect with mouse — use the particle's color!
        if (dist < 160 && dist > 0) {
          const alpha = 0.4 - (dist / 160) * 0.4;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.2;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
          ctx.restore();
        }
      }

      if (!reduceMotion) animationFrame = requestAnimationFrame(animate);
    };

    // Pause the loop while the tab is hidden
    const onVisibility = () => {
      cancelAnimationFrame(animationFrame);
      if (!document.hidden) animate();
    };
    document.addEventListener('visibilitychange', onVisibility);

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseout', handleMouseLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full min-h-dvh w-full min-w-full bg-white"
    />
  );
};

export default CosmicBackground;
