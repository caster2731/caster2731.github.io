'use client';

import { useEffect, useRef, useState } from 'react';
import Orbit from './orbit';
import ProjectArt from './project-art';

const projects = [
  {
    id: 'kenmofm',
    title: 'Kenmo FM',
    short: 'AI Radio',
    meta: 'Python / Gemini / Voice',
    tags: ['Python', 'Gemini API', 'Voicevox', 'GCP TTS', 'Icecast'],
    links: [
      ['Official', 'https://kenmofm.org'],
      ['YouTube', 'https://www.youtube.com/@kenmofm2'],
      ['Apple', 'https://podcasts.apple.com/jp/podcast/kenmofm-podcast/id1869841487'],
      ['Spotify', 'https://open.spotify.com/show/6GPejhAfmMvC5DOkWc6MN5?si=c3e08f183a954b03'],
    ],
    details: ['24時間稼働の自動ラジオ。', 'スレッド、ニュース、音声合成を番組化。'],
    detailsEn: ['A 24/7 automated AI radio system.', 'It turns threads, news, and synthesized voices into continuous programming.'],
  },
  {
    id: 'kenmo-lounge',
    title: 'ケンモラウンジ',
    short: 'Community Lounge',
    meta: 'Web Community',
    tags: ['Community', 'Web'],
    links: [['Official', 'https://kenmofm.org/lounge']],
    details: ['ケンモFMのコミュニティラウンジ。', 'みんなで過ごせるWeb空間。'],
    detailsEn: ['A community lounge for Kenmo FM.', 'A shared web space to spend time together.'],
  },
  {
    id: 'log-cockpit',
    title: 'Server Log Cockpit',
    short: 'Log UI',
    meta: 'Flask / Chart.js',
    tags: ['Python', 'Flask', 'Chart.js', 'Nginx'],
    links: [['GitHub', 'https://github.com/caster2731/Server-log-cockpit']],
    details: ['Nginx log を読むダッシュボード。', 'PV、UU、エラー率、リクエストを可視化。'],
    detailsEn: ['A glassy dashboard for reading Nginx access logs.', 'It visualizes page views, unique users, error rates, and request trends.'],
  },
  {
    id: 'gravity',
    title: 'Gravity Storage',
    short: '3D Explorer',
    meta: 'React / Three.js',
    tags: ['React', 'Three.js', 'FastAPI', 'Vite'],
    links: [['GitHub', 'https://github.com/caster2731/Gravity-Storage']],
    details: ['フォルダを3D空間で探索。', 'サイズや種類を視覚的に変換。'],
    detailsEn: ['A 3D explorer for navigating folders spatially.', 'File size and type are translated into visual form.'],
  },
  {
    id: 'scanner',
    title: 'IP Scanner v2',
    short: 'Async Scanner',
    meta: 'FastAPI / aiohttp',
    tags: ['Python', 'FastAPI', 'aiohttp', 'WebSocket', 'Playwright'],
    links: [],
    details: ['非同期のWebサービス探索。', '証明書、ヘッダー、スクリーンショットを収集。'],
    detailsEn: ['An async scanner for discovering web services.', 'It collects certificates, headers, titles, and screenshots.'],
  },
];

const heroLetters = ['C', 'A', 'S', 'T', 'E', 'R', '.'];
const github = 'https://github.com/caster2731';

export default function Home() {
  const [activeProject, setActiveProject] = useState(null);
  const [motionOverride, setMotionOverride] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const workRef = useRef(null);
  const motionEnabled = motionOverride ?? !reducedMotion;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setReducedMotion(preference.matches);
    syncPreference();
    preference.addEventListener('change', syncPreference);
    return () => preference.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) entry.target.classList.add('has-entered');
        entry.target.classList.toggle('is-in-view', entry.isIntersecting);
      }
    }, { threshold: 0.12 });

    for (const card of workRef.current.querySelectorAll('.project-card')) observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="site" id="top" data-motion={motionOverride === null ? 'auto' : motionEnabled ? 'on' : 'off'}>
      <header className="site-header">
        <div className="shell nav">
          <Brand />
          <nav aria-label="メインナビゲーション">
            <a href="#work">Work</a>
            <a href={github} target="_blank" rel="noopener noreferrer">
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </nav>
          <button
            className="motion-toggle"
            type="button"
            aria-label="アニメーション"
            aria-pressed={motionEnabled}
            onClick={() => setMotionOverride(!motionEnabled)}
          >
            <span className="motion-indicator" aria-hidden="true"><i /><i /><i /></span>
            <span>Motion <span className="motion-state">{motionEnabled ? 'on' : 'off'}</span></span>
          </button>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-inner shell">
            <Orbit motionEnabled={motionEnabled} />
            <div className="hero-copy">
              <p className="eyebrow hero-kicker"><span className="signal-dot" aria-hidden="true" /> Developer portfolio</p>
              <h1 className="wordmark" id="hero-title" aria-label="Caster">
                {heroLetters.map((letter, index) => (
                  <span aria-hidden="true" key={letter} style={{ '--letter-delay': (index * 55) + 'ms' }}>
                    {letter}
                  </span>
                ))}
              </h1>
              <p className="hero-line" lang="en">AI radio, automation,<br />and tools for exploring data.</p>
              <a className="hero-cta" href="#work">Explore projects <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div className="shell hero-foot">
            <a className="scroll-cue" href="#work"><span aria-hidden="true" /> Scroll to explore</a>
            <span>Portfolio / 2026</span>
          </div>
        </section>

        <section className="work shell" id="work" aria-labelledby="work-title" ref={workRef}>
          <div className="section-head">
            <div>
              <p className="eyebrow work-kicker">Selected work</p>
              <h2 id="work-title">Projects<span className="lime">.</span></h2>
            </div>
            <p className="project-count">{String(projects.length).padStart(2, '0')} projects</p>
          </div>

          <div className="project-grid">
            {projects.map((project, index) => (
              <button
                className={'project-card project-' + project.id}
                key={project.id}
                type="button"
                aria-haspopup="dialog"
                aria-labelledby={'title-' + project.id}
                onClick={() => setActiveProject(project)}
                style={{ '--card-delay': ((index % 3) * 90) + 'ms' }}
              >
                <span className="card-visual">
                  <span className="card-category"><span aria-hidden="true" />{project.short}</span>
                  <ProjectArt id={project.id} />
                </span>
                <span className="card-copy">
                  <span>
                    <span className="card-title" id={'title-' + project.id}>{project.title}</span>
                    <span className="card-meta">{project.meta}</span>
                  </span>
                  <span className="card-arrow" aria-hidden="true">↗</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer shell">
        <Brand />
        <span>© 2026 Caster</span>
        <a className="back-to-top" href="#top">Back to top <span aria-hidden="true">↑</span></a>
      </footer>

      {activeProject && (
        <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
      )}
    </div>
  );
}

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="Caster ホーム">
      <span className="brand-mark" aria-hidden="true">C</span>
      <span>CASTER<span className="lime">.</span></span>
    </a>
  );
}

