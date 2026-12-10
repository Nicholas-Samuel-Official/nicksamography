import React from 'react';

/**
 * Monochrome miniature diorama of a photographer crouching by the trackside barrier
 * capturing a Formula 1 car speeding across the circuit, with rotating spoked wheels
 * and subtle shutter flash.
 */
export const F1TrackMiniature: React.FC = () => {
  return (
    <div aria-hidden="true" className="w-full overflow-hidden select-none">
      <style>{`
        @keyframes f1Drive {
          0% { transform: translateX(-140px); }
          100% { transform: translateX(780px); }
        }
        @keyframes wheelRotate {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(720deg); }
        }
        @keyframes camPan {
          0%, 100% { transform: rotate(-10deg); }
          45% { transform: rotate(12deg); }
          60% { transform: rotate(16deg); }
        }
        @keyframes f1Flash {
          0%, 42%, 48%, 100% { opacity: 0; transform: scale(0.4); }
          44% { opacity: 0.85; transform: scale(1.6); }
        }
        .f1-car-run {
          animation: f1Drive 5.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .f1-wheel {
          animation: wheelRotate 0.65s linear infinite;
          transform-box: fill-box;
          transform-origin: center;
        }
        .f1-cam-pan {
          animation: camPan 5.5s ease-in-out infinite;
          transform-origin: 96px 58px;
        }
        .f1-flash-burst {
          animation: f1Flash 5.5s ease-out infinite;
          transform-origin: 118px 54px;
        }
      `}</style>

      <svg viewBox="0 0 720 92" className="w-full h-24 overflow-visible">
        {/* Track Asphalt & Kerbs */}
        <line x1="0" y1="84" x2="720" y2="84" stroke="#303030" strokeWidth="1.5" />
        <line
          x1="0"
          y1="87"
          x2="720"
          y2="87"
          stroke="#555555"
          strokeWidth="2"
          strokeDasharray="18 14"
        />

        {/* Subtle Circuit Catch-Fence Posts */}
        {Array.from({ length: 13 }).map((_, i) => (
          <line
            key={i}
            x1={i * 60 + 20}
            y1="36"
            x2={i * 60 + 20}
            y2="84"
            stroke="#1F1F1F"
            strokeWidth="1"
          />
        ))}
        <line x1="0" y1="44" x2="720" y2="44" stroke="#262626" strokeWidth="1" />

        {/* Crouching Trackside Photographer Panning with Telephoto */}
        <g>
          {/* Ground Shadow */}
          <ellipse cx="88" cy="84" rx="16" ry="2.8" fill="#000000" opacity="0.7" />
          {/* Crouched Legs */}
          <path
            d="M84 68 L76 76 L78 84 M92 68 L98 76 L96 84"
            fill="none"
            stroke="#EAE8E3"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Torso */}
          <path d="M81 52 L94 52 L93 69 L82 69 Z" fill="#F5F5F5" />
          {/* Head */}
          <circle cx="88" cy="46" r="4.8" fill="#EAE8E3" />

          {/* Panning Arms + Telephoto Lens */}
          <g className="f1-cam-pan">
            <path
              d="M93 55 L103 54"
              fill="none"
              stroke="#EAE8E3"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <rect x="95" y="49" width="9" height="6" rx="1" fill="#F5F5F5" />
            <rect x="104" y="50" width="16" height="4.2" fill="#999999" />
          </g>

          {/* Subtle Capture Flash */}
          <circle cx="122" cy="52" r="10" fill="#FFFFFF" className="f1-flash-burst" />
        </g>

        {/* Moving F1 Car on Track */}
        <g className="f1-car-run">
          {/* Speed Wake */}
          <line x1="-24" y1="74" x2="4" y2="74" stroke="#555555" strokeWidth="1" />
          <line x1="-16" y1="79" x2="8" y2="79" stroke="#303030" strokeWidth="1" />

          {/* Rear Wing */}
          <path d="M10 56 L22 56 L24 68 L14 68 Z" fill="#EAE8E3" />
          {/* Engine Cover, Airbox & Sidepod */}
          <path
            d="M22 68 L44 59 L68 60 L96 66 L124 72 L126 76 L18 76 Z"
            fill="#F5F5F5"
          />
          {/* Halo & Driver Helmet */}
          <circle cx="67" cy="61" r="3.6" fill="#0B0B0B" stroke="#EAE8E3" strokeWidth="1.2" />
          <path d="M60 64 Q68 57 78 64" fill="none" stroke="#EAE8E3" strokeWidth="1.5" />
          {/* Front Wing */}
          <path d="M112 72 L134 74 L132 78 L110 77 Z" fill="#D4D4D4" />

          {/* Rear Wheel */}
          <g className="f1-wheel">
            <circle cx="30" cy="76" r="8.2" fill="#0B0B0B" stroke="#EAE8E3" strokeWidth="2.2" />
            <line x1="23" y1="76" x2="37" y2="76" stroke="#777777" strokeWidth="1.1" />
            <line x1="30" y1="69" x2="30" y2="83" stroke="#777777" strokeWidth="1.1" />
          </g>

          {/* Front Wheel */}
          <g className="f1-wheel">
            <circle cx="104" cy="76" r="7.8" fill="#0B0B0B" stroke="#EAE8E3" strokeWidth="2.2" />
            <line x1="97" y1="76" x2="111" y2="76" stroke="#777777" strokeWidth="1.1" />
            <line x1="104" y1="69" x2="104" y2="83" stroke="#777777" strokeWidth="1.1" />
          </g>
        </g>
      </svg>
    </div>
  );
};
