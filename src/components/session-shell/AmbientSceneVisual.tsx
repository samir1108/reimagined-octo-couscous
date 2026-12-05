import { useMemo } from "react";
import type { AmbientScene } from "./AmbientLayer";

interface AmbientSceneVisualProps {
  scene: AmbientScene;
}

interface Particle {
  x: number;
  y: number;
  delay: number;
  duration: number;
  size: number;
  drift: number;
}

export function AmbientSceneVisual({ scene }: AmbientSceneVisualProps) {
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: scene === "monsoon" ? 42 : 24 }, () => ({
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * -24,
        duration: 12 + Math.random() * 22,
        size: 1 + Math.random() * 2.5,
        drift: (Math.random() - 0.5) * 90,
      })),
    [scene],
  );

  return (
    <div
      className={`ambient-art ambient-art--${scene} pointer-events-none fixed inset-0 z-0 overflow-hidden`}
      data-testid="ambient-scene-art"
      data-scene={scene}
      aria-hidden="true"
    >
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="ambient-horizon" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="white" stopOpacity=".02" />
            <stop offset="1" stopColor="white" stopOpacity=".2" />
          </linearGradient>
          <radialGradient id="ambient-light">
            <stop offset="0" stopColor="white" stopOpacity=".42" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>
        {scene === "stillwater" && (
          <g className="waterline">
            <path d="M0 595 Q180 560 360 595 T720 595 T1080 595 T1440 595 V900 H0Z" fill="url(#ambient-horizon)" />
            {[0, 1, 2, 3].map((row) => (
              <path key={row} className={`water-ripple ripple-${row}`} d={`M-80 ${620 + row * 42} Q160 ${590 + row * 42} 340 ${620 + row * 42} T760 ${620 + row * 42} T1180 ${620 + row * 42} T1600 ${620 + row * 42}`} />
            ))}
            <ellipse className="water-glint" cx="720" cy="650" rx="190" ry="56" />
            <ellipse className="water-glint water-glint--small" cx="720" cy="650" rx="100" ry="25" />
          </g>
        )}
        {scene === "rainroom" && (
          <g className="rain-window">
            <rect x="260" y="95" width="920" height="690" rx="8" />
            <path className="window-reflection" d="M300 120 H1140 V760 H300Z" />
            <path className="window-frame" d="M720 95 V785 M260 440 H1180" />
            <path className="window-lamp" d="M340 785 Q720 600 1100 785" />
            {particles.map((particle, i) => (
              <path
                key={i}
                className="rain-streak"
                d={`M${particle.x * 14.4} ${particle.y * 9} l-5 ${16 + particle.size * 8}`}
                style={{ animationDelay: `${particle.delay}s`, animationDuration: `${particle.duration / 8}s` }}
              />
            ))}
          </g>
        )}
        {scene === "open-sky" && (
          <g className="open-sky">
            <circle className="sky-planet" cx="1040" cy="340" r="96" />
            <ellipse className="sky-ring" cx="1040" cy="340" rx="168" ry="38" transform="rotate(-18 1040 340)" />
            <ellipse className="sky-ring sky-ring--inner" cx="1040" cy="340" rx="133" ry="25" transform="rotate(-18 1040 340)" />
            <path className="sky-orbit" d="M250 570 C340 170 940 100 1270 530" />
            <circle className="sky-satellite" r="8">
              <animateMotion dur="34s" repeatCount="indefinite" path="M250 570 C340 170 940 100 1270 530" />
            </circle>
            <path className="sky-horizon" d="M0 740 Q360 690 720 740 T1440 740 V900 H0Z" />
          </g>
        )}
        {scene === "canopy" && (
          <g className="canopy">
            {[90, 260, 1180, 1370].map((x, i) => (
              <g key={x} className={`canopy-tree tree-${i}`}>
                <path d={`M${x} 900 Q${x - 20} 560 ${x + 5} 260`} />
                <path d={`M${x + 4} 610 Q${x + 110} 470 ${x + 150} 390 M${x + 2} 520 Q${x - 100} 390 ${x - 130} 320`} />
                <ellipse cx={x - 55} cy={390 + (i % 2) * 44} rx="205" ry="146" />
                <ellipse cx={x + 100} cy={330 + (i % 2) * 75} rx="220" ry="154" />
              </g>
            ))}
            {particles.slice(0, 15).map((particle, i) => (
              <circle key={i} className="leaf-speck" cx={particle.x * 14.4} cy={particle.y * 7.2} r={particle.size * 2} style={{ animationDelay: `${particle.delay}s` }} />
            ))}
            <path className="forest-mist" d="M0 690 Q360 620 720 680 T1440 660 V900 H0Z" />
          </g>
        )}
        {scene === "ember" && (
          <g className="ember-fire">
            <path className="fire-glow" d="M0 690 Q200 570 440 710 T900 690 T1440 680 V900 H0Z" />
            <path className="flame flame-back" d="M440 830 Q340 690 470 560 Q465 665 555 650 Q650 540 600 420 Q800 565 730 700 Q820 640 850 565 Q950 700 850 830Z" />
            <path className="flame flame-front" d="M550 830 Q480 735 580 650 Q570 720 640 700 Q720 625 675 555 Q815 675 740 830Z" />
            <path className="fire-log" d="M440 820 Q640 745 880 828 M480 850 Q660 765 820 860" />
            {particles.map((particle, i) => (
              <circle key={i} className="ember-spark" cx={particle.x * 14.4} cy="820" r={particle.size * 1.5} style={{ animationDelay: `${particle.delay}s`, animationDuration: `${particle.duration / 2}s`, ["--ember-drift" as string]: `${particle.drift}px` }} />
            ))}
          </g>
        )}
        {scene === "monsoon" && (
          <g className="monsoon-storm">
            <path className="storm-cloud cloud-a" d="M0 245 Q180 45 390 190 Q520 15 690 175 Q850 30 1010 185 Q1190 10 1440 205 V390 H0Z" />
            <path className="storm-cloud cloud-b" d="M0 330 Q240 110 480 300 Q690 100 930 290 Q1170 120 1440 300 V430 H0Z" />
            {particles.map((particle, i) => (
              <path key={i} className="storm-rain" d={`M${particle.x * 14.4} ${particle.y * 9} l-18 66`} style={{ animationDelay: `${particle.delay}s`, animationDuration: `${Math.max(0.45, particle.duration / 22)}s` }} />
            ))}
            <path className="lightning" d="M1030 230 L950 390 H1025 L930 560 L1110 340 H1030Z" />
            <path className="storm-roof" d="M0 820 L260 650 L550 820 L900 630 L1190 810 L1440 665 V900 H0Z" />
          </g>
        )}
        {scene === "blue-hour" && (
          <g className="blue-hour">
            <circle className="blue-moon" cx="1040" cy="285" r="100" />
            <circle className="blue-moon-cut" cx="1088" cy="248" r="92" />
            <path className="blue-constellation" d="M210 310 L340 220 L455 340 L610 260 L735 365 M850 490 L960 420 L1080 505 L1230 410" />
            {[210, 340, 455, 610, 735, 850, 960, 1080, 1230].map((x, i) => (
              <circle key={x} className={`star star-${i % 3}`} cx={x} cy={[310, 220, 340, 260, 365, 490, 420, 505, 410][i]} r={i % 3 === 0 ? 4 : 2.5} />
            ))}
            <path className="night-ridge" d="M0 760 Q280 610 550 720 T1050 700 T1440 670 V900 H0Z" />
          </g>
        )}
        {scene === "singing-bowl" && (
          <g className="singing-bowl">
            {[0, 1, 2, 3, 4].map((ring) => (
              <ellipse key={ring} className={`bowl-wave bowl-wave-${ring}`} cx="720" cy="575" rx={110 + ring * 75} ry={24 + ring * 19} />
            ))}
            <path className="bowl-body" d="M505 500 Q520 725 720 750 Q920 725 935 500 Q760 550 505 500Z" />
            <ellipse className="bowl-rim" cx="720" cy="505" rx="216" ry="38" />
            <path className="bowl-hammer" d="M990 310 L795 510" />
            <circle className="bowl-contact" cx="795" cy="510" r="13" />
            <circle className="bowl-aura" cx="720" cy="555" r="270" />
          </g>
        )}
        {scene === "mountain-air" && (
          <g className="mountain-air">
            <path className="peak far-peak" d="M0 700 L220 400 L330 520 L580 250 L820 560 L1020 330 L1440 700 V900 H0Z" />
            <path className="peak mid-peak" d="M0 770 L300 520 L495 675 L790 390 L1090 700 L1260 500 L1440 675 V900 H0Z" />
            <path className="peak near-peak" d="M0 850 L290 675 L470 800 L770 560 L1030 815 L1240 625 L1440 780 V900 H0Z" />
            <path className="snow-cap" d="M580 250 L520 380 L580 350 L620 400 L665 365 L700 410 L820 560 L660 470 L615 485 L580 430 L545 460 L490 430Z" />
            {[0, 1, 2].map((mist) => (
              <path key={mist} className={`mountain-mist mist-${mist}`} d={`M-100 ${530 + mist * 80} Q280 ${470 + mist * 80} 640 ${530 + mist * 80} T1380 ${520 + mist * 80} T1900 ${530 + mist * 80}`} />
            ))}
          </g>
        )}
        {scene === "first-light" && (
          <g className="first-light">
            <circle className="dawn-sun" cx="720" cy="610" r="144" />
            <path className="dawn-ray" d="M720 200 V420 M350 345 L510 485 M1090 345 L930 485 M210 590 H470 M970 590 H1230" />
            <path className="dawn-hill hill-back" d="M0 690 Q320 560 660 695 T1440 650 V900 H0Z" />
            <path className="dawn-hill hill-front" d="M0 785 Q300 650 620 800 T1440 740 V900 H0Z" />
            {[0, 1, 2, 3].map((bird) => (
              <path key={bird} className={`dawn-bird bird-${bird}`} d={`M${180 + bird * 170} ${290 + (bird % 2) * 40} q24 -20 48 0 q24 -20 48 0`} />
            ))}
            <path className="dawn-mist" d="M0 715 Q360 675 720 720 T1440 710" />
          </g>
        )}
        {scene === "night-garden" && (
          <g className="night-garden">
            <path className="garden-ground" d="M0 790 Q300 700 660 805 T1440 765 V900 H0Z" />
            {[110, 230, 390, 1050, 1210, 1360].map((x, i) => (
              <g key={x} className={`garden-stem stem-${i}`}>
                <path d={`M${x} 840 Q${x - 12} 620 ${x + (i % 2 ? 48 : -40)} 480`} />
                <ellipse cx={x + (i % 2 ? 25 : -18)} cy={660 - (i % 2) * 45} rx="42" ry="17" transform={`rotate(${i % 2 ? -28 : 28} ${x} 660)`} />
                <circle cx={x + (i % 2 ? 48 : -40)} cy="476" r={i % 2 ? 18 : 12} />
              </g>
            ))}
            {particles.slice(0, 18).map((particle, i) => (
              <circle key={i} className="firefly" cx={particle.x * 14.4} cy={particle.y * 7.6} r={particle.size * 2} style={{ animationDelay: `${particle.delay}s`, animationDuration: `${particle.duration}s` }} />
            ))}
          </g>
        )}
        {scene === "soft-focus" && (
          <g className="soft-focus">
            <rect className="soft-window" x="170" y="90" width="1100" height="660" rx="12" />
            <path className="soft-window-frame" d="M720 90 V750 M170 425 H1270" />
            <path className="soft-curtain curtain-left" d="M130 55 Q270 420 150 810 H340 Q440 410 270 55Z" />
            <path className="soft-curtain curtain-right" d="M1130 55 Q1000 420 1110 810 H1300 Q1210 410 1270 55Z" />
            <ellipse className="focus-light" cx="720" cy="515" rx="420" ry="200" />
            {particles.map((particle, i) => (
              <circle key={i} className="focus-dust" cx={particle.x * 14.4} cy={particle.y * 9} r={particle.size} style={{ animationDelay: `${particle.delay}s`, animationDuration: `${particle.duration}s` }} />
            ))}
          </g>
        )}
      </svg>
      <div className="ambient-particles">
        {particles.slice(0, scene === "monsoon" ? 30 : 14).map((particle, i) => (
          <span
            key={i}
            className="ambient-particle"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: particle.size,
              height: particle.size,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`,
              ["--particle-drift" as string]: `${particle.drift}px`,
            }}
          />
        ))}
      </div>
      <div className="ambient-art-grain absolute inset-0" />
      <style>{`
        .ambient-art svg { opacity: .8; }
        .ambient-art path, .ambient-art circle, .ambient-art ellipse, .ambient-art rect { vector-effect: non-scaling-stroke; }
        .ambient-particle { position: absolute; display: block; border-radius: 50%; background: rgba(235,245,255,.72); box-shadow: 0 0 16px rgba(212,232,255,.5); animation: ambient-float 19s ease-in-out infinite; }
        .ambient-art-grain { opacity: .055; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E"); }
        .water-ripple { fill: none; stroke: rgba(207,239,245,.25); stroke-width: 2; animation: water-travel 16s linear infinite; }
        .ripple-1 { animation-delay: -4s; opacity: .55; } .ripple-2 { animation-delay: -8s; opacity: .35; } .ripple-3 { animation-delay: -12s; opacity: .2; }
        .water-glint { fill: url(#ambient-light); animation: water-glimmer 9s ease-in-out infinite; } .water-glint--small { animation-delay: -4s; }
        .rain-window rect { fill: rgba(6,15,28,.2); stroke: rgba(210,233,247,.25); stroke-width: 14; }
        .window-reflection { fill: rgba(145,190,219,.045); stroke: none !important; }
        .window-frame { fill: none; stroke: rgba(218,236,245,.22); stroke-width: 12; }
        .window-lamp { fill: none; stroke: rgba(247,195,123,.4); stroke-width: 28; filter: blur(28px); }
        .rain-streak { fill: none; stroke: rgba(195,222,239,.5); stroke-width: 2; animation: rain-slide 2.2s linear infinite; }
        .sky-planet { fill: url(#ambient-light); stroke: rgba(224,233,255,.3); stroke-width: 2; }
        .sky-ring { fill: none; stroke: rgba(190,207,255,.32); stroke-width: 3; } .sky-ring--inner { stroke: rgba(213,223,255,.18); }
        .sky-orbit { fill: none; stroke: rgba(207,222,255,.12); stroke-dasharray: 4 14; }
        .sky-satellite { fill: #fff3d4; filter: drop-shadow(0 0 12px #fff3d4); }
        .sky-horizon { fill: rgba(174,199,230,.07); }
        .canopy-tree path { fill: none; stroke: rgba(17,30,26,.88); stroke-width: 36; stroke-linecap: round; }
        .canopy-tree ellipse { fill: rgba(28,66,54,.43); stroke: rgba(129,166,130,.08); stroke-width: 2; }
        .tree-1, .tree-2 { opacity: .6; transform: translateY(28px); }
        .leaf-speck { fill: rgba(190,209,152,.55); animation: leaf-drift 12s ease-in-out infinite; }
        .forest-mist { fill: rgba(178,209,190,.07); filter: blur(22px); }
        .fire-glow { fill: rgba(245,103,34,.22); filter: blur(44px); animation: hearth-pulse 4.4s ease-in-out infinite; }
        .flame { stroke-linejoin: round; transform-origin: 50% 100%; animation: flame-dance 3.2s ease-in-out infinite alternate; }
        .flame-back { fill: rgba(226,75,27,.56); filter: blur(6px); } .flame-front { fill: rgba(255,182,76,.8); animation-delay: -1.6s; }
        .fire-log { fill: none; stroke: rgba(57,30,20,.9); stroke-width: 32; stroke-linecap: round; }
        .ember-spark { fill: #ffce75; filter: drop-shadow(0 0 8px #ff8a30); animation: ember-lift 7s linear infinite; }
        .storm-cloud { fill: rgba(37,49,66,.68); filter: blur(18px); animation: cloud-drift 36s ease-in-out infinite alternate; }
        .cloud-b { fill: rgba(19,31,45,.62); animation-duration: 48s; animation-direction: alternate-reverse; }
        .storm-rain { fill: none; stroke: rgba(191,216,239,.46); stroke-width: 2; animation: rain-slide .8s linear infinite; }
        .lightning { fill: rgba(230,239,255,.8); filter: drop-shadow(0 0 26px white); opacity: 0; animation: storm-flash 13s steps(1,end) infinite; }
        .storm-roof { fill: rgba(4,11,19,.7); }
        .blue-moon { fill: rgba(231,231,247,.85); filter: drop-shadow(0 0 50px rgba(183,188,234,.45)); }
        .blue-moon-cut { fill: rgba(13,17,38,.96); }
        .blue-constellation { fill: none; stroke: rgba(192,202,255,.22); stroke-width: 2; stroke-dasharray: 2 12; }
        .star { fill: #eef0ff; animation: star-pulse 4s ease-in-out infinite; } .star-1 { animation-delay: -1.3s; } .star-2 { animation-delay: -2.6s; }
        .night-ridge { fill: rgba(7,10,27,.42); }
        .bowl-wave { fill: none; stroke: rgba(250,220,166,.38); stroke-width: 2; transform-origin: center; animation: bowl-resonate 10s ease-out infinite; }
        .bowl-wave-1 { animation-delay: 2s; } .bowl-wave-2 { animation-delay: 4s; } .bowl-wave-3 { animation-delay: 6s; } .bowl-wave-4 { animation-delay: 8s; }
        .bowl-body { fill: rgba(123,86,47,.5); stroke: rgba(248,215,155,.55); stroke-width: 4; }
        .bowl-rim { fill: rgba(218,174,103,.24); stroke: rgba(255,231,182,.7); stroke-width: 4; }
        .bowl-hammer { stroke: rgba(232,202,151,.65); stroke-width: 9; stroke-linecap: round; } .bowl-contact { fill: #fff0cc; filter: drop-shadow(0 0 16px #f4cb82); }
        .bowl-aura { fill: none; stroke: rgba(255,222,164,.1); stroke-width: 2; animation: bowl-resonate 10s ease-out infinite; }
        .peak { stroke: none; } .far-peak { fill: rgba(121,157,170,.34); } .mid-peak { fill: rgba(50,91,105,.48); } .near-peak { fill: rgba(17,46,58,.68); }
        .snow-cap { fill: rgba(224,238,235,.65); }
        .mountain-mist { fill: none; stroke: rgba(199,226,228,.22); stroke-width: 30; filter: blur(12px); animation: mist-cross 38s linear infinite; }
        .mist-1 { animation-delay: -13s; opacity: .6; } .mist-2 { animation-delay: -26s; opacity: .35; }
        .dawn-sun { fill: url(#ambient-light); stroke: rgba(255,223,171,.36); stroke-width: 3; filter: drop-shadow(0 0 46px rgba(255,182,105,.48)); animation: sun-lift 24s ease-in-out infinite alternate; }
        .dawn-ray { fill: none; stroke: rgba(255,219,168,.16); stroke-width: 8; stroke-linecap: round; animation: ray-breathe 9s ease-in-out infinite; }
        .dawn-hill { stroke: none; } .hill-back { fill: rgba(85,71,79,.45); } .hill-front { fill: rgba(31,43,50,.72); }
        .dawn-bird { fill: none; stroke: rgba(39,44,54,.62); stroke-width: 3; animation: bird-glide 18s ease-in-out infinite alternate; } .bird-1 { animation-delay: -4s; } .bird-2 { animation-delay: -8s; } .bird-3 { animation-delay: -12s; }
        .dawn-mist { fill: none; stroke: rgba(254,228,203,.22); stroke-width: 32; filter: blur(15px); animation: mist-cross 34s linear infinite reverse; }
        .garden-ground { fill: rgba(8,15,25,.7); }
        .garden-stem path { fill: none; stroke: rgba(64,92,77,.72); stroke-width: 7; stroke-linecap: round; }
        .garden-stem ellipse { fill: rgba(56,105,82,.35); stroke: rgba(140,184,121,.24); stroke-width: 2; }
        .garden-stem circle { fill: rgba(197,167,229,.5); filter: drop-shadow(0 0 14px rgba(183,146,224,.55)); animation: flower-open 9s ease-in-out infinite alternate; }
        .firefly { fill: #e2f4ac; filter: drop-shadow(0 0 12px #ddf88b); animation: firefly-hover 8s ease-in-out infinite; }
        .soft-window { fill: rgba(180,204,217,.035); stroke: rgba(226,233,235,.19); stroke-width: 8; }
        .soft-window-frame { fill: none; stroke: rgba(231,237,235,.16); stroke-width: 10; }
        .soft-curtain { fill: rgba(36,36,49,.46); filter: blur(5px); }
        .curtain-right { fill: rgba(53,42,45,.4); }
        .focus-light { fill: url(#ambient-light); filter: blur(8px); animation: focus-breathe 12s ease-in-out infinite; }
        .focus-dust { fill: rgba(245,225,199,.58); animation: ambient-float 22s ease-in-out infinite; }
        @keyframes ambient-float { 0%,100% { transform: translate3d(0,12px,0); opacity:.12; } 50% { transform: translate3d(var(--particle-drift,16px),-32px,0); opacity:.65; } }
        @keyframes water-travel { from { transform: translateX(-8%); opacity:.08; } 45% { opacity:.62; } to { transform: translateX(8%); opacity:.08; } }
        @keyframes water-glimmer { 0%,100% { transform: scaleX(.8); opacity:.12; } 50% { transform: scaleX(1.2); opacity:.55; } }
        @keyframes rain-slide { to { transform: translate(-40px,160px); } }
        @keyframes leaf-drift { 0%,100% { transform: translate(0,0) rotate(0deg); opacity:.2; } 50% { transform: translate(18px,22px) rotate(35deg); opacity:.8; } }
        @keyframes hearth-pulse { 0%,100% { opacity:.45; } 50% { opacity:.92; } }
        @keyframes flame-dance { from { transform: scaleX(.92) skewX(2deg); } to { transform: scaleX(1.08) skewX(-2deg); } }
        @keyframes ember-lift { 0% { transform: translate(0,0); opacity:0; } 15% { opacity:.9; } 100% { transform: translate(var(--ember-drift,20px),-750px); opacity:0; } }
        @keyframes cloud-drift { to { transform: translateX(38px); } }
        @keyframes storm-flash { 0%,92%,100% { opacity:0; } 93%,94% { opacity:.5; } 94.2% { opacity:0; } 95% { opacity:.26; } 96% { opacity:0; } }
        @keyframes star-pulse { 0%,100% { opacity:.3; } 50% { opacity:1; } }
        @keyframes bowl-resonate { 0% { transform: scale(.4); opacity:0; } 12% { opacity:.65; } 100% { transform: scale(1.8); opacity:0; } }
        @keyframes mist-cross { from { transform: translateX(-8%); } to { transform: translateX(8%); } }
        @keyframes sun-lift { from { transform: translateY(38px); opacity:.68; } to { transform: translateY(-30px); opacity:1; } }
        @keyframes ray-breathe { 0%,100% { opacity:.3; } 50% { opacity:.8; } }
        @keyframes bird-glide { from { transform: translateX(-18px) translateY(5px); } to { transform: translateX(35px) translateY(-12px); } }
        @keyframes flower-open { from { transform: scale(.72); opacity:.5; } to { transform: scale(1.12); opacity:.95; } }
        @keyframes firefly-hover { 0%,100% { transform: translate(0,0); opacity:.2; } 50% { transform: translate(12px,-16px); opacity:1; } }
        @keyframes focus-breathe { 0%,100% { transform: scale(.94); opacity:.48; } 50% { transform: scale(1.08); opacity:.85; } }
        .ambient-art--stillwater .ambient-particle, .ambient-art--open-sky .ambient-particle, .ambient-art--blue-hour .ambient-particle { background: rgba(224,238,255,.68); }
        .ambient-art--canopy .ambient-particle, .ambient-art--night-garden .ambient-particle { background: rgba(210,231,177,.72); }
        .ambient-art--ember .ambient-particle, .ambient-art--first-light .ambient-particle { background: rgba(255,204,137,.76); }
        .ambient-art--singing-bowl .ambient-particle { background: rgba(255,227,173,.76); }
        .ambient-art--monsoon .ambient-particle { border-radius: 0; height: 24px !important; background: rgba(204,225,243,.4); }
        @media (prefers-reduced-motion: reduce) { .ambient-art *, .ambient-art *::before, .ambient-art *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; } }
      `}</style>
    </div>
  );
}
