'use client';

import { useEffect, useRef, useState } from 'react';
import { createRingRenderer } from './orbit-renderer';

export default function Orbit({ motionEnabled }) {
  const canvasRef = useRef(null);
  const motion = useRef(motionEnabled);
  const syncLoop = useRef(null);
  const pulseRequested = useRef(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    motion.current = motionEnabled;
    syncLoop.current?.();
  }, [motionEnabled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas.closest('.hero');
    const target = { x: 0, y: 0 };
    let renderer;
    let visible = false;
    let sized = false;
    let frame = 0;
    let lastFrame = 0;
    let phase = 0;
    let pulseStart = null;
    let x = 0;
    let y = 0;

    function draw() {
      renderer.draw(phase, x, y, pulseStart === null ? -1 : phase - pulseStart);
    }

    function tick(time) {
      const step = lastFrame ? Math.min((time - lastFrame) / 1000, 0.12) : 0;
      lastFrame = time;
      phase += step;
      if (pulseRequested.current) {
        pulseStart = phase;
        pulseRequested.current = false;
      }
      const ease = 1 - Math.exp(-step * 5.7);
      x += (target.x - x) * ease;
      y += (target.y - y) * ease;
      draw();
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      lastFrame = 0;
      if (renderer && sized && motion.current && visible && !document.hidden) {
        frame = requestAnimationFrame(tick);
      }
    }
    syncLoop.current = sync;

    function resize() {
      if (!renderer) return;
      sized = renderer.resize();
      if (sized) draw();
      setReady(sized);
      sync();
    }

    function initialize() {
      renderer = createRingRenderer(canvas);
      resize();
    }

    function handleLoss(event) {
      event.preventDefault();
      renderer?.destroy();
      renderer = null;
      sized = false;
      setReady(false);
      sync();
    }

    function move(event) {
      if (!motion.current || event.pointerType === 'touch') return;
      const bounds = hero.getBoundingClientRect();
      target.x = 2 * (event.clientX - bounds.left) / bounds.width - 1;
      target.y = 1 - 2 * (event.clientY - bounds.top) / bounds.height;
    }

    function reset() {
      target.x = 0;
      target.y = 0;
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibility.observe(canvas);
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    canvas.addEventListener('webglcontextlost', handleLoss);
    canvas.addEventListener('webglcontextrestored', initialize);
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', reset);
    document.addEventListener('visibilitychange', sync);
    initialize();

    return () => {
      cancelAnimationFrame(frame);
      renderer?.destroy();
      syncLoop.current = null;
      visibility.disconnect();
      size.disconnect();
      canvas.removeEventListener('webglcontextlost', handleLoss);
      canvas.removeEventListener('webglcontextrestored', initialize);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', reset);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <div className="orbit-scene">
      <div className="orbit-stage" data-renderer={ready ? 'webgl' : 'still'} aria-hidden="true">
        <div className="orbit-art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/orbit-hero.webp" alt="" width="865" height="746" fetchPriority="high" />
        </div>
        <canvas className="orbit-canvas" ref={canvasRef} />
      </div>
      {ready && (
        <button
          className="pulse-button"
          type="button"
          aria-label="リングにパルスを送る"
          disabled={!motionEnabled}
          onClick={() => { pulseRequested.current = true; }}
        >
          <span aria-hidden="true" className="pulse-icon" /> Pulse
        </button>
      )}
    </div>
  );
}
