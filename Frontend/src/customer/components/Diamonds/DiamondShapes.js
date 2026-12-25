import React, { useState, useEffect } from 'react';

export const diamondShapes = [
  {
    name: 'ROUND',
    shape: 'round',
    image: '/diamonds/round.jpg',
    query: 'Round',
    facets: '57–58 Facets',
    ratio: '1.00 – 1.02',
    vibe: 'Maximum Fire & Brilliance',
    description: 'The most iconic and brilliant diamond cut, engineered with 58 facets for unmatched light return and timeless symmetry.',
  },
  {
    name: 'PEAR',
    shape: 'pear',
    image: '/diamonds/pear.jpg',
    query: 'Pear',
    facets: '58 Facets',
    ratio: '1.45 – 1.75',
    vibe: 'Romantic Teardrop',
    description: 'Combines the brilliance of a round cut with the graceful taper of a marquise for a distinctive teardrop profile.',
  },
  {
    name: 'MARQUISE',
    shape: 'marquise',
    image: '/diamonds/marquise.jpg',
    query: 'Marquise',
    facets: '56–58 Facets',
    ratio: '1.75 – 2.15',
    vibe: 'Regal & Dramatic',
    description: 'A royal boat-shaped cut with pointed ends that maximizes carat spread and creates an ultra-sleek silhouette.',
  },
  {
    name: 'OVAL',
    shape: 'oval',
    image: '/diamonds/oval.jpg',
    query: 'Oval',
    facets: '57–58 Facets',
    ratio: '1.35 – 1.50',
    vibe: 'Elongated Elegance',
    description: 'A graceful, elongated silhouette that delivers round-like brilliance while creating a slender, flattering look on the hand.',
  },
  {
    name: 'EMERALD',
    shape: 'emerald',
    image: '/diamonds/emerald.jpg',
    query: 'Emerald',
    facets: '50–58 Step Cuts',
    ratio: '1.30 – 1.50',
    vibe: 'Hall-of-Mirrors Clarity',
    description: 'Long, sleek step-cut facets that create dramatic flashes of light and showcase exceptional diamond clarity.',
  },
  {
    name: 'RADIANT',
    shape: 'radiant',
    image: '/diamonds/radiant.jpg',
    query: 'Radiant',
    facets: '70 Facets',
    ratio: '1.15 – 1.35',
    vibe: 'Crushed-Ice Fire',
    description: 'Blends the clean cropped corners of an emerald shape with 70 brilliant facets for dazzling, high-energy sparkle.',
  },
  {
    name: 'HEART',
    shape: 'heart',
    image: '/diamonds/heart.jpg',
    query: 'Heart',
    facets: '56–59 Facets',
    ratio: '0.95 – 1.05',
    vibe: 'Symbol of Devotion',
    description: 'Precision-cut lobes and a crisp cleft make the heart diamond an unmistakable emblem of love and milestone gifting.',
  },
  {
    name: 'PRINCESS',
    shape: 'princess',
    image: '/diamonds/princess.jpg',
    query: 'Princess',
    facets: '57–76 Facets',
    ratio: '1.00 – 1.05',
    vibe: 'Modern Geometric Sparkle',
    description: 'Crisp architectural corners paired with intense chevron facets for a bold, contemporary burst of brilliance.',
  },
  {
    name: 'CUSHION',
    shape: 'cushion',
    image: '/diamonds/cushion.jpg',
    query: 'Cushion',
    facets: '58–64 Facets',
    ratio: '1.00 – 1.20',
    vibe: 'Soft Pillow Romance',
    description: 'Rounded corners and deep facets give the cushion cut a warm, romantic glow inspired by vintage heirloom diamonds.',
  },
  {
    name: 'PORTUGUES',
    shape: 'portugues',
    image: '/diamonds/portugues.jpg',
    query: 'Portugues',
    facets: '161 Facets',
    ratio: '1.00 – 1.02',
    vibe: 'Ultra-Kaleidoscope Fire',
    description: 'An extraordinary 161-facet round master cut with double rows of crown and pavilion facets creating mesmerizing kaleidoscopic sparkle.',
  },
  {
    name: 'ROSE PETAL',
    shape: 'rose-petal',
    image: '/diamonds/rose-petal.jpg',
    query: 'Rose Petal',
    facets: '24+ Facets (Flat Base)',
    ratio: '1.00 – 1.10',
    vibe: 'Vintage Royal Glow',
    description: 'Inspired by antique royal cuts with a domed faceted crown resembling opening rose petals and a flat, luminous base.',
  },
];