function ProjectModal({ project, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={'modal project-' + project.id}
      aria-labelledby="modal-title"
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="modal-panel">
        <button
          className="modal-close"
          type="button"
          autoFocus
          onClick={() => dialogRef.current.close()}
          aria-label="プロジェクトの詳細を閉じる"
        >
          <span aria-hidden="true">×</span>
        </button>
        <div className="modal-visual" aria-hidden="true"><ProjectArt id={project.id} /></div>
        <p className="eyebrow modal-category">{project.short}</p>
        <h2 id="modal-title">{project.title}</h2>
        <div className="detail-copy">
          <div className="detail-block" lang="ja">
            <span>JP</span>
            {project.details.map((line) => <p key={line}>{line}</p>)}
          </div>
          <div className="detail-block" lang="en">
            <span>EN</span>
            {project.detailsEn.map((line) => <p key={line}>{line}</p>)}
          </div>
        </div>
        <div className="tag-row">
          {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
        {project.links.length > 0 && (
          <div className="link-row">
            {project.links.map(([label, href]) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                <LinkIcon label={label} />
                <span>{label}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}

function LinkIcon({ label }) {
  const icons = {
    Official: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M4 12h16" />
        <path d="M12 4c2 2.2 3 4.8 3 8s-1 5.8-3 8" />
        <path d="M12 4c-2 2.2-3 4.8-3 8s1 5.8 3 8" />
      </>
    ),
    YouTube: (
      <>
        <path d="M21 9.1a3 3 0 0 0-2.1-2.1C17 6.5 12 6.5 12 6.5s-5 0-6.9.5A3 3 0 0 0 3 9.1 31 31 0 0 0 2.6 12 31 31 0 0 0 3 14.9a3 3 0 0 0 2.1 2.1c1.9.5 6.9.5 6.9.5s5 0 6.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-2.9 31 31 0 0 0-.4-2.9Z" />
        <path d="m10.4 9.8 4.2 2.2-4.2 2.2V9.8Z" />
      </>
    ),
    Apple: (
      <>
        <path d="M16.5 13.3c0-2 1.6-3 1.7-3.1-1-1.4-2.4-1.6-2.9-1.7-1.2-.1-2.4.7-3 .7s-1.6-.7-2.6-.7c-1.3 0-2.6.8-3.3 2-1.4 2.5-.4 6.2 1 8.2.7 1 1.5 2.1 2.5 2.1s1.4-.7 2.6-.7 1.6.7 2.6.7 1.8-1 2.5-2a8.7 8.7 0 0 0 1.1-2.3 3.7 3.7 0 0 1-2.2-3.2Z" />
        <path d="M14.6 6.8c.6-.7 1-1.7.9-2.7-.9.1-1.9.6-2.5 1.3-.6.7-1 1.7-.9 2.6 1 0 1.9-.5 2.5-1.2Z" />
      </>
    ),
    Spotify: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M8.1 10.1c2.7-.8 6-.5 8.1.8" />
        <path d="M8.7 13c2.1-.6 4.7-.4 6.4.6" />
        <path d="M9.3 15.6c1.5-.4 3.4-.3 4.7.5" />
      </>
    ),
    GitHub: (
      <>
        <path d="M12 2.8a9.2 9.2 0 0 0-2.9 17.9c.5.1.7-.2.7-.5v-1.7c-2.9.6-3.5-1.2-3.5-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 0 1.6 1.1 1.6 1.1.9 1.5 2.4 1.1 3 .8.1-.7.4-1.1.7-1.3-2.3-.3-4.7-1.2-4.7-5.1 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 3 1.1a10.4 10.4 0 0 1 5.4 0c2.1-1.4 3-1.1 3-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.4 4.8-4.7 5.1.4.3.8 1 .8 2v2.3c0 .3.2.6.8.5A9.2 9.2 0 0 0 12 2.8Z" />
      </>
    ),
    Live: (
      <>
        <path d="M7 4.5h10a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 17V7A2.5 2.5 0 0 1 7 4.5Z" />
        <path d="m10.5 8.8 5.1 3.2-5.1 3.2V8.8Z" />
      </>
    ),
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {icons[label] ?? icons.Official}
    </svg>
  );
}
