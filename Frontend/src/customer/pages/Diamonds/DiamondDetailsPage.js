import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { ArrowLeft } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { DiamondSvg, diamondShapes, DIAMOND_COLOR_FILTERS } from '../../components/Diamonds/DiamondShapes';
import { WHATSAPP_NUMBER, trackWhatsAppInquiry } from '../../../utils/whatsapp';

/* ── Tokens ─────────────────────────────────────────────────────────────── */
const C = {
  paper: '#FFFFFF',
  ink: '#092B4F',
  steel: '#3C7399',
  graphite: '#5B6672',
  hairline: '#D7E0E8',
  parcel: '#F3F6F9',
};
const DISPLAY = "'Outfit', sans-serif"; // headings, grades and values, as on product pages
const SANS = "'Poppins', sans-serif";

const focusRing = {
  '&:focus-visible': { outline: `2px solid ${C.steel}`, outlineOffset: '3px' },
};

/* ── Grading scales ─────────────────────────────────────────────────────── */
// Tints step from paper white toward the faint warmth an H stone shows.
const COLOR_GRADES = [
  { value: 'D', tint: '#FFFFFF' },
  { value: 'E', tint: '#FEFEFB' },
  { value: 'F', tint: '#FDFBF4' },
  { value: 'G', tint: '#FBF7EA' },
  { value: 'H', tint: '#F8F2DF' },
];
const COLOR_GROUPS = [
  { label: 'Colourless', span: 3 },
  { label: 'Near colourless', span: 2 },
];
const COLOR_HINTS = {
  D: 'The highest grade. No trace of colour, even to a grader.',
  E: 'Colourless. Differences from D are seen only under lab lighting.',
  F: 'Colourless to the eye, and set in any metal.',
  G: 'Near colourless. Reads white once set, and a strong value choice.',
  H: 'Near colourless. A hint of warmth that suits yellow and rose gold.',
};

const CLARITY_GRADES = ['IF', 'VVS1', 'VVS2', 'VS1', 'VS2'];
const CLARITY_GROUPS = [
  { label: 'Flawless', span: 1 },
  { label: 'Very, very slight', span: 2 },
  { label: 'Very slight', span: 2 },
];
const CLARITY_HINTS = {
  IF: 'Internally flawless. Nothing visible inside the stone at 10× magnification.',
  VVS1: 'Inclusions so small they are very hard to find at 10× magnification.',
  VVS2: 'Tiny inclusions, difficult to see at 10× and invisible to the eye.',
  VS1: 'Minor inclusions visible only under magnification. Eye-clean.',
  VS2: 'Minor inclusions under magnification. Eye-clean in most shapes.',
};

const FANCY_COLORS = [
  { value: 'Pink', swatch: '#F2A7C6' },
  { value: 'Blue', swatch: '#8DB6EE' },
  { value: 'Green', swatch: '#86D3B0' },
];

const GROWTH = [
  { value: 'CVD', hint: 'Grown layer by layer from carbon-rich gas.' },
  { value: 'HPHT', hint: 'Grown under the high pressure and heat found deep in the earth.' },
];

const CERTIFICATE = 'IGI';

const WA_ICON = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