export const DIAMOND_COLOR_FILTERS = {
  white: 'none',
  pink: 'sepia(0.55) hue-rotate(295deg) saturate(1.9) brightness(1.03)',
  blue: 'sepia(0.6) hue-rotate(175deg) saturate(1.85) brightness(1.02)',
  green: 'sepia(0.58) hue-rotate(95deg) saturate(1.75) brightness(1.01)',
};

export const DIAMOND_COLOR_PALETTES = {
  white: {
    stroke: '#3c7399',
    facetLight: '#eef7fc',
    facetMid: '#cde6f5',
    facetAccent: '#8cc2e0',
    tableFill: '#ffffff',
  },
  pink: {
    stroke: '#be185d',
    facetLight: '#fdf2f8',
    facetMid: '#fbcfe8',
    facetAccent: '#f472b6',
    tableFill: '#fff5fa',
  },
  blue: {
    stroke: '#1d4ed8',
    facetLight: '#eff6ff',
    facetMid: '#bfdbfe',
    facetAccent: '#60a5fa',
    tableFill: '#f8fbff',
  },
  green: {
    stroke: '#047857',
    facetLight: '#ecfdf5',
    facetMid: '#a7f3d0',
    facetAccent: '#34d399',
    tableFill: '#f4fdf9',
  },
};

