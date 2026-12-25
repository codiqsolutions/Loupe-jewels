import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, Typography, CircularProgress } from '@mui/material';
import { Search, X } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { findProducts } from '../../../state/product/Action';
import ProductCard from '../../components/Products/productCard';
import { DiamondSvg, diamondShapes } from '../../components/Diamonds/DiamondShapes';
import { openWhatsApp } from '../../../utils/whatsapp';

/* ── Tokens (shared with the diamond details page) ──────────────────────── */
const C = {
  paper: '#FFFFFF',
  ink: '#092B4F',
  steel: '#3C7399',
  graphite: '#5B6672',
  hairline: '#D7E0E8',
  parcel: '#F3F6F9',
};
const DISPLAY = "'Outfit', sans-serif";
const SANS = "'Poppins', sans-serif";
const focusRing = {
  '&:focus-visible': { outline: `2px solid ${C.steel}`, outlineOffset: '3px' },
};

const categoryFilters = [
  { label: 'All', value: 'all' },
  { label: 'Rings', value: 'rings' },
  { label: 'Earrings', value: 'earrings' },
  { label: 'Necklaces', value: 'necklaces' },
  { label: 'Pendants', value: 'pendants' },
  { label: 'Bracelets', value: 'bracelets' },
];

// What a customer can choose on each diamond's page.
const OPTIONS = [
  { label: 'Colour', value: 'D to H, or fancy pink, blue and green' },
  { label: 'Clarity', value: 'IF to VS2' },
  { label: 'Growth', value: 'CVD or HPHT' },
  { label: 'Certificate', value: 'IGI' },
];

const WA_ICON = (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const btn = (variant) => ({
  appearance: 'none',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 1,
  px: 2.4,
  py: 1.2,
  borderRadius: '6px',
  fontFamily: SANS,
  fontSize: '0.88rem',
  fontWeight: 600,
  border: variant === 'whatsapp' ? 0 : `1px solid ${C.hairline}`,
  ...(variant === 'whatsapp'
    ? {
        // Same green as the WhatsApp buttons elsewhere on the site
        background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
        color: '#FFFFFF',
        borderRadius: '14px',
        fontWeight: 700,
        boxShadow: '0 8px 24px rgba(37,211,102,0.35)',
        transition: 'all 0.25s ease',
        '&:hover': {
          background: 'linear-gradient(135deg, #22bf5b 0%, #0e7569 100%)',
          boxShadow: '0 10px 28px rgba(37,211,102,0.45)',
          transform: 'translateY(-2px)',
        },
        '@media (prefers-reduced-motion: reduce)': { '&:hover': { transform: 'none' } },
      }
    : { bgcolor: C.paper, color: C.ink, '&:hover': { borderColor: C.ink } }),
  ...focusRing,
});

/* ── A stone on the paper ───────────────────────────────────────────────── */
const StoneLink = ({ item, index, onOpen }) => {
  const reduceMotion = useReducedMotion();
  const [failed, setFailed] = useState(false);
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: reduceMotion ? 0 : 0.04 * index, ease: 'easeOut' }}
    >
      <Box
        component="a"
        href={`/diamonds/${item.shape}`}
        onClick={(e) => {
          e.preventDefault();
          onOpen(item);
        }}
        sx={{
          display: 'block',
          textDecoration: 'none',
          color: 'inherit',
          borderRadius: '6px',
          '& .stone': { transition: 'transform 0.3s ease' },
          '&:hover .stone': { transform: 'scale(1.04)' },
          '&:hover .name': { textDecorationColor: C.ink },
          ...focusRing,
          '@media (prefers-reduced-motion: reduce)': { '&:hover .stone': { transform: 'none' } },
        }}
      >
        <Box sx={{ aspectRatio: '1 / 1', bgcolor: C.paper, overflow: 'hidden' }}>
          {item.image && !failed ? (
            <img
              className="stone"
              src={item.image}
              alt=""
              loading={index < 6 ? 'eager' : 'lazy'}
              onError={() => setFailed(true)}
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', mixBlendMode: 'multiply', filter: 'brightness(1.02)' }}
            />
          ) : (
            <Box className="stone" sx={{ p: '20%', height: '100%' }}>
              <DiamondSvg shape={item.shape} className="w-full h-full" />
            </Box>
          )}
        </Box>
        <Typography
          className="name"
          sx={{
            fontFamily: DISPLAY,
            fontWeight: 600,
            fontSize: { xs: '0.92rem', md: '1.08rem' },
            color: C.ink,
            mt: 0.5,
            textDecoration: 'underline',
            textDecorationColor: 'transparent',
            textUnderlineOffset: '4px',
            transition: 'text-decoration-color 0.2s ease',
          }}
        >
          {item.query}
        </Typography>
        <Typography sx={{ display: { xs: 'none', sm: 'block' }, fontFamily: SANS, fontSize: '0.8rem', color: C.graphite, mt: 0.2 }}>{item.vibe}</Typography>
      </Box>
    </motion.div>
  );
};

