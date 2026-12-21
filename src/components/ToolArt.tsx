import { useId } from 'react'
import type { ToolArt as Art } from '../data/catalog'

/**
 * Ferramentas desenhadas em SVG. A tinta nelas usa a cor de destaque,
 * então o rolo e a trincha aparecem molhados da cor que o cliente escolheu.
 */
export function ToolArt({ art, className }: { art: Art; className?: string }) {
  const u = useId().replace(/:/g, '')
  const id = (n: string) => `${u}-${n}`
  const url = (n: string) => `url(#${id(n)})`
  const paint = 'var(--color-accent)'

  const defs = (
    <defs>
      <linearGradient id={id('steel')} x1="0" x2="1">
        <stop offset="0" stopColor="#8d8f8f" />
        <stop offset="0.35" stopColor="#e9ebea" />
        <stop offset="0.55" stopColor="#b9bcbb" />
        <stop offset="1" stopColor="#6f7272" />
      </linearGradient>
      <linearGradient id={id('steelV')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f1f2f1" />
        <stop offset="0.5" stopColor="#b8bbba" />
        <stop offset="1" stopColor="#8a8d8c" />
      </linearGradient>
      <linearGradient id={id('wood')} x1="0" x2="1">
        <stop offset="0" stopColor="#9a6a3f" />
        <stop offset="0.4" stopColor="#d7a46c" />
        <stop offset="1" stopColor="#8a5a33" />
      </linearGradient>
      <linearGradient id={id('grip')} x1="0" x2="1">
        <stop offset="0" stopColor="#141413" />
        <stop offset="0.4" stopColor="#4a4a47" />
        <stop offset="1" stopColor="#121211" />
      </linearGradient>
      {/* volume sobre a tinta: claro em cima, escuro embaixo */}
      <linearGradient id={id('shadeV')} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
        <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.38" />
      </linearGradient>
      <linearGradient id={id('shadeH')} x1="0" x2="1">
        <stop offset="0" stopColor="#000" stopOpacity="0.32" />
        <stop offset="0.4" stopColor="#fff" stopOpacity="0.28" />
        <stop offset="1" stopColor="#000" stopOpacity="0.36" />
      </linearGradient>
      <linearGradient id={id('tape')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f3e7c4" />
        <stop offset="1" stopColor="#d8c79b" />
      </linearGradient>
      <filter id={id('fiber')} x="0" y="0" width="1" height="1">
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.25" numOctaves="2" seed="4" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 0.75" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
    </defs>
  )

  const svg = (children: React.ReactNode) => (
    <svg viewBox="0 0 300 340" className={className} aria-hidden="true">
      {defs}
      {children}
    </svg>
  )

  switch (art) {
    case 'rolo':
      return svg(
        <>
          {/* cabo */}
          <path d="M150 214 L150 300" stroke={url('steel')} strokeWidth="9" strokeLinecap="round" />
          <rect x="134" y="236" width="32" height="96" rx="15" fill={url('grip')} />
          <rect x="140" y="246" width="4" height="76" rx="2" fill="#fff" opacity="0.18" />
          {/* armação */}
          <path d="M240 96 L262 96 Q272 96 272 108 L272 176 Q272 196 252 200 L170 212 Q150 216 150 232" fill="none" stroke={url('steelV')} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          {/* lã com tinta */}
          <rect x="38" y="54" width="204" height="84" rx="22" fill={paint} />
          <rect x="38" y="54" width="204" height="84" rx="22" fill={url('shadeV')} />
          <rect x="38" y="54" width="204" height="84" rx="22" fill="#000" filter={url('fiber')} opacity="0.55" />
          <ellipse cx="240" cy="96" rx="9" ry="40" fill="#000" opacity="0.22" />
          {/* respingos */}
          <path d="M70 138 q4 14 0 22 q-5 -8 0 -22z" fill={paint} />
          <path d="M150 138 q5 22 0 34 q-6 -12 0 -34z" fill={paint} />
          <path d="M150 138 q5 22 0 34 q-6 -12 0 -34z" fill={url('shadeH')} />
          <path d="M204 138 q3 10 0 16 q-4 -6 0 -16z" fill={paint} />
        </>,
      )
    case 'trincha':
      return svg(
        <>
          {/* cabo de madeira */}
          <path d="M126 14 Q150 4 174 14 L180 120 Q150 130 120 120 Z" fill={url('wood')} />
          <ellipse cx="150" cy="30" rx="9" ry="9" fill="#1c1c1a" opacity="0.75" />
          {/* virola */}
          <rect x="96" y="118" width="108" height="64" rx="6" fill={url('steel')} />
          <path d="M96 136 H204 M96 166 H204" stroke="#000" strokeOpacity="0.18" strokeWidth="2" />
          {/* cerdas */}
          <path d="M98 180 H202 L206 270 Q150 282 94 270 Z" fill="#2a2522" />
          <path d="M98 180 H202 L206 270 Q150 282 94 270 Z" fill={url('shadeH')} />
          <path d="M110 186 L106 262 M128 186 L126 268 M146 186 L146 270 M164 186 L166 270 M182 186 L186 266" stroke="#fff" strokeOpacity="0.12" strokeWidth="2" />
          {/* ponta com tinta */}
          <path d="M95 236 Q150 246 205 236 L206 270 Q150 282 94 270 Z" fill={paint} />
          <path d="M95 236 Q150 246 205 236 L206 270 Q150 282 94 270 Z" fill={url('shadeH')} />
          <path d="M136 276 q6 22 0 34 q-7 -12 0 -34z" fill={paint} />
          <path d="M176 274 q4 12 0 18 q-5 -6 0 -18z" fill={paint} />
        </>,
      )
    case 'pincel':
      return svg(
        <>
          <g transform="rotate(-14 150 170)">
            <path d="M138 6 Q150 0 162 6 L168 168 Q150 176 132 168 Z" fill="#1c1c1a" />
            <path d="M143 14 L146 160" stroke="#fff" strokeOpacity="0.18" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="150" cy="22" rx="5" ry="5" fill="#e5e5df" />
            <rect x="124" y="164" width="52" height="54" rx="5" fill={url('steel')} />
            <path d="M124 180 H176 M124 202 H176" stroke="#000" strokeOpacity="0.18" strokeWidth="2" />
            {/* cerdas com ponta chanfrada */}
            <path d="M126 216 H174 L178 288 L122 318 Z" fill="#cdb18a" />
            <path d="M126 216 H174 L178 288 L122 318 Z" fill={url('shadeH')} />
            <path d="M122 276 L178 250 L178 288 L122 318 Z" fill={paint} />
            <path d="M122 276 L178 250 L178 288 L122 318 Z" fill={url('shadeH')} />
          </g>
        </>,
      )
    case 'bandeja':
      return svg(
        <>
          {/* sombra interna e borda */}
          <path d="M30 150 L270 112 L284 196 L48 262 Z" fill="#cfd0cd" />
          <path d="M30 150 L270 112 L284 196 L48 262 Z" fill={url('shadeV')} />
          <path d="M48 262 L284 196 L280 214 L52 282 Z" fill="#a9aba8" />
          {/* poço de tinta */}
          <path d="M44 172 L146 156 L156 230 L58 252 Z" fill={paint} />
          <path d="M44 172 L146 156 L156 230 L58 252 Z" fill={url('shadeV')} />
          <ellipse cx="92" cy="196" rx="22" ry="7" fill="#fff" opacity="0.35" transform="rotate(-10 92 196)" />
          {/* rampa com frisos */}
          <path d="M150 156 L262 136 L272 192 L160 226 Z" fill="#e2e3e0" />
          <path d="M166 160 L176 220 M186 156 L196 214 M206 152 L216 208 M226 148 L236 202 M246 144 L256 196" stroke="#8f918e" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
          <path d="M150 156 L160 226" stroke={paint} strokeWidth="6" strokeLinecap="round" opacity="0.9" />
          <path d="M30 150 L270 112" stroke="#fff" strokeWidth="3" opacity="0.7" />
        </>,
      )
    case 'fita':
      return svg(
        <>
          {/* fita saindo do rolo */}
          <path d="M150 262 L150 318 Q150 328 160 326 L224 314 L210 300 L224 290 L162 300" fill={url('tape')} />
          <path d="M150 262 L150 318 Q150 328 160 326 L224 314 L210 300 L224 290 L162 300" fill={url('shadeH')} opacity="0.5" />
          {/* rolo de lado */}
          <ellipse cx="150" cy="168" rx="112" ry="112" fill={url('tape')} />
          <ellipse cx="150" cy="168" rx="112" ry="112" fill={url('shadeV')} opacity="0.7" />
          {[100, 90, 80, 70].map((r) => (
            <circle key={r} cx="150" cy="168" r={r} fill="none" stroke="#b9a676" strokeOpacity="0.35" strokeWidth="1.5" />
          ))}
          {/* tubo de papelão */}
          <circle cx="150" cy="168" r="60" fill="#b78d5c" />
          <circle cx="150" cy="168" r="50" fill="#e5e5df" />
          <circle cx="150" cy="168" r="50" fill={url('shadeV')} opacity="0.5" />
          <path d="M96 140 A60 60 0 0 1 150 108" stroke="#fff" strokeOpacity="0.4" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>,
      )
    case 'espatula':
      return svg(
        <>
          {/* lâmina */}
          <rect x="34" y="150" width="232" height="128" rx="10" fill={url('steelV')} />
          <rect x="34" y="150" width="232" height="128" rx="10" fill={url('steel')} opacity="0.45" />
          <path d="M44 160 L256 160" stroke="#fff" strokeWidth="3" opacity="0.8" strokeLinecap="round" />
          {/* massa na ponta */}
          <path d="M34 238 Q90 226 150 240 T266 236 L266 268 Q266 278 256 278 L44 278 Q34 278 34 268 Z" fill="#d6d4cf" />
          <path d="M34 238 Q90 226 150 240 T266 236 L266 268 Q266 278 256 278 L44 278 Q34 278 34 268 Z" fill={url('shadeV')} opacity="0.6" />
          {/* suporte e cabo */}
          <path d="M110 150 L120 112 L180 112 L190 150" fill="none" stroke={url('steel')} strokeWidth="10" strokeLinejoin="round" />
          <rect x="86" y="62" width="128" height="56" rx="28" fill={url('wood')} />
          <rect x="100" y="70" width="100" height="10" rx="5" fill="#fff" opacity="0.25" />
        </>,
      )
  }
}
