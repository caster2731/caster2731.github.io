'use client';

import { useEffect, useRef, useState } from 'react';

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

const github = 'https://github.com/caster2731';
const radio = projects[0].links[0][1];
const ticker = '★ AI RADIO ★ AUTOMATION ★ DASHBOARDS ★ 3D TOOLS ★';

export default function Home() {
  const [activeProject, setActiveProject] = useState(null);
  const [motionOverride, setMotionOverride] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const motionEnabled = motionOverride ?? !reducedMotion;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setReducedMotion(preference.matches);
    syncPreference();
    preference.addEventListener('change', syncPreference);
    return () => preference.removeEventListener('change', syncPreference);
  }, []);

  return (
    <div className="homepage" id="top" data-motion={motionOverride === null ? 'auto' : motionEnabled ? 'on' : 'off'}>
      <a className="skip-link" href="#work">制作物まで移動</a>
      <header className="masthead">
        <div className="masthead-bar"><span>◆ caster2731.github.io</span><span>PERSONAL HOMEPAGE</span></div>
        <div className="banner">
          <p lang="en">WELCOME TO</p>
          <h1 lang="en">Caster’s Home Page</h1>
          <span>ラジオとツールの個人サイト</span>
        </div>
        <nav className="top-nav" aria-label="メインナビゲーション" lang="en">
          <a href="#top">Home</a>
          <a href="#work">Projects</a>
          <a href={radio} target="_blank" rel="noopener noreferrer">Kenmo FM ↗</a>
          <a href={github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </nav>
        <div className="ticker-row">
          <div className="ticker" lang="en" role="img" aria-label={ticker}>
            <div className="ticker-track" aria-hidden="true">
              <span>{ticker}</span><span>{ticker}</span>
            </div>
          </div>
          <button
            className="raised motion-toggle"
            type="button"
            aria-label="アニメーション"
            aria-pressed={motionEnabled}
            onClick={() => setMotionOverride(!motionEnabled)}
            lang="en"
          >
            Motion {motionEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </header>

      <div className="page-columns">
        <aside className="sidebar" aria-label="サイドバー">
          <section className="frame">
            <h2 className="window-title" lang="en">Site map</h2>
            <ul className="site-map">
              <li><a href="#top">ホーム</a></li>
              <li><a href="#work">制作物一覧</a></li>
              <li><a href={radio} target="_blank" rel="noopener noreferrer">ケンモFM ↗</a></li>
              <li><a href={github} target="_blank" rel="noopener noreferrer">GitHub ↗</a></li>
            </ul>
          </section>

          <section className="frame radio-box" aria-labelledby="radio-title">
            <h2 className="window-title" id="radio-title" lang="en">Kenmo FM</h2>
            <div className="radio-body">
              <div className="radio-display" aria-hidden="true">
                <span>KENMO.FM</span>
                <div className="equalizer">
                  {[5, 10, 7, 16, 20, 9, 12, 18, 8, 4].map((size, index) => (
                    <i key={index} style={{ '--bar-height': size + 'px', '--delay': (index * -73) + 'ms' }} />
                  ))}
                </div>
              </div>
              <a className="raised radio-link" href={radio} target="_blank" rel="noopener noreferrer">公式サイトを開く ↗</a>
            </div>
          </section>

        </aside>

        <main className="frame project-window" id="work" aria-labelledby="work-title">
          <h2 className="window-title" id="work-title" lang="en"><span aria-hidden="true">▣</span> Project directory</h2>
          <div className="project-body">
            <div className="intro">
              <p>ようこそ、Casterのホームページへ！</p>
              <p>ラジオ、ログ分析、3Dエクスプローラーなどの個人制作物を公開しています。</p>
            </div>
            <table className="project-table">
              <thead>
                <tr><th scope="col">プロジェクト</th><th scope="col">内容</th></tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.id}>
                    <th scope="row">
                      <button className="project-button" type="button" aria-haspopup="dialog" onClick={() => setActiveProject(project)}>
                        <span className={'file-icon file-' + project.id} aria-hidden="true">▦</span>
                        <span>{project.title}</span>
                      </button>
                      <span className="project-type">{project.short}</span>
                    </th>
                    <td><span>{project.details[0]}</span><small>{project.meta}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="directory-status"><span>{projects.length} 件のプロジェクト</span><a href="#top">ページの先頭 ↑</a></p>
          </div>
        </main>
      </div>

      <footer className="site-footer">
        <div className="footer-rule" aria-hidden="true" />
        <span>© 2026 Caster</span>
        <span className="footer-badges" aria-label="HTML、CSS、JavaScript"><b>HTML</b><b>CSS</b><b>JS</b></span>
      </footer>

      {activeProject && <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />}
    </div>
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
      className="frame modal"
      aria-labelledby="modal-title"
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="modal-panel">
        <div className="window-title modal-titlebar">
          <h2 id="modal-title">{project.title}</h2>
          <button className="raised modal-close" type="button" autoFocus onClick={() => dialogRef.current.close()} aria-label="プロジェクトの詳細を閉じる">
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="modal-copy">
          <p className="modal-category">{project.short}</p>
          <div className="detail-copy">
            <div className="detail-block" lang="ja">
              <b>日本語</b>
              {project.details.map((line) => <p key={line}>{line}</p>)}
            </div>
            <div className="detail-block" lang="en">
              <b>English</b>
              {project.detailsEn.map((line) => <p key={line}>{line}</p>)}
            </div>
          </div>
          <p className="tag-row">{project.tags.join(' / ')}</p>
          {project.links.length > 0 && (
            <div className="link-row">
              {project.links.map(([label, href]) => (
                <a className="raised" key={href} href={href} target="_blank" rel="noopener noreferrer">{label} ↗</a>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
