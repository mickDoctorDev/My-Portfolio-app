import React, { useEffect, useRef, useState } from 'react';
import {
  Braces, ChevronLeft, ChevronRight, CircuitBoard, Cpu, Database, KeyRound, Layers, Leaf, Route, ScanEye, Send, Zap,
} from 'lucide-react';
import type { Skill } from '../types';
import AnimateOnScroll from './AnimateOnScroll';
import { 
  ReactIcon, 
  TypeScriptIcon, 
  NodeIcon, 
  TailwindIcon, 
  JavaScriptIcon, 
  NextJSIcon, 
  FigmaIcon, 
  GitIcon,
  PythonIcon,
  CPPIcon,
  DartIcon,
  FirebaseIcon,
  JavaIcon,
  HTML5Icon,
  FlutterIcon,
  CSS3Icon,
} from './Icons';

// Skills without a logo in Icons.tsx use a plain symbol in the brand's colour.
const boards: Skill[][][] = [
  [
    [
      { name: 'Python', icon: <PythonIcon /> },
      { name: 'JavaScript', icon: <JavaScriptIcon /> },
      { name: 'TypeScript', icon: <TypeScriptIcon /> },
      { name: 'C / C++', icon: <CPPIcon /> },
      { name: 'Java', icon: <JavaIcon /> },
      { name: 'Dart', icon: <DartIcon /> },
    ],
    [
      { name: 'SQL', icon: <Database color="#F2A65A" /> },
      { name: 'HTML5', icon: <HTML5Icon /> },
      { name: 'CSS3', icon: <CSS3Icon /> },
      { name: 'React', icon: <ReactIcon /> },
      { name: 'Next.js', icon: <NextJSIcon /> },
      { name: 'Node.js', icon: <NodeIcon /> },
    ],
    [
      { name: 'Flutter', icon: <FlutterIcon /> },
      { name: 'Tailwind CSS', icon: <TailwindIcon /> },
      { name: 'Git', icon: <GitIcon /> },
      { name: 'Figma', icon: <FigmaIcon /> },
    ],
  ],
  [
    [
      { name: 'Express', icon: <Route color="#E8EAF2" /> },
      { name: 'Redux Toolkit', icon: <Layers color="#9A6FE0" /> },
      { name: 'Firebase', icon: <FirebaseIcon /> },
      { name: 'Supabase', icon: <Zap color="#3ECF8E" fill="#3ECF8E" /> },
    ],
    [
      { name: 'MongoDB', icon: <Leaf color="#4DB33D" /> },
      { name: 'REST API', icon: <Braces color="#8FC7FF" /> },
      { name: 'JWT auth', icon: <KeyRound color="#F06AD8" /> },
      { name: 'Postman', icon: <Send color="#FF6C37" /> },
    ],
    [
      { name: 'OpenCV', icon: <ScanEye color="#5CC46A" /> },
      { name: 'Raspberry Pi', icon: <Cpu color="#E3486F" /> },
      { name: 'Arduino', icon: <CircuitBoard color="#1FB5B9" /> },
    ],
  ],
];

let audio: AudioContext | undefined;

/** Soft brown-switch "thock", synthesised so there is no audio file to load. */
const thock = () => {
  audio ??= new AudioContext();
  if (audio.state !== 'running') { audio.resume(); return; }
  const length = Math.round(audio.sampleRate * 0.05);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 6;
  const source = new AudioBufferSourceNode(audio, { buffer });
  const tone = new BiquadFilterNode(audio, { type: 'bandpass', frequency: 1300 + Math.random() * 300, Q: 0.8 });
  const volume = new GainNode(audio, { gain: 0.3 });
  source.connect(tone).connect(volume).connect(audio.destination);
  source.start();
};

const Skills: React.FC = () => {
  const keyboard = useRef<HTMLDivElement>(null);
  const touchStart = useRef({ x: 0, at: 0 });
  const [active, setActive] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tilt = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      keyboard.current!.style.setProperty('--rz', `${(e.clientX / window.innerWidth - 0.5) * 4}deg`);
      keyboard.current!.style.setProperty('--rx', `${35 + e.clientY / window.innerHeight * 6}deg`);
    };
    window.addEventListener('pointermove', tilt);
    return () => window.removeEventListener('pointermove', tilt);
  }, []);

  const press = (target: Element | null) => {
    const key = target?.closest('.key');
    if (!key || key.classList.contains('down')) return;
    key.classList.add('down');
    if (!isMuted) thock();
    setTimeout(() => key.classList.remove('down'), 160);
  };

  const show = (index: number) => setActive(Math.min(boards.length - 1, Math.max(0, index)));

  return (
    <section id="skills" className="scene skills">
      <AnimateOnScroll>
        <h2 className="cond centered">My tech toolkit</h2>
      </AnimateOnScroll>
      <div
        ref={keyboard}
        className="keyboard"
        onPointerOver={e => press(e.target as Element)}
        onPointerDown={e => {
          press(e.target as Element);
          touchStart.current = { x: e.clientX, at: e.timeStamp };
        }}
        // A finger stays captured by the key it started on, so look up the key under it.
        onPointerMove={e => { if (e.pointerType === 'touch') press(document.elementFromPoint(e.clientX, e.clientY)); }}
        // A quick flick changes keyboards; a slow drag just plays the keys.
        onPointerUp={e => {
          const moved = e.clientX - touchStart.current.x;
          if (e.pointerType === 'touch' && Math.abs(moved) > 50 && e.timeStamp - touchStart.current.at < 350) show(active + (moved < 0 ? 1 : -1));
        }}
      >
        {boards.map((rows, b) => (
          <div
            key={b}
            className="deck"
            style={{ '--offset': b - active } as React.CSSProperties}
            role="group"
            aria-label={`Keyboard ${b + 1} of ${boards.length}`}
            inert={b !== active}
          >
            <div className="board">
              {rows.map((row, r) => (
                <ul key={r} className="keyrow">
                  {row.map(({ name, icon }, i) => (
                    <li key={name} className="key" style={{ '--delay': `${(i + r) * 0.22}s` } as React.CSSProperties}>
                      {icon}
                      <span>{name}</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="keyboard-controls">
        <button type="button" className="arrow" aria-label="Previous keyboard" disabled={active === 0} onClick={() => show(active - 1)}><ChevronLeft /></button>
        {boards.map((_, b) => (
          <button key={b} type="button" className="dot" aria-label={`Keyboard ${b + 1}`} aria-current={b === active} onClick={() => show(b)} />
        ))}
        <button type="button" className="arrow" aria-label="Next keyboard" disabled={active === boards.length - 1} onClick={() => show(active + 1)}><ChevronRight /></button>
      </div>
      <button type="button" className="sound" aria-pressed={!isMuted} onClick={() => setIsMuted(m => !m)}>
        Key sound: {isMuted ? 'off' : 'on'}
      </button>
    </section>
  );
};

export default Skills;