/* ── The stage: the stone on seamless white ───────────────────────────── */
const StoneStage = ({ shape, colorTone }) => {
  const reduceMotion = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const showPhoto = shape.image && !failed;

  useEffect(() => setFailed(false), [shape.image]);

  return (
    <Box sx={{ position: 'relative', width: '100%', aspectRatio: '1 / 1', bgcolor: C.paper }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={shape.shape}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{ position: 'absolute', inset: 0 }}
        >
          {showPhoto ? (
            <img
              src={shape.image}
              alt={`${shape.query} cut diamond`}
              onError={() => setFailed(true)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                display: 'block',
                mixBlendMode: 'multiply',
                // brightness lifts the photo's near-white edges to pure white so no box shows
                filter: `${DIAMOND_COLOR_FILTERS[colorTone] && DIAMOND_COLOR_FILTERS[colorTone] !== 'none' ? DIAMOND_COLOR_FILTERS[colorTone] : ''} brightness(1.02)`.trim(),
                transition: 'filter 0.3s ease',
              }}
            />
          ) : (
            <Box sx={{ position: 'absolute', inset: '16%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DiamondSvg shape={shape.shape} colorTone={colorTone} className="w-full h-full" />
            </Box>
          )}
        </motion.div>
      </AnimatePresence>
    </Box>
  );
};

/* ── A grading scale (colour, clarity) ──────────────────────────────────── */
const GradeScale = ({ label, grades, groups, value, onChange, tints }) => {
  const cols = grades.length;
  return (
    <Box>
      <Box
        role="radiogroup"
        aria-label={label}
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          border: `1px solid ${C.hairline}`,
          borderRadius: '6px',
          overflow: 'hidden',
        }}
      >
        {grades.map((g, i) => {
          const active = value === g;
          return (
            <Box
              key={g}
              component="button"
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(g)}
              sx={{
                position: 'relative',
                appearance: 'none',
                border: 0,
                borderLeft: i === 0 ? 0 : `1px solid ${C.hairline}`,
                bgcolor: tints ? tints[i] : C.paper,
                cursor: 'pointer',
                py: { xs: 1.4, md: 1.6 },
                fontFamily: DISPLAY,
                fontSize: g.length > 2 ? { xs: '0.9rem', md: '1rem' } : { xs: '1.15rem', md: '1.3rem' },
                fontWeight: active ? 700 : 500,
                color: active ? C.ink : C.graphite,
                transition: 'color 0.15s ease',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: '3px',
                  bgcolor: active ? C.ink : 'transparent',
                },
                '&:hover': { color: C.ink },
                '&:focus-visible': { outline: `2px solid ${C.steel}`, outlineOffset: '-4px' },
              }}
            >
              {g}
            </Box>
          );
        })}
      </Box>

      {/* Group brackets under the scale */}
      <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, mt: 0.8 }} aria-hidden="true">
        {groups.map((grp) => (
          <Box key={grp.label} sx={{ gridColumn: `span ${grp.span}`, px: 0.5 }}>
            <Box sx={{ height: 5, borderLeft: `1px solid ${C.hairline}`, borderRight: `1px solid ${C.hairline}`, borderBottom: `1px solid ${C.hairline}` }} />
            <Typography sx={{ fontFamily: SANS, fontSize: '0.72rem', color: C.graphite, textAlign: 'center', mt: 0.5 }}>
              {grp.label}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

/* ── A spec row: label column + control ─────────────────────────────────── */
const SpecRow = ({ label, value, children }) => (
  <Box
    component="section"
    sx={{
      display: 'grid',
      gridTemplateColumns: '1fr',
      rowGap: 1.5,
      py: { xs: 2.5, md: 3 },
      borderTop: `1px solid ${C.hairline}`,
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.2 }}>
      <Typography component="h2" sx={{ fontFamily: DISPLAY, fontSize: '0.95rem', fontWeight: 700, color: C.ink }}>
        {label}
      </Typography>
      <Typography sx={{ fontFamily: DISPLAY, fontSize: '0.92rem', fontWeight: 600, color: C.steel }}>{value}</Typography>
    </Box>
    <Box sx={{ minWidth: 0 }}>{children}</Box>
  </Box>
);

/* ── Page ───────────────────────────────────────────────────────────────── */
const DiamondDetailsPage = () => {
  const { shapeSlug } = useParams();
  const navigate = useNavigate();

  const initialShapeObj = useMemo(() => {
    const clean = (shapeSlug || 'round').toLowerCase().trim();
    return diamondShapes.find((s) => s.shape === clean || s.query.toLowerCase() === clean) || diamondShapes[0];
  }, [shapeSlug]);

  const [selectedShape, setSelectedShape] = useState(initialShapeObj.shape);
  const [colorMode, setColorMode] = useState('white'); // 'white' | 'colored'
  const [selectedColor, setSelectedColor] = useState('D');
  const [selectedColored, setSelectedColored] = useState('Pink');
  const [selectedClarity, setSelectedClarity] = useState('VVS1');
  const [selectedType, setSelectedType] = useState('CVD');
  const selectedCertificate = CERTIFICATE;

  useEffect(() => {
    setSelectedShape(initialShapeObj.shape);
  }, [initialShapeObj]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentShapeObj = useMemo(
    () => diamondShapes.find((s) => s.shape === selectedShape) || diamondShapes[0],
    [selectedShape]
  );

  const activeColorTone = colorMode === 'colored' ? selectedColored.toLowerCase() : 'white';
  const activeColorDisplay = colorMode === 'colored' ? `Colored (${selectedColored})` : `Color ${selectedColor}`;

  const handleShapeSelect = (shapeItem) => {
    setSelectedShape(shapeItem.shape);
    navigate(`/diamonds/${shapeItem.shape}`, { replace: true });
  };

  const handleWhatsAppInquiry = () => {
    const colorLine = colorMode === 'colored' ? `Colored Diamond: ${selectedColored}` : `Color Grade: ${selectedColor}`;
    const pageUrl = typeof window !== 'undefined' ? window.location.href : '';

    const message = [
      'Hello Loupe Jewellery, I would like to inquire about this Certified Diamond:',
      '',
      `💎 Shape: ${currentShapeObj.query}`,
      `🎨 ${colorLine}`,
      `🔍 Clarity: ${selectedClarity}`,
      `📜 Certificate: ${selectedCertificate}`,
      `⚡ Type: ${selectedType}`,
      pageUrl ? `🔗 Diamond Link: ${pageUrl}` : null,
      '',
      'Please share availability, HD video/images, and pricing for these exact diamond specifications.',
    ]
      .filter(Boolean)
      .join('\n');

    trackWhatsAppInquiry({
      source: 'Diamond Details',
      product: { title: `${currentShapeObj.query} Cut Diamond`, productCode: `DIA-${currentShapeObj.name}` },
      options: {
        metalColor: `${activeColorDisplay} • ${selectedClarity} • ${selectedCertificate} • ${selectedType}`,
        pageUrl,
      },
      message,
    });

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  const summary = [
    currentShapeObj.query,
    colorMode === 'colored' ? `fancy ${selectedColored.toLowerCase()}` : `${selectedColor} colour`,
    `${selectedClarity} clarity`,
    `${selectedType} grown`,
    `${selectedCertificate} certified`,
  ].join(', ');

  const segBtn = (active) => ({
    appearance: 'none',
    border: 0,
    cursor: 'pointer',
    px: 1.8,
    py: 0.7,
    borderRadius: '4px',
    fontFamily: SANS,
    fontSize: '0.8rem',
    fontWeight: active ? 600 : 400,
    bgcolor: active ? C.paper : 'transparent',
    color: active ? C.ink : C.graphite,
    boxShadow: active ? `0 0 0 1px ${C.hairline}` : 'none',
    ...focusRing,
  });

  return (
    <Box sx={{ bgcolor: C.paper, minHeight: '100vh', color: C.ink, fontFamily: SANS }}>
      <Box sx={{ maxWidth: 1240, mx: 'auto', px: { xs: 2.5, sm: 4, md: 6 }, pt: { xs: 2.5, md: 4 }, pb: { xs: 8, md: 12 } }}>
        <Box
          component="button"
          type="button"
          onClick={() => navigate('/diamonds')}
          sx={{
            appearance: 'none',
            border: 0,
            bgcolor: 'transparent',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.8,
            p: 0,
            fontFamily: SANS,
            fontSize: '0.85rem',
            color: C.graphite,
            '&:hover': { color: C.ink },
            ...focusRing,
          }}
        >
          <ArrowLeft size={15} aria-hidden="true" /> All diamonds
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.08fr) minmax(0, 1fr)' },
            gridTemplateAreas: {
              xs: '"stage" "title" "shapes" "controls"',
              md: '"stage title" "stage controls" "shapes controls"',
            },
            gridTemplateRows: { md: 'auto auto 1fr' },
            columnGap: { md: 7, lg: 10 },
            mt: { xs: 1, md: 2 },
          }}
        >
          {/* LEFT: the stone */}
          <Box sx={{ gridArea: 'stage', alignSelf: 'start' }}>
            <Box sx={{ maxWidth: { xs: 440, md: 'none' }, mx: 'auto' }}>
              <StoneStage shape={currentShapeObj} colorTone={activeColorTone} />
            </Box>

            <Box
              component="dl"
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr',
                m: 0,
                mt: { xs: 1, md: 2 },
                bgcolor: C.parcel,
                borderRadius: '6px',
                '& > div': { px: { xs: 1.5, md: 2.5 }, py: 1.8 },
                '& > div + div': { borderLeft: `1px solid ${C.hairline}` },
                '& dt': { fontFamily: SANS, fontSize: '0.72rem', color: C.graphite, m: 0 },
                '& dd': { fontFamily: DISPLAY, fontWeight: 700, fontSize: { xs: '0.92rem', md: '1rem' }, color: C.ink, m: 0, mt: 0.4 },
              }}
            >
              <div>
                <dt>Certificate</dt>
                <dd>{selectedCertificate}</dd>
              </div>
            </Box>
          </Box>

          {/* Shape picker sits under the stone on desktop */}
          <Box sx={{ gridArea: 'shapes', alignSelf: 'start', mt: { md: 1 } }}>
              {/* Shape */}
              <SpecRow label="Shape" value={currentShapeObj.query}>
                <Box
                  role="radiogroup"
                  aria-label="Shape"
                  sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(4, 1fr)', sm: 'repeat(6, 1fr)' }, gap: 0.8 }}
                >
                  {diamondShapes.map((item) => {
                    const active = item.shape === currentShapeObj.shape;
                    return (
                      <Box
                        key={item.shape}
                        component="button"
                        type="button"
                        role="radio"
                        aria-checked={active}
                        title={item.query}
                        onClick={() => handleShapeSelect(item)}
                        sx={{
                          appearance: 'none',
                          cursor: 'pointer',
                          minWidth: 0,
                          p: 0.5,
                          pb: 0.8,
                          bgcolor: C.paper,
                          border: `1px solid ${active ? C.ink : C.hairline}`,
                          boxShadow: active ? `inset 0 0 0 1px ${C.ink}` : 'none',
                          borderRadius: '6px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 0.3,
                          transition: 'border-color 0.15s ease',
                          '&:hover': { borderColor: C.ink },
                          ...focusRing,
                        }}
                      >
                        {item.image ? (
                          <img src={item.image} alt="" loading="lazy" style={{ width: '100%', maxWidth: '100%', height: 'auto', aspectRatio: '1 / 1', objectFit: 'contain', display: 'block', mixBlendMode: 'multiply', filter: DIAMOND_COLOR_FILTERS[activeColorTone] || 'none', transition: 'filter 0.3s ease' }} />
                        ) : (
                          <DiamondSvg shape={item.shape} className="w-full h-auto" />
                        )}
                        <Typography component="span" sx={{ fontFamily: SANS, fontSize: '0.68rem', color: active ? C.ink : C.graphite, fontWeight: active ? 600 : 400, lineHeight: 1.2 }}>
                          {item.query}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              </SpecRow>

          </Box>

          {/* RIGHT: name + specification */}
          <Box sx={{ gridArea: 'title', pt: { xs: 4, md: 3 } }}>
            <Typography
              component="h1"
              sx={{
                fontFamily: DISPLAY,
                fontWeight: 600,
                fontSize: { xs: '2.4rem', sm: '2.9rem', md: '3.4rem' },
                lineHeight: 1.1,
                letterSpacing: '-0.01em',
                color: C.ink,
              }}
            >
              {currentShapeObj.query}
            </Typography>
            <Typography sx={{ fontFamily: DISPLAY, fontWeight: 500, fontSize: { xs: '1rem', md: '1.1rem' }, color: C.steel, mt: 0.8 }}>
              {currentShapeObj.vibe}
            </Typography>
            <Typography sx={{ fontFamily: SANS, fontSize: '0.95rem', lineHeight: 1.7, color: C.graphite, mt: 2, mb: { xs: 3, md: 4 }, maxWidth: '56ch' }}>
              {currentShapeObj.description}
            </Typography>
          </Box>

          <Box sx={{ gridArea: 'controls' }}>

            {/* Colour */}
            <SpecRow
              label="Colour"
              value={colorMode === 'colored' ? `Fancy ${selectedColored.toLowerCase()}` : selectedColor}
            >
              <Box role="radiogroup" aria-label="Colour type" sx={{ display: 'inline-flex', bgcolor: C.parcel, p: 0.4, borderRadius: '6px', mb: 1.5 }}>
                  <Box component="button" type="button" role="radio" aria-checked={colorMode === 'white'} onClick={() => setColorMode('white')} sx={segBtn(colorMode === 'white')}>
                    White
                  </Box>
                  <Box component="button" type="button" role="radio" aria-checked={colorMode === 'colored'} onClick={() => setColorMode('colored')} sx={segBtn(colorMode === 'colored')}>
                    Fancy
                  </Box>
              </Box>
              {colorMode === 'white' ? (
                <>
                  <GradeScale
                    label="Colour grade"
                    grades={COLOR_GRADES.map((g) => g.value)}
                    tints={COLOR_GRADES.map((g) => g.tint)}
                    groups={COLOR_GROUPS}
                    value={selectedColor}
                    onChange={setSelectedColor}
                  />
                  <Typography sx={{ fontFamily: SANS, fontSize: '0.85rem', color: C.graphite, mt: 1.5, lineHeight: 1.6 }} aria-live="polite">
                    {COLOR_HINTS[selectedColor]}
                  </Typography>
                </>
              ) : (
                <Box role="radiogroup" aria-label="Fancy colour" sx={{ display: 'flex', gap: 1.2, flexWrap: 'wrap' }}>
                  {FANCY_COLORS.map((c) => {
                    const active = selectedColored === c.value;
                    return (
                      <Box
                        key={c.value}
                        component="button"
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSelectedColored(c.value)}
                        sx={{
                          appearance: 'none',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 1,
                          px: 1.8,
                          py: 1,
                          bgcolor: C.paper,
                          border: `1px solid ${active ? C.ink : C.hairline}`,
                          boxShadow: active ? `inset 0 0 0 1px ${C.ink}` : 'none',
                          borderRadius: '6px',
                          fontFamily: SANS,
                          fontSize: '0.88rem',
                          color: C.ink,
                          fontWeight: active ? 600 : 400,
                          ...focusRing,
                        }}
                      >
                        <Box component="span" sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: c.swatch, boxShadow: `inset 0 0 0 1px rgba(9,43,79,0.15)` }} />
                        {c.value}
                      </Box>
                    );
                  })}
                </Box>
              )}
            </SpecRow>

            {/* Clarity */}
            <SpecRow label="Clarity" value={selectedClarity}>
              <GradeScale label="Clarity grade" grades={CLARITY_GRADES} groups={CLARITY_GROUPS} value={selectedClarity} onChange={setSelectedClarity} />
              <Typography sx={{ fontFamily: SANS, fontSize: '0.85rem', color: C.graphite, mt: 1.5, lineHeight: 1.6 }} aria-live="polite">
                {CLARITY_HINTS[selectedClarity]}
              </Typography>
            </SpecRow>

            {/* Growth method */}
            <SpecRow label="Growth" value={selectedType}>
              <Box role="radiogroup" aria-label="Growth method" sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                {GROWTH.map((t) => {
                  const active = selectedType === t.value;
                  return (
                    <Box
                      key={t.value}
                      component="button"
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedType(t.value)}
                      sx={{
                        appearance: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-start',
                        p: { xs: 1.5, md: 1.8 },
                        bgcolor: C.paper,
                        border: `1px solid ${active ? C.ink : C.hairline}`,
                        boxShadow: active ? `inset 0 0 0 1px ${C.ink}` : 'none',
                        borderRadius: '6px',
                        '&:hover': { borderColor: C.ink },
                        ...focusRing,
                      }}
                    >
                      <Typography component="span" sx={{ display: 'block', fontFamily: DISPLAY, fontSize: '1.05rem', fontWeight: active ? 700 : 600, color: C.ink }}>
                        {t.value}
                      </Typography>
                      <Typography component="span" sx={{ display: 'block', fontFamily: SANS, fontSize: '0.78rem', lineHeight: 1.5, color: C.graphite, mt: 0.4 }}>
                        {t.hint}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </SpecRow>

            {/* Inquiry */}
            <Box sx={{ borderTop: `1px solid ${C.ink}`, pt: { xs: 3, md: 3.5 } }}>
              <Typography sx={{ fontFamily: SANS, fontSize: '0.8rem', color: C.graphite }}>Your diamond</Typography>
              <Typography aria-live="polite" sx={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: { xs: '1.15rem', md: '1.3rem' }, lineHeight: 1.4, color: C.ink, mt: 0.6, maxWidth: '38ch' }}>
                {summary}
              </Typography>

              <Box
                component="button"
                type="button"
                onClick={handleWhatsAppInquiry}
                sx={{
                  appearance: 'none',
                  border: 0,
                  cursor: 'pointer',
                  width: '100%',
                  mt: 3,
                  py: 2,
                  px: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1.2,
                  background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
                  color: '#FFFFFF',
                  borderRadius: '14px',
                  fontFamily: SANS,
                  fontSize: '0.98rem',
                  fontWeight: 700,
                  boxShadow: '0 8px 24px rgba(37,211,102,0.35)',
                  transition: 'all 0.25s ease',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #22bf5b 0%, #0e7569 100%)',
                    boxShadow: '0 10px 28px rgba(37,211,102,0.45)',
                    transform: 'translateY(-2px)',
                  },
                  '@media (prefers-reduced-motion: reduce)': { '&:hover': { transform: 'none' } },
                  ...focusRing,
                }}
              >
                {WA_ICON}
                Ask for price on WhatsApp
              </Box>
              <Typography sx={{ fontFamily: SANS, fontSize: '0.8rem', color: C.graphite, mt: 1.4, lineHeight: 1.6 }}>
                Your choices are added to the message. We reply with availability, price and an HD video of matching stones.
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default DiamondDetailsPage;
