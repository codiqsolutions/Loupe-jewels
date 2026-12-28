import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Gem, ShieldCheck, Gift } from 'lucide-react';
import { openWhatsApp } from '../../../../utils/whatsapp';

/* ── Tokens ─────────────────────────────────────────────────────────────── */
const C = {
    ink: '#092B4F',
    steel: '#3C7399',
    body: '#4A5F75',
    wash: '#EEF4F9',
    graphite: '#64748B',
    hairline: '#F1F5F9',
};
const DISPLAY = "'Outfit', sans-serif";
const SANS = "'Poppins', sans-serif";

// Each clip is one 5 s shot with no white flash transitions. Switch a little
// before it ends so a clip never restarts during the crossfade.
const CLIP_MS = 4600;

// One clean shot from each numbered video in the client's hero_banner_video folder,
// slowed where needed to fill 5 s (720×900, H.264, no audio).
// Bump this whenever a clip file in /hero_videos is replaced, so browsers
// fetch the new file instead of a cached copy of the old one.
const HERO_VERSION = 6;

const CLIPS = [
    // Client's order: oval ring, then bangles, then the rest in their numbered order.
    { id: 'hero_1', label: 'Oval solitaire ring' },
    { id: 'hero_5', label: 'Marquise diamond bangles' },
    { id: 'hero_2', label: 'Diamond halo stud earrings' },
    { id: 'hero_3', label: 'Black bead bracelet with an emerald-cut diamond' },
    { id: 'hero_4', label: 'Mixed-cut diamond tennis bracelet' },
    { id: 'hero_6', label: 'Diamond necklace' },
].map((c) => ({ ...c, src: `/hero_videos/${c.id}.mp4?v=${HERO_VERSION}`, poster: `/hero_videos/${c.id}.webp?v=${HERO_VERSION}` }));

const VALUES = [
    { icon: Gem, title: 'Timeless designs', text: 'Crafted for life’s moments' },
    { icon: ShieldCheck, title: 'Premium craft', text: '100% certified diamonds' },
    { icon: Gift, title: 'Perfect gifts', text: 'Signature packaging' },
];

const WA_ICON = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
);

const focusRing = { '&:focus-visible': { outline: `2px solid ${C.steel}`, outlineOffset: '3px' } };

