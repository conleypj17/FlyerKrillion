import { LEVELS } from '../levels.js';

const Plane = () => (
  <g stroke="#0B2A5B" strokeWidth="2" strokeLinejoin="round">
    <polygon points="16,22 2,8 2,24 16,28" fill="#C8102E" />
    <rect x="14" y="20" width="74" height="12" rx="6" fill="#C8102E" />
    <rect x="36" y="9" width="34" height="6" rx="3" fill="#FBF4E2" />
    <rect x="36" y="37" width="34" height="6" rx="3" fill="#FBF4E2" />
    <line x1="44" y1="15" x2="44" y2="37" /><line x1="62" y1="15" x2="62" y2="37" />
    <circle cx="66" cy="24" r="4" fill="#5A9BD4" />
    <line x1="92" y1="12" x2="92" y2="40" strokeWidth="3" />
  </g>
);

const Chapel = () => (
  <svg className="chapel" viewBox="0 0 320 170" width="320">
    <g stroke="#0B2A5B" strokeWidth="3" strokeLinejoin="round">
      <rect x="64" y="158" width="192" height="12" fill="#0B2A5B" />
      <rect x="92" y="92" width="136" height="66" fill="#EADFC3" />
      <path d="M106 92 A54 46 0 0 1 214 92 Z" fill="#5A9BD4" />
      <rect x="153" y="34" width="14" height="16" fill="#EADFC3" />
      <line x1="160" y1="34" x2="160" y2="18" /><line x1="153" y1="25" x2="167" y2="25" />
      <rect x="58" y="72" width="36" height="86" fill="#EADFC3" />
      <rect x="226" y="72" width="36" height="86" fill="#EADFC3" />
      <polygon points="54,72 76,34 98,72" fill="#C8102E" />
      <polygon points="222,72 244,34 266,72" fill="#C8102E" />
      <path d="M144 158 V128 A16 16 0 0 1 176 128 V158 Z" fill="#0B2A5B" />
    </g>
  </svg>
);

const Ball = () => (
  <svg className="ball" viewBox="0 0 40 40" width="40">
    <g stroke="#14213D" strokeWidth="2" fill="none">
      <circle cx="20" cy="20" r="17" fill="#E8742A" />
      <path d="M3 20H37M20 3V37M8 8C16 16 16 24 8 32M32 8C24 16 24 24 32 32" />
    </g>
  </svg>
);

// Background: the sky follows the level being flown through
export default function Scene({ level, arrived, rising, pulse }) {
  return (
    <div className={`scene ${rising ? 'rising' : ''}`} data-level={level} style={{ '--n': level }} aria-hidden="true">
      {LEVELS.map((l, i) => <div key={l.name} className="sky" data-l={i} style={{ opacity: i === level ? 1 : 0 }} />)}
      <div className="streaks" />
      <div className="stars" />
      <div className="clouds">
        <i className="cloud" style={{ top: '22%', animationDelay: '-8s' }} />
        <i className="cloud" style={{ top: '46%', animationDelay: '-30s' }} />
        <i className="cloud" style={{ top: '68%', animationDelay: '-19s' }} />
      </div>
      <svg className="flyby" viewBox="0 0 100 44" width="80"><Plane /></svg>
      <svg className="plane" viewBox="0 0 100 44" width="150"><Plane /></svg>
      <div className="town">
        <Ball />
        <Chapel />
        <div className="ground" />
      </div>
      <div className="flash" key={`${pulse}-${arrived}`} data-hot={arrived && level >= 3 ? 1 : 0} />
    </div>
  );
}
