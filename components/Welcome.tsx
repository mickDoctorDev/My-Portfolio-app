import React, { useEffect, useRef, useState } from 'react';
import type { createOpening } from './openingScene';
import airdropPoster from '../assets/models/airdrop-poster.webp';
import folderPoster from '../assets/models/folder-poster.webp';

interface WelcomeProps {
  /** Smoke covers the whole screen: put the home page underneath. onOpenPortfolio is the same for the folder's light. */
  onEnter: () => void;
  /** Smoke or light has cleared: this screen can go away. */
  onDone: () => void;
  onOpenPortfolio: () => void;
}

const ClickHint: React.FC = () => (
  <span className="click-hint" aria-hidden="true">
    <i />
    <svg viewBox="0 0 24 24"><path d="M4 2l15 11.2-6.6 1 3.8 7.2-3 1.5-3.7-7.3L4 20.4z" fill="#fff" stroke="#060817" strokeWidth="1.4" strokeLinejoin="round" /></svg>
    <b>Click</b>
  </span>
);

const Welcome: React.FC<WelcomeProps> = ({ onEnter, onDone, onOpenPortfolio }) => {
  const host = useRef<HTMLDivElement>(null);
  const airdrop = useRef<HTMLSpanElement>(null);
  const folder = useRef<HTMLSpanElement>(null);
  const opening = useRef<ReturnType<typeof createOpening> | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [stage, setStage] = useState<'idle' | 'launching' | 'landing' | 'opened'>('idle');

  // Without WebGL, or if a model fails to load, the still pictures stay and the buttons keep working.
  useEffect(() => {
    let isGone = false;
    const giveUp = (error: unknown) => {
      console.warn('3D opening unavailable, using still pictures.', error);
      opening.current?.dispose();
      opening.current = null;
    };
    import('./openingScene').then(async module => {
      if (isGone) return;
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      opening.current = module.createOpening(host.current!, { airdrop: airdrop.current!, folder: folder.current! }, calm);
      await opening.current.ready;
      if (!isGone) setIsReady(true);
    }).catch(giveUp);
    return () => {
      isGone = true;
      opening.current?.dispose();
      opening.current = null;
    };
  }, []);

  const go = async (which: 'rocket' | 'folder') => {
    if (stage !== 'idle') return;
    const swap = which === 'rocket' ? onEnter : onOpenPortfolio;
    if (which === 'folder') import('./PortfolioViewer').catch(() => {}); // start loading while the folder opens
    if (isReady && opening.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStage('launching');
      try {
        await opening.current.play(which, onDone);
        setStage(which === 'rocket' ? 'landing' : 'opened');
        swap();
        return;
      } catch (error) {
        console.warn('Animation skipped.', error);
      }
    }
    swap();
    onDone();
  };

  const hover = (item: 'airdrop' | 'folder') => ({
    onPointerEnter: () => opening.current?.setHovered(item),
    onPointerLeave: () => opening.current?.setHovered(null),
    onFocus: () => opening.current?.setHovered(item),
    onBlur: () => opening.current?.setHovered(null),
  });

  return (
    <div className={`opening ${stage} ${isReady ? 'ready' : ''}`}>
      <div className="opening-items">
        <button type="button" className="opening-main" onClick={() => go('rocket')} {...hover('airdrop')}>
          <span className="slot" ref={airdrop}><img src={airdropPoster} alt="" /><ClickHint /></span>
          <strong className="cond">Welcome to My Universe</strong>
        </button>
        <button type="button" className="opening-side" onClick={() => go('folder')} {...hover('folder')}>
          <span className="slot" ref={folder}><img src={folderPoster} alt="" /><ClickHint /></span>
          <strong className="cond">ME in my school</strong>
        </button>
      </div>
      <div className="opening-stage" ref={host} aria-hidden="true" />
    </div>
  );
};

export default Welcome;
