import React from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const categories = [
  {
    name: 'RINGS',
    image: '/product/collectioncircle_ringmain.jpg',
    hoverImage: '/product/collectioncircle_ring.png',
    id: 'rings',
  },
  {
    name: 'EARRINGS',
    image: '/product/earring-1.jpg',
    hoverImage: '/product/collectioncircle_earring1.png',
    id: 'earrings',
  },
  {
    name: 'NECKLACES',
    image: '/product/collectioncircle_necklace1.jpg',
    hoverImage: '/product/collectioncircle_necklace.png',
    id: 'necklaces',
  },
  {
    name: 'PENDANTS',
    image: '/product/collectioncircle_pendent1.jpg',
    hoverImage: '/product/collectioncircle_pendent.png',
    id: 'pendants',
  },
  {
    name: 'BRACELETS',
    image: '/product/bracelet-1.jpg',
    hoverImage: '/product/collectioncircle_bracalet.png',
    id: 'bracelets',
  },
  {
    name: 'CHAINS',
    image: '/product/necklace-1.jpg',
    hoverImage: '/product/collectioncircle_chain.png',
    id: 'chains',
  },
];

const CategoryCircleItem = ({ cat, onSelect }) => (
  <Box
    onClick={onSelect}
    sx={{
      px: { xs: 1.2, sm: 2, md: 2.8 },
      flexShrink: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      cursor: 'pointer',
      '&:hover .main-img': {
        opacity: 0,
        transform: 'scale(0.95)',
      },
      '&:hover .hover-img': {
        opacity: 1,
        transform: 'scale(1)',
      },
      '&:hover .circle-wrapper': {
        borderColor: '#3c7399',
        boxShadow: '0 8px 25px rgba(60,115,153,0.25)',
      },
    }}
  >
    <Box
      className="circle-wrapper"
      sx={{
        width: { xs: 85, sm: 115, md: 150 },
        height: { xs: 85, sm: 115, md: 150 },
        borderRadius: '50%',
        overflow: 'hidden',
        mb: { xs: 1, md: 1.5 },
        border: '2px solid #edf2f7',
        bgcolor: '#ffffff',
        boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
        position: 'relative',
        transition: 'border-color 0.4s ease, box-shadow 0.4s ease',
      }}
    >
      <Box
        component="img"
        src={cat.image}
        alt={cat.name}
        className="main-img"
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          p: { xs: 1, sm: 1.5, md: 2 },
          opacity: 1,
          transform: 'scale(1)',
          transition: 'opacity 0.45s ease, transform 0.45s ease',
          zIndex: 1,
        }}
      />
      <Box
        component="img"
        src={cat.hoverImage}
        alt={`${cat.name} Model`}
        className="hover-img"
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0,
          transform: 'scale(1.05)',
          transition: 'opacity 0.45s ease, transform 0.45s ease',
          zIndex: 2,
        }}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    </Box>
    <Typography
      sx={{
        fontSize: { xs: '0.62rem', sm: '0.7rem' },
        fontWeight: 800,
        letterSpacing: { xs: 1, sm: 2 },
        color: '#3c7399',
        textAlign: 'center',
        textTransform: 'uppercase',
      }}
    >
      {cat.name}
    </Typography>
  </Box>
);

const CollectionCircles = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        pt: { xs: 2.5, md: 4 },
        pb: { xs: 4, md: 7 },
        bgcolor: '#ffffff',
        overflow: 'hidden',
      }}
    >
      {/* Jewellery Categories Marquee */}
      <Box sx={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 md:w-32 bg-gradient-to-r from-white via-white/80 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 md:w-32 bg-gradient-to-l from-white via-white/80 to-transparent z-10" />

        <div className="flex w-fit circles-marquee-left hover:[animation-play-state:paused] py-1">
          {['a', 'b', 'c'].map((setKey) =>
            categories.map((cat, idx) => (
              <CategoryCircleItem
                key={`cat-${setKey}-${idx}`}
                cat={cat}
                onSelect={() => navigate(`/all-jewellery/category/${cat.id}`)}
              />
            ))
          )}
        </div>
      </Box>

      {/* Smooth Testimonial-Style Infinite Loop Keyframes */}
      <style>{`
        .circles-marquee-left {
          animation: circlesScrollLeft 32s linear infinite;
          will-change: transform;
        }
        @keyframes circlesScrollLeft {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-33.333%, 0, 0);
          }
        }
        @media (max-width: 640px) {
          .circles-marquee-left {
            animation-duration: 24s;
          }
        }
      `}</style>
    </Box>
  );
};

export default CollectionCircles;