const usePrefersReducedMotion = () => {
    const query = '(prefers-reduced-motion: reduce)';
    const [reduce, setReduce] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
    useEffect(() => {
        const mq = window.matchMedia(query);
        const onChange = () => setReduce(mq.matches);
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);
    return reduce;
};

const HeroSection = () => {
    const navigate = useNavigate();
    const reduceMotion = usePrefersReducedMotion();

    const [active, setActive] = useState(0);
    const [offscreen, setOffscreen] = useState(false);
    // Only clips that have been shown (plus the next one) get a src, so the page
    // doesn't download all six videos up front.
    const [loaded, setLoaded] = useState(() => new Set([0, 1]));

    const sectionRef = useRef(null);
    const videoRefs = useRef([]);

    const playing = !reduceMotion && !offscreen;

    const select = useCallback((i) => {
        setActive(i);
        setLoaded((prev) => {
            const next = new Set(prev);
            next.add(i);
            next.add((i + 1) % CLIPS.length);
            return next;
        });
    }, []);

    // Pause when the hero scrolls out of view or the tab is hidden.
    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return undefined;
        const io = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting), { threshold: 0.15 });
        io.observe(el);
        const onVis = () => setOffscreen(document.hidden || el.getBoundingClientRect().bottom < 0);
        document.addEventListener('visibilitychange', onVis);
        return () => {
            io.disconnect();
            document.removeEventListener('visibilitychange', onVis);
        };
    }, []);

    // Play the active clip from the start; pause the rest.
    useEffect(() => {
        videoRefs.current.forEach((v, i) => {
            if (!v) return;
            v.muted = true;
            if (i === active && playing) {
                const p = v.play();
                if (p && p.catch) p.catch(() => {});
            } else {
                v.pause();
            }
        });
    }, [active, playing, loaded]);

    useEffect(() => {
        const v = videoRefs.current[active];
        if (v) v.currentTime = 0;
    }, [active]);

    // Advance to the next clip.
    useEffect(() => {
        if (!playing) return undefined;
        const t = setTimeout(() => select((active + 1) % CLIPS.length), CLIP_MS);
        return () => clearTimeout(t);
    }, [active, playing, select]);

    return (
        <Box component="section" ref={sectionRef} aria-labelledby="hero-heading" sx={{ width: '100%', bgcolor: C.wash, color: C.ink }}>
            <Box
                sx={{
                    maxWidth: 1240,
                    mx: 'auto',
                    px: { xs: 2.5, sm: 4, md: 6 },
                    py: { xs: 5, md: 5 },
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1fr auto' },
                    alignItems: 'center',
                    columnGap: { md: 6, lg: 10 },
                    rowGap: 4,
                }}
            >
                {/* Copy */}
                <Box sx={{ maxWidth: 560 }}>
                    <Typography
                        id="hero-heading"
                        component="h1"
                        sx={{
                            fontFamily: DISPLAY,
                            fontWeight: 600,
                            fontSize: { xs: '2.3rem', sm: '2.9rem', lg: '3.5rem' },
                            lineHeight: 1.08,
                            letterSpacing: '-0.015em',
                        }}
                    >
                        Diamond jewellery, handcrafted in Surat.
                    </Typography>
                    <Typography
                        sx={{
                            fontFamily: SANS,
                            fontSize: { xs: '0.98rem', md: '1.08rem' },
                            lineHeight: 1.7,
                            color: C.body,
                            mt: { xs: 2, md: 2.5 },
                            maxWidth: '46ch',
                        }}
                    >
                        Certified lab-grown diamonds set in BIS hallmarked gold. Choose a piece from the collection, or ask us to make one to your design.
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: { xs: 3, md: 4 } }}>
                        <Box
                            component="button"
                            type="button"
                            onClick={() => navigate('/all-jewellery')}
                            sx={{
                                appearance: 'none',
                                border: 0,
                                cursor: 'pointer',
                                px: 3,
                                py: 1.6,
                                borderRadius: '10px',
                                bgcolor: C.ink,
                                color: '#FFFFFF',
                                fontFamily: SANS,
                                fontWeight: 600,
                                fontSize: '0.95rem',
                                transition: 'background-color 0.2s ease',
                                '&:hover': { bgcolor: '#0D3A69' },
                                ...focusRing,
                            }}
                        >
                            Shop jewellery
                        </Box>
                        <Box
                            component="button"
                            type="button"
                            onClick={() =>
                                openWhatsApp(
                                    { title: `Custom piece like the ${CLIPS[active].label.toLowerCase()}`, productCode: 'HERO' },
                                    { source: 'Home hero' }
                                )
                            }
                            sx={{
                                appearance: 'none',
                                border: 0,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 1,
                                px: 3,
                                py: 1.6,
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
                                color: '#FFFFFF',
                                fontFamily: SANS,
                                fontWeight: 600,
                                fontSize: '0.95rem',
                                transition: 'filter 0.2s ease',
                                '&:hover': { filter: 'brightness(0.94)' },
                                ...focusRing,
                            }}
                        >
                            {WA_ICON} Ask on WhatsApp
                        </Box>
                    </Box>
                </Box>

                {/* Video stage */}
                <Box sx={{ width: { xs: '100%', md: 'min(380px, 34vw)', lg: 400 }, maxWidth: 420, justifySelf: { xs: 'center', md: 'end' } }}>
                    <Box
                        sx={{
                            position: 'relative',
                            aspectRatio: '4 / 5',
                                                        mx: 'auto',
                            borderRadius: '14px',
                            overflow: 'hidden',
                            bgcolor: '#DCE8F2',
                            boxShadow: '0 18px 40px rgba(9, 43, 79, 0.12)',
                        }}
                    >
                        {CLIPS.map((clip, i) => (
                            <Box
                                key={clip.id}
                                component="video"
                                ref={(el) => {
                                    videoRefs.current[i] = el;
                                }}
                                src={loaded.has(i) ? clip.src : undefined}
                                poster={clip.poster}
                                muted
                                playsInline
                                loop
                                preload={i === active ? 'auto' : 'metadata'}
                                disablePictureInPicture
                                aria-hidden={i !== active}
                                aria-label={clip.label}
                                sx={{
                                    position: 'absolute',
                                    inset: 0,
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    opacity: i === active ? 1 : 0,
                                    transition: reduceMotion ? 'none' : 'opacity 0.9s ease',
                                }}
                            />
                        ))}

                    </Box>

                </Box>
            </Box>

            {/* Value strip */}
            <Box sx={{ bgcolor: '#FFFFFF', borderBottom: `1px solid ${C.hairline}` }}>
                <Box
                    sx={{
                        maxWidth: 1920,
                        mx: 'auto',
                        py: { xs: 1.4, sm: 2, md: 2.4 },
                        px: { xs: 1.5, sm: 3, md: 4 },
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: { xs: 0.8, sm: 2, md: 3 },
                    }}
                >
                    {VALUES.map(({ icon: Icon, title, text }, i) => (
                        <Box
                            key={title}
                            sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                alignItems: 'center',
                                justifyContent: 'center',
                                textAlign: { xs: 'center', sm: 'left' },
                                gap: { xs: 0.5, sm: 1.2 },
                                ...(i === 1 && { borderLeft: `1px solid ${C.hairline}`, borderRight: `1px solid ${C.hairline}` }),
                            }}
                        >
                            <Box sx={{ color: C.ink, display: 'flex' }}>
                                <Icon size={19} strokeWidth={1.8} />
                            </Box>
                            <Box>
                                <Typography sx={{ fontFamily: DISPLAY, fontSize: { xs: '0.72rem', sm: '0.82rem', md: '0.88rem' }, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>
                                    {title}
                                </Typography>
                                <Typography sx={{ display: { xs: 'none', sm: 'block' }, fontFamily: SANS, fontSize: { sm: '0.7rem', md: '0.76rem' }, color: C.graphite, lineHeight: 1.3 }}>
                                    {text}
                                </Typography>
                            </Box>
                        </Box>
                    ))}
                </Box>
            </Box>
        </Box>
    );
};

export default HeroSection;
