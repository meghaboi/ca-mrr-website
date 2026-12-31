// Progressive enhancement: the HTML pages stay static and complete, and each
// React Bits component is mounted onto existing markup.
import { useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import BlurText from './react-bits/BlurText.jsx';
import CountUp from './react-bits/CountUp.jsx';
import LogoLoop from './react-bits/LogoLoop.jsx';
import Magnet from './react-bits/Magnet.jsx';
import ShinyText from './react-bits/ShinyText.jsx';
import SpotlightCard from './react-bits/SpotlightCard.jsx';

const GOLD = '#C9963A';
const GOLD_LIGHT = '#F0D29A';

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

// Each background is its own chunk, so a page only downloads the one it uses.
const BACKGROUNDS = {
  topography: [
    () => import('./react-bits/Topography.jsx'),
    { color: GOLD, lineCount: 22, lineWidth: 1.4, speed: 0.12, glow: 0.5, fog: 0.25, depthOfField: 0.3, brightness: 1.25, mouseStrength: 0.5, clickEffect: 'none', intro: false }
  ],
  silk: [
    () => import('./react-bits/Silk.jsx'),
    { color: '#26314A', sheenColor: GOLD_LIGHT, speed: 2.5, noiseIntensity: 0.4, sheen: 0.35, glow: 0.15, clickRipple: false, intro: false }
  ],
  waves: [
    () => import('./react-bits/Waves.jsx'),
    { lineColor: '#A97C2C', accentColor: GOLD_LIGHT, spacing: 14, amplitude: 40, rotation: 90, speed: 0.5, intro: false, clickRipple: false }
  ],
  threads: [
    () => import('./react-bits/Threads.jsx'),
    { color: rgb(GOLD), accentColor: rgb(GOLD_LIGHT), speed: 0.35, lineCount: 70, brightness: 1.1, enableMouseInteraction: true }
  ],
  rays: [
    () => import('./react-bits/LightRays.jsx'),
    { raysOrigin: 'top-right', raysColor: '#E8BE6E', raysSpeed: 0.5, intensity: 0.9, clickPulse: false, intro: false }
  ],
  aurora: [
    () => import('./react-bits/SoftAurora.jsx'),
    { color1: GOLD_LIGHT, color2: '#8A6120', spectrum: 0, speed: 0.4, brightness: 0.8, clickPulse: false, intro: false }
  ]
};

const text = el => el.textContent.replace(/\s+/g, ' ').trim();
const each = (selector, fn) => document.querySelectorAll(selector).forEach(fn);

// Re-homes the original DOM nodes inside a React component.
function Slot({ nodes }) {
  const ref = useRef(null);
  useLayoutEffect(() => ref.current.append(...nodes), [nodes]);
  return <div ref={ref} style={{ display: 'contents' }} />;
}

each('[data-bg]', async el => {
  const [load, props] = BACKGROUNDS[el.dataset.bg];
  try {
    const { default: Background } = await load();
    createRoot(el).render(<Background {...props} />);
    el.classList.add('is-ready');
  } catch (error) {
    console.warn('Background unavailable, using the CSS fallback', error);
  }
});

each('[data-blur-text]', el => {
  const value = text(el);
  createRoot(el).render(<BlurText text={value} delay={90} direction="bottom" distance={28} blur={12} trigger="load" className="blur-text" />);
  el.classList.add('is-ready');
});

each('[data-shiny]', el => {
  createRoot(el).render(<ShinyText text={text(el)} color="#D3A24A" shineColor="#FFF3D9" speed={3} delay={3} />);
});

each('[data-counter]', el => {
  createRoot(el).render(<CountUp to={Number(el.dataset.counter)} suffix={el.dataset.suffix || ''} mode="roll" duration={1.6} />);
});

each('[data-spotlight]', el => {
  const nodes = [...el.childNodes];
  const light = el.dataset.spotlight === 'light';
  createRoot(el).render(
    <SpotlightCard
      theme={light ? 'light' : 'dark'}
      spotlightColor={light ? '#B5832C' : '#E3B45C'}
      intensity={light ? 0.45 : 0.16}
      spotlightSize={300}
      borderGlow={0.8}
      flare={false}
      style={light ? undefined : { '--spotlight-card-surface': 'var(--surface)' }}
    >
      <Slot nodes={nodes} />
    </SpotlightCard>
  );
  el.classList.add('is-ready');
});

each('[data-magnet]', el => {
  const nodes = [...el.childNodes];
  createRoot(el).render(
    <Magnet padding={50} magnetStrength={6}>
      <Slot nodes={nodes} />
    </Magnet>
  );
});

each('[data-loop]', el => {
  const items = [...el.children].map(child => ({ node: <span className="loop-item">{text(child)}</span>, title: text(child) }));
  const half = Math.ceil(items.length / 2);
  const shared = { logoHeight: 36, gap: 56, fadeOut: true, hoverSpeed: 0, speed: 45 };
  createRoot(el).render(
    <>
      <LogoLoop {...shared} logos={items.slice(0, half)} ariaLabel="Industries we serve" />
      <LogoLoop {...shared} logos={items.slice(half)} direction="right" ariaLabel="More industries we serve" />
    </>
  );
  el.classList.add('is-ready');
});