/* ── Page ───────────────────────────────────────────────────────────────── */
const DiamondsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialShape = searchParams.get('shape') || 'all';

  const [selectedShape, setSelectedShape] = useState(initialShape);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { products } = useSelector((store) => store);
  const isLoading = products?.loading;

  useEffect(() => {
    const paramShape = searchParams.get('shape');
    if (paramShape) setSelectedShape(paramShape);
  }, [searchParams]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    dispatch(
      findProducts({
        category: 'jewellery',
        color: '',
        minPrice: 0,
        maxPrice: 1000000,
        minDiscount: 0,
        maxDiscount: 100,
        sort: 'low_to_high',
        pageNumber: 1,
        pageSize: 100,
        occasion: '',
        type: '',
        collectionName: '',
      })
    );
  }, [dispatch]);

  const allProducts = useMemo(() => {
    if (Array.isArray(products?.products?.content)) return products.products.content;
    if (Array.isArray(products?.products)) return products.products;
    return [];
  }, [products]);

  const activeShapeInfo = useMemo(
    () => diamondShapes.find((s) => s.query.toLowerCase() === selectedShape.toLowerCase()) || null,
    [selectedShape]
  );

  // Diamond pieces, narrowed by shape (from ?shape=), category and search
  const filteredProducts = useMemo(() => {
    return allProducts.filter((p) => {
      const topCat = (p.topLevelCategory || '').toLowerCase();
      const stoneType = (p.primaryStoneType || '').toLowerCase();
      const hasDiamonds = Array.isArray(p.diamondDetails) && p.diamondDetails.length > 0;
      const textBlob = [
        p.title,
        p.description,
        p.details,
        p.productCode,
        p.thirdLevelCategory,
        ...(Array.isArray(p.tags) ? p.tags : []),
        ...(Array.isArray(p.diamondDetails)
          ? p.diamondDetails.map((d) => `${d.diamondName || ''} ${d.diamondType || ''} ${d.diamondSize || ''}`)
          : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const isDiamondProduct =
        topCat.includes('diamond') ||
        stoneType.includes('diamond') ||
        hasDiamonds ||
        textBlob.includes('diamond') ||
        textBlob.includes('solitaire');

      if (!isDiamondProduct) return false;

      if (selectedCategory !== 'all') {
        const secondCat = (p.secondLevelCategory || '').toLowerCase();
        if (!secondCat.includes(selectedCategory)) return false;
      }

      if (selectedShape !== 'all' && !textBlob.includes(selectedShape.toLowerCase())) return false;
      if (searchQuery.trim() && !textBlob.includes(searchQuery.trim().toLowerCase())) return false;

      return true;
    });
  }, [allProducts, selectedCategory, selectedShape, searchQuery]);

  const clearShape = () => {
    setSelectedShape('all');
    searchParams.delete('shape');
    setSearchParams(searchParams, { replace: true });
  };

  const clearFilters = () => {
    clearShape();
    setSelectedCategory('all');
    setSearchQuery('');
  };

  const hasFilters = selectedShape !== 'all' || selectedCategory !== 'all' || searchQuery.trim();

  const handleInquireDiamond = (shapeObj) => {
    openWhatsApp(
      {
        title: shapeObj ? `${shapeObj.query} Cut Certified Diamond` : 'Certified Loose Diamond / Diamond Jewellery',
        productCode: shapeObj ? `DIA-${shapeObj.name}` : 'DIA-COLLECTION',
      },
      { source: 'Diamonds Page', metalColor: 'Certified IGI / GIA' }
    );
  };

  const count = filteredProducts.length;

  return (
    <Box sx={{ bgcolor: C.paper, minHeight: '100vh', color: C.ink, fontFamily: SANS }}>
      <Box sx={{ maxWidth: 1240, mx: 'auto', px: { xs: 2.5, sm: 4, md: 6 }, pt: { xs: 4, md: 7 }, pb: { xs: 8, md: 12 } }}>
        {/* Intro */}
        <Box
          component="header"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr minmax(0, 30rem)' },
            alignItems: 'end',
            gap: { xs: 1.5, md: 6 },
          }}
        >
          <Typography
            component="h1"
            sx={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: { xs: '2.4rem', sm: '2.9rem', md: '3.4rem' }, lineHeight: 1.1, letterSpacing: '-0.01em' }}
          >
            Diamonds
          </Typography>
          <Typography sx={{ fontFamily: SANS, fontSize: '0.95rem', lineHeight: 1.7, color: C.graphite, pb: { md: 0.8 } }}>
            Pick a shape to choose its colour, clarity and growth method, then ask us for a price on WhatsApp.
          </Typography>
        </Box>

        {/* The stones */}
        <Box
          component="nav"
          aria-label="Diamond shapes"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(3, 1fr)', md: 'repeat(4, 1fr)', lg: 'repeat(6, 1fr)' },
            columnGap: { xs: 1.5, md: 3 },
            rowGap: { xs: 3, md: 4 },
            mt: { xs: 3, md: 5 },
          }}
        >
          {diamondShapes.map((item, i) => (
            <StoneLink key={item.shape} item={item} index={i} onOpen={(s) => navigate(`/diamonds/${s.shape}`)} />
          ))}
        </Box>

        {/* What you can choose */}
        <Box
          component="dl"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
            m: 0,
            mt: { xs: 5, md: 7 },
            bgcolor: C.parcel,
            borderRadius: '6px',
            '& > div': { px: { xs: 2, md: 3 }, py: { xs: 2, md: 2.4 } },
            '& > div + div': { borderLeft: { md: `1px solid ${C.hairline}` } },
            '& > div:nth-of-type(even)': { borderLeft: { xs: `1px solid ${C.hairline}` } },
            '& > div:nth-of-type(n+3)': { borderTop: { xs: `1px solid ${C.hairline}`, md: 0 } },
            '& dt': { fontFamily: SANS, fontSize: '0.75rem', color: C.graphite, m: 0 },
            '& dd': { fontFamily: DISPLAY, fontWeight: 700, fontSize: { xs: '0.92rem', md: '1rem' }, color: C.ink, m: 0, mt: 0.4, lineHeight: 1.35 },
          }}
        >
          {OPTIONS.map((o) => (
            <div key={o.label}>
              <dt>{o.label}</dt>
              <dd>{o.value}</dd>
            </div>
          ))}
        </Box>

        {/* Diamond jewellery */}
        <Box component="section" aria-labelledby="jewellery-heading" sx={{ mt: { xs: 7, md: 10 } }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, flexWrap: 'wrap' }}>
            <Typography id="jewellery-heading" component="h2" sx={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: { xs: '1.6rem', md: '2rem' }, lineHeight: 1.2 }}>
              Diamond jewellery
            </Typography>
            {!isLoading && (
              <Typography sx={{ fontFamily: SANS, fontSize: '0.88rem', color: C.graphite }} aria-live="polite">
                {count} {count === 1 ? 'piece' : 'pieces'}
              </Typography>
            )}
          </Box>

          {/* Filters */}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              columnGap: 3,
              rowGap: 2,
              mt: 2.5,
              mb: { xs: 3, md: 4 },
              borderBottom: `1px solid ${C.hairline}`,
            }}
          >
            <Box role="tablist" aria-label="Jewellery type" sx={{ display: 'flex', gap: { xs: 2.2, md: 3 }, overflowX: 'auto', maxWidth: '100%' }}>
              {categoryFilters.map((cat) => {
                const active = selectedCategory === cat.value;
                return (
                  <Box
                    key={cat.value}
                    component="button"
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.value)}
                    sx={{
                      appearance: 'none',
                      border: 0,
                      bgcolor: 'transparent',
                      cursor: 'pointer',
                      px: 0,
                      pt: 0.5,
                      pb: 1.4,
                      mb: '-1px',
                      flexShrink: 0,
                      fontFamily: SANS,
                      fontSize: '0.9rem',
                      fontWeight: active ? 600 : 400,
                      color: active ? C.ink : C.graphite,
                      borderBottom: `3px solid ${active ? C.ink : 'transparent'}`,
                      '&:hover': { color: C.ink },
                      ...focusRing,
                    }}
                  >
                    {cat.label}
                  </Box>
                );
              })}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', pb: 1.2, width: { xs: '100%', sm: 'auto' } }}>
              {activeShapeInfo && (
                <Box component="button" type="button" onClick={clearShape} sx={{ ...btn('outline'), px: 1.4, py: 0.7, fontSize: '0.8rem', fontWeight: 500 }} aria-label={`Remove ${activeShapeInfo.query} shape filter`}>
                  {activeShapeInfo.query} shape <X size={14} aria-hidden="true" />
                </Box>
              )}
              <Box
                component="label"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1.4,
                  height: 40,
                  flex: { xs: 1, sm: 'none' },
                  width: { sm: 260 },
                  border: `1px solid ${C.hairline}`,
                  borderRadius: '6px',
                  color: C.graphite,
                  '&:focus-within': { borderColor: C.steel, boxShadow: `0 0 0 1px ${C.steel}` },
                }}
              >
                <Search size={16} aria-hidden="true" />
                <Box
                  component="input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search diamond jewellery"
                  aria-label="Search diamond jewellery"
                  sx={{ border: 0, outline: 0, bgcolor: 'transparent', flex: 1, minWidth: 0, fontFamily: SANS, fontSize: '0.88rem', color: C.ink, '&::placeholder': { color: C.graphite } }}
                />
              </Box>
            </Box>
          </Box>

          {isLoading ? (
            <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress size={28} sx={{ color: C.steel }} aria-label="Loading diamond jewellery" />
            </Box>
          ) : count === 0 ? (
            <Box sx={{ py: { xs: 5, md: 7 }, px: { xs: 2.5, md: 4 }, bgcolor: C.parcel, borderRadius: '6px' }}>
              <Typography sx={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: '1.2rem' }}>
                {hasFilters ? 'No pieces match these filters' : 'No diamond jewellery yet'}
              </Typography>
              <Typography sx={{ fontFamily: SANS, fontSize: '0.92rem', lineHeight: 1.7, color: C.graphite, mt: 0.8, maxWidth: '56ch' }}>
                {hasFilters
                  ? 'Clear the filters to see every piece, or ask us on WhatsApp — we also make diamond jewellery to order.'
                  : 'We make diamond jewellery to order. Ask us on WhatsApp for designs and prices.'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mt: 3 }}>
                <Box component="button" type="button" onClick={() => handleInquireDiamond(activeShapeInfo)} sx={btn('whatsapp')}>
                  {WA_ICON} Ask on WhatsApp
                </Box>
                {hasFilters && (
                  <Box component="button" type="button" onClick={clearFilters} sx={btn('outline')}>
                    Clear filters
                  </Box>
                )}
              </Box>
            </Box>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' },
                gap: { xs: 1.5, sm: 3 },
                justifyItems: 'center',
              }}
            >
              {filteredProducts.map((product, index) => (
                <ProductCard key={product._id || index} product={product} index={index} />
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default DiamondsPage;