export const DiamondSvg = ({
  shape,
  colorTone = 'white',
  className = 'w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16',
}) => {
  const palette = DIAMOND_COLOR_PALETTES[colorTone] || DIAMOND_COLOR_PALETTES.white;
  const { stroke, facetLight, facetMid, facetAccent, tableFill } = palette;

  switch (shape) {
    case 'round':
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <circle cx="40" cy="40" r="28" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
          <polygon points="40,12 58,22 68,40 58,58 40,68 22,58 12,40 22,22" fill={facetMid} stroke={stroke} strokeWidth="1.1" />
          <polygon points="40,21 53,27 59,40 53,53 40,59 27,53 21,40 27,27" fill={tableFill} stroke={stroke} strokeWidth="1.1" />
          <line x1="40" y1="12" x2="40" y2="21" stroke={stroke} strokeWidth="1" />
          <line x1="68" y1="40" x2="59" y2="40" stroke={stroke} strokeWidth="1" />
          <line x1="40" y1="68" x2="40" y2="59" stroke={stroke} strokeWidth="1" />
          <line x1="12" y1="40" x2="21" y2="40" stroke={stroke} strokeWidth="1" />
          <line x1="20" y1="20" x2="27" y2="27" stroke={stroke} strokeWidth="1" />
          <line x1="60" y1="20" x2="53" y2="27" stroke={stroke} strokeWidth="1" />
          <line x1="60" y1="60" x2="53" y2="53" stroke={stroke} strokeWidth="1" />
          <line x1="20" y1="60" x2="27" y2="53" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'oval':
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <ellipse cx="40" cy="40" rx="21" ry="29" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
          <ellipse cx="40" cy="40" rx="13" ry="20" fill={facetMid} stroke={stroke} strokeWidth="1.1" />
          <polygon points="40,22 49,31 49,49 40,58 31,49 31,31" fill={tableFill} stroke={stroke} strokeWidth="1" />
          <line x1="40" y1="11" x2="40" y2="22" stroke={stroke} strokeWidth="1" />
          <line x1="40" y1="58" x2="40" y2="69" stroke={stroke} strokeWidth="1" />
          <line x1="19" y1="40" x2="31" y2="40" stroke={stroke} strokeWidth="1" />
          <line x1="49" y1="40" x2="61" y2="40" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'princess':
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <rect x="15" y="15" width="50" height="50" rx="3" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
          <rect x="24" y="24" width="32" height="32" fill={facetMid} stroke={stroke} strokeWidth="1.1" />
          <polygon points="40,24 56,40 40,56 24,40" fill={tableFill} stroke={stroke} strokeWidth="1.1" />
          <line x1="15" y1="15" x2="40" y2="40" stroke={stroke} strokeWidth="1" />
          <line x1="65" y1="15" x2="40" y2="40" stroke={stroke} strokeWidth="1" />
          <line x1="65" y1="65" x2="40" y2="40" stroke={stroke} strokeWidth="1" />
          <line x1="15" y1="65" x2="40" y2="40" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'emerald':
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <polygon points="24,12 56,12 62,18 62,62 56,68 24,68 18,62 18,18" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
          <polygon points="27,18 53,18 57,22 57,58 53,62 27,62 23,58 23,22" fill={facetMid} stroke={stroke} strokeWidth="1.1" />
          <rect x="29" y="24" width="22" height="32" fill={tableFill} stroke={stroke} strokeWidth="1" />
          <line x1="18" y1="18" x2="29" y2="24" stroke={stroke} strokeWidth="1" />
          <line x1="62" y1="18" x2="51" y2="24" stroke={stroke} strokeWidth="1" />
          <line x1="62" y1="62" x2="51" y2="56" stroke={stroke} strokeWidth="1" />
          <line x1="18" y1="62" x2="29" y2="56" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'pear':
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <path d="M40,10 C40,10 62,36 62,50 C62,62 52,70 40,70 C28,70 18,62 18,50 C18,36 40,10 40,10 Z" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
          <path d="M40,20 C40,20 54,39 54,49 C54,57 48,63 40,63 C32,63 26,57 26,49 C26,39 40,20 40,20 Z" fill={facetMid} stroke={stroke} strokeWidth="1.1" />
          <path d="M40,29 C40,29 48,42 48,49 C48,54 44,57 40,57 C36,57 32,54 32,49 C32,42 40,29 40,29 Z" fill={tableFill} stroke={stroke} strokeWidth="1" />
          <line x1="40" y1="10" x2="40" y2="29" stroke={stroke} strokeWidth="1" />
          <line x1="40" y1="57" x2="40" y2="70" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'marquise':
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <path d="M40,10 Q64,40 40,70 Q16,40 40,10 Z" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
          <path d="M40,19 Q55,40 40,61 Q25,40 40,19 Z" fill={facetMid} stroke={stroke} strokeWidth="1.1" />
          <polygon points="40,26 48,40 40,54 32,40" fill={tableFill} stroke={stroke} strokeWidth="1" />
          <line x1="40" y1="10" x2="40" y2="26" stroke={stroke} strokeWidth="1" />
          <line x1="40" y1="54" x2="40" y2="70" stroke={stroke} strokeWidth="1" />
          <line x1="25" y1="40" x2="32" y2="40" stroke={stroke} strokeWidth="1" />
          <line x1="48" y1="40" x2="55" y2="40" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'cushion':
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <rect x="14" y="14" width="52" height="52" rx="14" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
          <rect x="22" y="22" width="36" height="36" rx="9" fill={facetMid} stroke={stroke} strokeWidth="1.1" />
          <polygon points="40,23 55,40 40,57 25,40" fill={tableFill} stroke={stroke} strokeWidth="1.1" />
          <line x1="18" y1="18" x2="29" y2="29" stroke={stroke} strokeWidth="1" />
          <line x1="62" y1="18" x2="51" y2="29" stroke={stroke} strokeWidth="1" />
          <line x1="62" y1="62" x2="51" y2="51" stroke={stroke} strokeWidth="1" />
          <line x1="18" y1="62" x2="29" y2="51" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <path d="M40,66 C40,66 14,49 14,31 C14,20 22,14 31,14 C36,14 40,18 40,22 C40,18 44,14 49,14 C58,14 66,20 66,31 C66,49 40,66 40,66 Z" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
          <path d="M40,57 C40,57 21,44 21,31 C21,24 26,20 32,20 C36,20 40,24 40,27 C40,24 44,20 48,20 C54,20 59,24 59,31 C59,44 40,57 40,57 Z" fill={facetMid} stroke={stroke} strokeWidth="1.1" />
          <polygon points="40,29 51,35 40,50 29,35" fill={tableFill} stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'radiant':
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <polygon points="24,12 56,12 64,20 64,60 56,68 24,68 16,60 16,20" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
          <polygon points="27,20 53,20 56,24 56,56 53,60 27,60 24,56 24,24" fill={facetAccent} fillOpacity="0.35" stroke={stroke} strokeWidth="1.1" />
          <polygon points="40,24 53,40 40,56 27,40" fill={tableFill} stroke={stroke} strokeWidth="1" />
          <line x1="16" y1="20" x2="27" y2="40" stroke={stroke} strokeWidth="1" />
          <line x1="64" y1="20" x2="53" y2="40" stroke={stroke} strokeWidth="1" />
          <line x1="64" y1="60" x2="53" y2="40" stroke={stroke} strokeWidth="1" />
          <line x1="16" y1="60" x2="27" y2="40" stroke={stroke} strokeWidth="1" />
        </svg>
      );
    case 'portugues':
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <circle cx="40" cy="40" r="28" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
          <circle cx="40" cy="40" r="22" fill={facetMid} stroke={stroke} strokeWidth="1" />
          <polygon points="40,12 51,16 61,24 67,35 67,45 61,56 51,64 40,68 29,64 19,56 13,45 13,35 19,24 29,16" fill="none" stroke={stroke} strokeWidth="0.9" />
          <polygon points="40,22 50,26 57,35 57,45 50,54 40,58 30,54 23,45 23,35 30,26" fill={tableFill} stroke={stroke} strokeWidth="1" />
          <circle cx="40" cy="40" r="9" fill={facetLight} stroke={stroke} strokeWidth="0.9" />
          <line x1="40" y1="12" x2="40" y2="68" stroke={stroke} strokeWidth="0.7" opacity="0.6" />
          <line x1="12" y1="40" x2="68" y2="40" stroke={stroke} strokeWidth="0.7" opacity="0.6" />
          <line x1="20" y1="20" x2="60" y2="60" stroke={stroke} strokeWidth="0.7" opacity="0.6" />
          <line x1="60" y1="20" x2="20" y2="60" stroke={stroke} strokeWidth="0.7" opacity="0.6" />
        </svg>
      );
    case 'rose-petal':
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <path d="M40,11 C49,11 58,16 63,24 C69,33 69,46 63,55 C57,64 49,69 40,69 C31,69 23,64 17,55 C11,46 11,33 17,24 C22,16 31,11 40,11 Z" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
          <polygon points="40,18 52,25 58,38 54,53 40,62 26,53 22,38 28,25" fill={facetMid} stroke={stroke} strokeWidth="1" />
          <polygon points="40,26 48,32 50,42 45,51 40,54 35,51 30,42 32,32" fill={tableFill} stroke={stroke} strokeWidth="1" />
          <polygon points="40,33 45,38 43,45 37,45 35,38" fill={facetAccent} fillOpacity="0.4" stroke={stroke} strokeWidth="0.9" />
          <line x1="40" y1="11" x2="40" y2="33" stroke={stroke} strokeWidth="0.9" />
          <line x1="63" y1="24" x2="45" y2="38" stroke={stroke} strokeWidth="0.9" />
          <line x1="63" y1="55" x2="43" y2="45" stroke={stroke} strokeWidth="0.9" />
          <line x1="17" y1="55" x2="37" y2="45" stroke={stroke} strokeWidth="0.9" />
          <line x1="17" y1="24" x2="35" y2="38" stroke={stroke} strokeWidth="0.9" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 80" className={className}>
          <circle cx="40" cy="40" r="28" fill={facetLight} stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
  }
};


// Shows the real studio diamond photo for all shapes (with optional fancy color tint);
// falls back to the SVG only if the image fails to load.
export const DiamondThumb = ({
  shape,
  colorTone = 'white',
  className = 'w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16',
  photoClassName,
}) => {
  const [failed, setFailed] = useState(false);
  const info = diamondShapes.find((s) => s.shape === shape);

  useEffect(() => setFailed(false), [shape]);

  if (info?.image && !failed) {
    return (
      <img
        src={info.image}
        alt={`${info.query} cut diamond`}
        loading="lazy"
        onError={() => setFailed(true)}
        className={photoClassName || `${className} object-contain`}
        style={{
          mixBlendMode: 'multiply',
          filter: DIAMOND_COLOR_FILTERS[colorTone] || 'none',
          transition: 'filter 0.3s ease, transform 0.3s ease',
        }}
      />
    );
  }
  return <DiamondSvg shape={shape} colorTone={colorTone} className={className} />;
};
