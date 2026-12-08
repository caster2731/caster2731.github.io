'use client';

import { useEffect, useRef } from 'react';

const fullTurn = Math.PI * 2;
const particles = Array.from({ length: 62 }, (_, index) => ({
  angle: (index * 2.39996) % fullTurn,
  radius: 0.27 + ((index * 37) % 83) / 320,
  speed: 0.067 + (index % 8) * 0.015,
  size: index % 9 === 0 ? 1.65 : 0.9,
  bright: index % 9 === 0,
}));

export default function Orbit({ motionEnabled }) {
  const sceneRef = useRef(null);
  const artRef = useRef(null);
  const canvasRef = useRef(null);
  const pulse = useRef(-Infinity);

  useEffect(() => {
    const scene = sceneRef.current;
    const art = artRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    const hero = scene.closest('.hero');
    const pointer = { x: 0, y: 0 };
    let x = 0;
    let y = 0;
    let width = 0;
    let height = 0;
    let phase = 0;
    let lastTime = 0;
    let frame = 0;
    let visible = false;

    function draw(time) {
      const elapsed = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;
      phase += elapsed;
      const smoothing = 1 - Math.exp(-elapsed * 8);
      x += (pointer.x - x) * smoothing;
      y += (pointer.y - y) * smoothing;

      const age = (time - pulse.current) / 1000;
      const burst = age >= 0 && age < 1.55 ? Math.sin((age / 1.55) * Math.PI) : 0;
      const tilt = Math.sin(phase * 0.55) * 1.3 + x * 4;
      const scale = 1 + burst * 0.026;
      art.style.transform = 'translate3d(' + (x * 22) + 'px,' + (y * 16) + 'px,0) rotate(' + tilt + 'deg) scale(' + scale + ')';

      context.clearRect(0, 0, width, height);
      const diameter = Math.min(width, height);
      const centerX = width / 2 + x * 26;
      const centerY = height / 2 + y * 19;

      context.save();
      context.translate(centerX, centerY);
      context.rotate((-29 + tilt) * Math.PI / 180);
      context.lineWidth = 1;

      for (let ring = 0; ring < 3; ring += 1) {
        const radius = diameter * (0.44 + ring * 0.044 + burst * 0.025);
        const angle = phase * (ring % 2 === 0 ? 0.16 : -0.12) + ring * 2.15;
        context.beginPath();
        context.ellipse(0, 0, radius, radius * 0.62, 0, angle, angle + Math.PI * 1.31);
        context.strokeStyle = ring === 0 ? 'rgba(193, 172, 255, 0.22)' : 'rgba(182, 160, 239, 0.14)';
        context.stroke();
      }

      for (const particle of particles) {
        const angle = particle.angle + phase * particle.speed;
        const radius = diameter * (particle.radius + burst * 0.07);
        const dotX = Math.cos(angle) * radius;
        const dotY = Math.sin(angle) * radius * 0.76;
        const opacity = 0.16 + (Math.sin(angle * 3 + phase) + 1) * 0.19 + burst * 0.34;
        context.fillStyle = particle.bright ? 'rgba(221, 255, 88,' + opacity + ')' : 'rgba(205, 193, 255,' + opacity + ')';
        context.beginPath();
        context.arc(dotX, dotY, particle.size + burst * 0.75, 0, fullTurn);
        context.fill();
      }

      if (burst > 0) {
        const radius = diameter * (0.24 + age * 0.235);
        context.beginPath();
        context.ellipse(0, 0, radius, radius * 0.66, 0, 0, fullTurn);
        context.strokeStyle = 'rgba(228, 255, 120,' + burst * 0.8 + ')';
        context.lineWidth = 1 + burst * 1.6;
        context.stroke();
      }

      context.restore();
    }

    function tick(time) {
      draw(time);
      frame = requestAnimationFrame(tick);
    }

    function syncLoop() {
      cancelAnimationFrame(frame);
      lastTime = 0;
      if (motionEnabled && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (width > 0 && height > 0) draw(performance.now());
    }

    function move(event) {
      if (event.pointerType === 'touch') return;
      const bounds = hero.getBoundingClientRect();
      pointer.x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
      pointer.y = (event.clientY - bounds.top) / bounds.height * 2 - 1;
    }

    function reset() {
      pointer.x = 0;
      pointer.y = 0;
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncLoop();
    });
    const size = new ResizeObserver(resize);
    visibility.observe(scene);
    size.observe(canvas);
    if (motionEnabled) {
      hero.addEventListener('pointermove', move, { passive: true });
      hero.addEventListener('pointerleave', reset);
    } else {
      pulse.current = -Infinity;
    }
    document.addEventListener('visibilitychange', syncLoop);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      size.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', reset);
      document.removeEventListener('visibilitychange', syncLoop);
    };
  }, [motionEnabled]);

  return (
    <div className="orbit-scene" ref={sceneRef}>
      <div className="orbit-stage" aria-hidden="true">
        <div className="orbit-grid" />
        <div className="orbit-art" ref={artRef}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/orbit-hero.webp" alt="" width="1254" height="1254" fetchPriority="high" />
        </div>
        <canvas className="orbit-particles" ref={canvasRef} />
        <span className="orbit-cross orbit-cross-top" />
        <span className="orbit-cross orbit-cross-bottom" />
      </div>
      <button
        className="pulse-button"
        type="button"
        aria-label="リングにパルスを送る"
        disabled={!motionEnabled}
        onClick={() => { pulse.current = performance.now(); }}
      >
        <span aria-hidden="true" className="pulse-icon" /> Pulse
      </button>
    </div>
  );
}
