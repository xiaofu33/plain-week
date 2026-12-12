import { useEffect, useRef, useState } from 'react';

/** Session storage key controlling once-per-session auto-open on initial load. */
export const INTRO_SEEN_STORAGE_KEY = 'plain-week:intro-seen';

/**
 * Cobalt blue backdrop matching the vintage poster surface.
 * Adjust this hex value if you fine-tune the poster palette.
 */
export const POSTER_BG_COLOR = '#1849C6';

/**
 * Total scroll track height in `dvh`.
 * Extended to 420dvh so each of the 6 sequential acts gets comfortable scroll travel.
 */
export const INTRO_TRACK_HEIGHT_DVH = 420;

export type IntroLayerAssets = {
    character: string;
    paper: string;
    pencil: string;
    clock: string;
    badge: string;
};

export const DEFAULT_INTRO_LAYERS: IntroLayerAssets = {
    character: '/images/intro/character.png',
    paper: '/images/intro/paper.png',
    pencil: '/images/intro/pencil.png',
    clock: '/images/intro/clock.png',
    badge: '/images/intro/badge-7days.png',
};

const ENTRY_DURATION_MS = 820;
const SKIP_DURATION_MS = 640;
const DAMPING_SPEED = 11;
const MAX_TILT_DEG = 2;
const MAX_PARALLAX_PX = 18;
/** Accumulated upward wheel delta (px) at scrollTop=0 needed to pull the curtain back down. */
const PULL_BACK_WHEEL_THRESHOLD = 45;
/** Touch downward pull distance (px) at scrollTop=0 needed on touch devices. */
const PULL_BACK_TOUCH_THRESHOLD = 48;

export type PosterRevealIntroProps = {
    /** Layered transparent PNG assets under `public/images/intro/`. */
    layers?: Partial<IntroLayerAssets>;
    /** Fallback single-image poster when layered PNGs are not yet placed. */
    fallbackPosterSrc?: string;
    /** Cobalt blue backdrop color (default: `#1849C6`). */
    backgroundColor?: string;
    /** Only auto-open once per browser session via `sessionStorage` (default: `true`). */
    oncePerSession?: boolean;
    /** Allow scrolling up at the top of the planner to smoothly pull the poster back down (default: `true`). */
    allowReverseOnScrollUp?: boolean;
    /** Called once per unfold when the final curtain reveal begins (76% progress). */
    onRevealStart?: () => void;
    /** Called when reveal progress reaches 98%+ and the curtain closes. */
    onComplete?: () => void;
};

function clamp01(value: number): number {
    if (value <= 0) {
        return 0;
    }

    if (value >= 1) {
        return 1;
    }

    return value;
}

/** Maps a global scroll progress [0, 1] into a local segment [start, end] -> [0, 1]. */
function segment(progress: number, start: number, end: number): number {
    return clamp01((progress - start) / (end - start));
}

function lerp(start: number, end: number, t: number): number {
    return start + (end - start) * t;
}

function easeOutCubic(t: number): number {
    const inv = 1 - clamp01(t);

    return 1 - inv * inv * inv;
}

function easeInCubic(t: number): number {
    const x = clamp01(t);

    return x * x * x;
}

function easeInOutCubic(t: number): number {
    const x = clamp01(t);

    return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

/** Slight anticipation dip before launching (feels physical and playful). */
function easeInBack(t: number, overshoot = 1.35): number {
    const x = clamp01(t);

    return (overshoot + 1) * x * x * x - overshoot * x * x;
}

/** Staggered sub-progress [0, 1] inside the initial entry window. */
function staggeredEntry(
    elapsedMs: number,
    delayMs: number,
    durationMs: number,
): number {
    return easeOutCubic((elapsedMs - delayMs) / durationMs);
}

/** Returns true if the event target is inside an open dialog/menu or a scrolled inner list. */
function isInsideScrolledOrModalArea(target: EventTarget | null): boolean {
    if (window.scrollY > 1) {
        return true;
    }

    if (document.querySelector('[role="dialog"][data-state="open"]')) {
        return true;
    }

    if (!(target instanceof Element)) {
        return false;
    }

    if (target.closest('[role="dialog"], [role="menu"], [role="listbox"]')) {
        return true;
    }

    let node: Element | null = target;
    while (node && node !== document.body && node !== document.documentElement) {
        if (node.scrollTop > 1) {
            return true;
        }

        node = node.parentElement;
    }

    return false;
}

export function prefersReducedMotion(): boolean {
    if (
        typeof window === 'undefined' ||
        typeof window.matchMedia !== 'function'
    ) {
        return false;
    }

    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function hasSeenIntro(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    try {
        return window.sessionStorage.getItem(INTRO_SEEN_STORAGE_KEY) === '1';
    } catch {
        return false;
    }
}

export function markIntroSeen(): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.sessionStorage.setItem(INTRO_SEEN_STORAGE_KEY, '1');
    } catch {
        // Ignore storage errors in restricted browsing contexts.
    }
}

export function clearIntroSeen(): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.sessionStorage.removeItem(INTRO_SEEN_STORAGE_KEY);
    } catch {
        // Ignore storage errors in restricted browsing contexts.
    }
}

type OpenMode = 'closed' | 'initial' | 'reversed';

/**
 * Standalone fixed curtain ("方案 A：实体海报揭幕 · 6 幕双向可还原编排版") rendered
 * alongside the planner rather than wrapping it, preserving `@dnd-kit` coordinates and
 * Radix dialog layering.
 *
 * - Scrolling down plays Acts 1 -> 6 one element at a time and unmounts the curtain at >= 98%.
 * - Scrolling up at the top of the planner smoothly pulls the curtain back down in reverse
 *   (from 96% -> 0%), re-assembling every element onto the poster board.
 */
export function PosterRevealIntro({
    layers,
    fallbackPosterSrc = '/images/hero-poster.webp',
    backgroundColor = POSTER_BG_COLOR,
    oncePerSession = true,
    allowReverseOnScrollUp = true,
    onRevealStart,
    onComplete,
}: PosterRevealIntroProps) {
    const [openMode, setOpenMode] = useState<OpenMode>(() => {
        if (prefersReducedMotion()) {
            return 'closed';
        }

        if (oncePerSession && hasSeenIntro()) {
            return 'closed';
        }

        return 'initial';
    });
    const [useFallbackPoster, setUseFallbackPoster] = useState(false);

    const visible = openMode !== 'closed';
    const openedFromReverse = openMode === 'reversed';

    const resolvedLayers: IntroLayerAssets = {
        character: layers?.character ?? DEFAULT_INTRO_LAYERS.character,
        paper: layers?.paper ?? DEFAULT_INTRO_LAYERS.paper,
        pencil: layers?.pencil ?? DEFAULT_INTRO_LAYERS.pencil,
        clock: layers?.clock ?? DEFAULT_INTRO_LAYERS.clock,
        badge: layers?.badge ?? DEFAULT_INTRO_LAYERS.badge,
    };

    const scrollRef = useRef<HTMLDivElement | null>(null);
    const backdropRef = useRef<HTMLDivElement | null>(null);
    const cardRef = useRef<HTMLDivElement | null>(null);
    const hintRef = useRef<HTMLDivElement | null>(null);
    const progressBarRef = useRef<HTMLDivElement | null>(null);
    const skipButtonRef = useRef<HTMLButtonElement | null>(null);

    // Typography & edge metadata refs.
    const titleRef = useRef<HTMLDivElement | null>(null);
    const metaLeftRef = useRef<HTMLDivElement | null>(null);
    const metaBottomRef = useRef<HTMLDivElement | null>(null);
    const metaRightRef = useRef<HTMLDivElement | null>(null);

    // 5 independent illustration layer refs.
    const pencilRef = useRef<HTMLImageElement | null>(null);
    const clockRef = useRef<HTMLImageElement | null>(null);
    const badgeRef = useRef<HTMLImageElement | null>(null);
    const paperRef = useRef<HTMLImageElement | null>(null);
    const characterRef = useRef<HTMLImageElement | null>(null);

    const skipActionRef = useRef<(() => void) | null>(null);
    const onRevealStartRef = useRef(onRevealStart);
    const onCompleteRef = useRef(onComplete);

    useEffect(() => {
        onRevealStartRef.current = onRevealStart;
        onCompleteRef.current = onComplete;
    }, [onRevealStart, onComplete]);

    // When closed, listen for a deliberate upward scroll at scrollTop=0 to pull the poster back down.
    useEffect(() => {
        if (visible || !allowReverseOnScrollUp || prefersReducedMotion()) {
            return;
        }

        let upwardAccum = 0;
        let resetTimer: number | null = null;
        let touchStartY: number | null = null;
        let touchBlocked = false;

        const resetAccum = () => {
            upwardAccum = 0;
            if (resetTimer !== null) {
                window.clearTimeout(resetTimer);
                resetTimer = null;
            }
        };

        const handleWheel = (event: WheelEvent) => {
            if (event.deltaY >= 0 || event.ctrlKey || event.metaKey) {
                resetAccum();

                return;
            }

            if (isInsideScrolledOrModalArea(event.target)) {
                resetAccum();

                return;
            }

            upwardAccum += -event.deltaY;

            if (resetTimer !== null) {
                window.clearTimeout(resetTimer);
            }
            resetTimer = window.setTimeout(() => {
                upwardAccum = 0;
                resetTimer = null;
            }, 260);

            if (upwardAccum >= PULL_BACK_WHEEL_THRESHOLD) {
                resetAccum();
                setOpenMode('reversed');
            }
        };

        const handleTouchStart = (event: TouchEvent) => {
            if (event.touches.length !== 1) {
                touchStartY = null;

                return;
            }

            touchBlocked = isInsideScrolledOrModalArea(event.target);
            touchStartY = touchBlocked ? null : event.touches[0].clientY;
        };

        const handleTouchMove = (event: TouchEvent) => {
            if (touchStartY === null || touchBlocked || event.touches.length !== 1) {
                return;
            }

            const pullDownDistance = event.touches[0].clientY - touchStartY;
            if (pullDownDistance >= PULL_BACK_TOUCH_THRESHOLD) {
                touchStartY = null;
                setOpenMode('reversed');
            }
        };

        const handleTouchEnd = () => {
            touchStartY = null;
            touchBlocked = false;
        };

        window.addEventListener('wheel', handleWheel, { passive: true });
        window.addEventListener('touchstart', handleTouchStart, {
            passive: true,
        });
        window.addEventListener('touchmove', handleTouchMove, {
            passive: true,
        });
        window.addEventListener('touchend', handleTouchEnd, { passive: true });

        return () => {
            resetAccum();
            window.removeEventListener('wheel', handleWheel);
            window.removeEventListener('touchstart', handleTouchStart);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
        };
    }, [visible, allowReverseOnScrollUp]);

    useEffect(() => {
        if (!visible) {
            return;
        }

        const previousBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const scrollEl = scrollRef.current;
        let rafId: number | null = null;
        let lastFrameTime: number | null = null;
        let entryStartTime: number | null = null;

        // If pulled back from the planner, start near the top of Act 6 and glide smoothly into view.
        let targetProgress = openedFromReverse ? 0.86 : 0;
        let progress = openedFromReverse ? 0.96 : 0;

        if (scrollEl && openedFromReverse) {
            const maxScroll = scrollEl.scrollHeight - scrollEl.clientHeight;
            if (maxScroll > 0) {
                scrollEl.scrollTop = Math.round(maxScroll * targetProgress);
            }
        }

        // Normalized desktop mouse position [-1, 1] for 3D tilt + layered parallax.
        let targetMouseX = 0;
        let targetMouseY = 0;
        let mouseX = 0;
        let mouseY = 0;

        let skipping = false;
        let skipStartTime: number | null = null;
        let skipStartProgress = 0;

        // Only fire onRevealStart when scrolling forward past 76% (not on reverse pull-back).
        let revealTriggered = openedFromReverse;
        let completed = false;

        const applyVisuals = (elapsedMs: number) => {
            const cardEl = cardRef.current;
            const backdropEl = backdropRef.current;
            const hintEl = hintRef.current;
            const progressBarEl = progressBarRef.current;
            const skipBtnEl = skipButtonRef.current;

            const cardEntry = openedFromReverse
                ? 1
                : staggeredEntry(elapsedMs, 0, 620);

            // Mouse parallax & 3D tilt only at rest (progress < 0.14), damping smoothly to 0 on scroll.
            const mouseWeight = clamp01(1 - progress / 0.14);
            const px = mouseX * MAX_PARALLAX_PX * mouseWeight;
            const py = mouseY * MAX_PARALLAX_PX * mouseWeight;
            const tiltY = mouseX * MAX_TILT_DEG * mouseWeight;
            const tiltX = -mouseY * MAX_TILT_DEG * mouseWeight;

            // --- Act 6 (74% -> 98%): Final cobalt board lift & curtain fade ---
            const boardLiftT = easeOutCubic(segment(progress, 0.74, 0.88));
            const boardUnfoldT = easeInOutCubic(segment(progress, 0.8, 0.98));
            const liftScale = lerp(1, 0.93, boardLiftT);
            const borderRadius = lerp(0, 28, boardLiftT);
            const cardTranslateY = lerp(0, -112, boardUnfoldT);

            if (cardEl) {
                const entryScale = lerp(1.03, 1, cardEntry);
                const combinedScale = entryScale * liftScale;
                cardEl.style.opacity = `${cardEntry.toFixed(4)}`;
                cardEl.style.borderRadius = `${borderRadius.toFixed(2)}px`;
                cardEl.style.transform = `translate3d(0, ${cardTranslateY.toFixed(3)}%, 0) scale(${combinedScale.toFixed(4)}) rotateX(${tiltX.toFixed(3)}deg) rotateY(${tiltY.toFixed(3)}deg)`;

                if (boardLiftT > 0.001) {
                    const primaryAlpha = (0.42 * boardLiftT).toFixed(3);
                    const secondaryAlpha = (0.24 * boardLiftT).toFixed(3);
                    cardEl.style.boxShadow = `0 32px 72px -18px rgba(8, 22, 68, ${primaryAlpha}), 0 10px 24px -10px rgba(8, 22, 68, ${secondaryAlpha})`;
                } else {
                    cardEl.style.boxShadow = 'none';
                }
            }

            // --- Act 1 (0% -> 16%): Edge typography slides outward one by one ---
            const metaLeftExit = easeInCubic(segment(progress, 0.02, 0.14));
            const metaBottomExit = easeInCubic(segment(progress, 0.04, 0.15));
            const metaRightExit = easeInCubic(segment(progress, 0.03, 0.16));

            if (metaLeftRef.current) {
                const e = openedFromReverse
                    ? 1
                    : staggeredEntry(elapsedMs, 140, 480);
                const tx = -metaLeftExit * 72;
                const ty = lerp(10, 0, e) + metaLeftExit * 20;
                metaLeftRef.current.style.opacity = `${(e * (1 - metaLeftExit)).toFixed(4)}`;
                metaLeftRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
            }

            if (metaBottomRef.current) {
                const e = openedFromReverse
                    ? 1
                    : staggeredEntry(elapsedMs, 160, 480);
                const ty = lerp(10, 0, e) + metaBottomExit * 48;
                metaBottomRef.current.style.opacity = `${(e * (1 - metaBottomExit)).toFixed(4)}`;
                metaBottomRef.current.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0)`;
            }

            if (metaRightRef.current) {
                const e = openedFromReverse
                    ? 1
                    : staggeredEntry(elapsedMs, 140, 480);
                const tx = lerp(10, 0, e) + metaRightExit * 72;
                metaRightRef.current.style.opacity = `${(e * (1 - metaRightExit)).toFixed(4)}`;
                metaRightRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
            }

            // --- Act 2a (14% -> 26%): Clock twists slightly then rolls off to bottom-left ---
            const clockRaw = segment(progress, 0.14, 0.26);
            const clockExit = easeInBack(clockRaw, 1.15);
            const clockFade = 1 - easeInCubic(segment(progress, 0.2, 0.26));

            if (clockRef.current) {
                const e = openedFromReverse
                    ? 1
                    : staggeredEntry(elapsedMs, 150, 520);
                const tx = lerp(-14, 0, e) + px * 0.72 - clockExit * 240;
                const ty = lerp(16, 0, e) + py * 0.72 + clockExit * 130;
                const scale = lerp(0.88, 1, e) * lerp(1, 0.82, clockRaw);
                const rot = lerp(-10, 0, e) - clockExit * 52;
                clockRef.current.style.opacity = `${(e * clockFade).toFixed(4)}`;
                clockRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
            }

            // --- Act 2b (22% -> 34%): 7 DAYS stamp peels off & spins away to upper-right ---
            const badgeRaw = segment(progress, 0.22, 0.34);
            const badgeExit = easeInBack(badgeRaw, 1.2);
            const badgeFade = 1 - easeInCubic(segment(progress, 0.28, 0.34));

            if (badgeRef.current) {
                const e = openedFromReverse
                    ? 1
                    : staggeredEntry(elapsedMs, 180, 520);
                const tx = lerp(16, 0, e) + px * 0.85 + badgeExit * 260;
                const ty = lerp(10, 0, e) + py * 0.85 - badgeExit * 140;
                const scale = lerp(1.12, 1, e) * lerp(1, 0.84, badgeRaw);
                const rot = lerp(8, 0, e) + badgeExit * 44;
                badgeRef.current.style.opacity = `${(e * badgeFade).toFixed(4)}`;
                badgeRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
            }

            // --- Act 3 (32% -> 47%): Giant yellow pencil pulls cleanly out along its ~38deg shaft ---
            const pencilRaw = segment(progress, 0.32, 0.47);
            const pencilPull = easeInBack(pencilRaw, 1.0);
            const pencilFade = 1 - easeInCubic(segment(progress, 0.41, 0.47));

            if (pencilRef.current) {
                const e = openedFromReverse
                    ? 1
                    : staggeredEntry(elapsedMs, 90, 560);
                const tx = lerp(22, 0, e) + px * 0.55 + pencilPull * 310;
                const ty = lerp(18, 0, e) + py * 0.55 - pencilPull * 390;
                const rot = lerp(-4, 0, e) + pencilPull * 6;
                pencilRef.current.style.opacity = `${(e * pencilFade).toFixed(4)}`;
                pencilRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
            }

            // --- Act 4 (45% -> 62%): Seated character hops up & lifts off the paper ---
            const charRaw = segment(progress, 0.45, 0.62);
            const charHop = easeInBack(charRaw, 1.3);
            const charFade = 1 - easeInCubic(segment(progress, 0.55, 0.62));

            if (characterRef.current) {
                const e = openedFromReverse
                    ? 1
                    : staggeredEntry(elapsedMs, 120, 620);
                const tx = px * 1.45 - charHop * 28;
                const ty = lerp(-18, 0, e) + py * 1.45 - charHop * 460;
                const scale = lerp(0.95, 1, e) * lerp(1, 1.08, charRaw);
                const rot = charHop * 9;
                characterRef.current.style.opacity = `${(e * charFade).toFixed(4)}`;
                characterRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
            }

            // --- Act 5a (58% -> 72%): Giant "PLAIN WEEK" headline rises & fades ---
            const titleExit = easeInOutCubic(segment(progress, 0.58, 0.72));

            if (titleRef.current) {
                const e = openedFromReverse
                    ? 1
                    : staggeredEntry(elapsedMs, 0, 560);
                const tx = px * 0.28;
                const ty = lerp(-18, 0, e) + py * 0.28 - titleExit * 140;
                const scale = lerp(1, 1.06, titleExit);
                titleRef.current.style.opacity = `${(e * (1 - titleExit)).toFixed(4)}`;
                titleRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
            }

            // --- Act 5b (60% -> 84%): Folded paper briefly rises into focus, then unfolds upward ---
            const paperFocus = easeOutCubic(segment(progress, 0.6, 0.7));
            const paperLift = easeInOutCubic(segment(progress, 0.69, 0.84));
            const paperFade = 1 - easeInCubic(segment(progress, 0.77, 0.84));

            if (paperRef.current) {
                const e = openedFromReverse
                    ? 1
                    : staggeredEntry(elapsedMs, 40, 600);
                const tx = px * 0.9;
                const ty =
                    lerp(22, 0, e) +
                    py * 0.9 -
                    paperFocus * 24 -
                    paperLift * 460;
                const scale =
                    lerp(0.97, 1, e) *
                    lerp(1, 1.06, paperFocus) *
                    lerp(1, 0.94, paperLift);
                const rot = -paperLift * 4;
                paperRef.current.style.opacity = `${(e * paperFade).toFixed(4)}`;
                paperRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
            }

            // Backdrop fades smoothly over Act 6 (76% -> 94%).
            if (backdropEl) {
                const bgT = easeInOutCubic(segment(progress, 0.76, 0.94));
                backdropEl.style.opacity = `${(1 - bgT).toFixed(4)}`;
            }

            // Bottom scroll cue fades out within the first 8%.
            if (hintEl) {
                const hintEntry = openedFromReverse
                    ? 1
                    : staggeredEntry(elapsedMs, 260, 420);
                const hintFade = 1 - segment(progress, 0, 0.08);
                hintEl.style.opacity = `${(hintEntry * hintFade).toFixed(4)}`;
                hintEl.style.transform = `translate3d(0, ${(1 - hintFade) * 10}px, 0)`;
            }

            // Minimalist bottom hairline progress bar appears once scrolling begins, fades during Act 6.
            if (progressBarEl) {
                const barIn = segment(progress, 0.02, 0.08);
                const barOut = 1 - segment(progress, 0.76, 0.88);
                progressBarEl.style.opacity = `${(barIn * barOut).toFixed(4)}`;
                const fill =
                    progressBarEl.firstElementChild as HTMLElement | null;
                if (fill) {
                    fill.style.transform = `scaleX(${clamp01(progress / 0.92).toFixed(4)})`;
                }
            }

            // Skip pill remains accessible throughout Acts 1-5 and fades cleanly in Act 6.
            if (skipBtnEl) {
                const skipFade = 1 - segment(progress, 0.74, 0.88);
                skipBtnEl.style.opacity = `${(cardEntry * skipFade).toFixed(4)}`;
            }
        };

        const finishIntro = () => {
            if (completed) {
                return;
            }

            completed = true;
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }

            markIntroSeen();
            onCompleteRef.current?.();
            setOpenMode('closed');
        };

        const tick = (now: number) => {
            rafId = null;

            if (completed) {
                return;
            }

            if (entryStartTime === null) {
                entryStartTime = now;
            }

            const elapsedMs = now - entryStartTime;
            const dt =
                lastFrameTime === null
                    ? 1 / 60
                    : Math.min((now - lastFrameTime) / 1000, 0.05);
            lastFrameTime = now;

            if (skipping) {
                if (skipStartTime === null) {
                    skipStartTime = now;
                    skipStartProgress = progress;
                }

                const skipT = clamp01((now - skipStartTime) / SKIP_DURATION_MS);
                progress = lerp(skipStartProgress, 1, easeInOutCubic(skipT));
                targetProgress = progress;
                targetMouseX = 0;
                targetMouseY = 0;
            } else {
                const alpha = 1 - Math.exp(-DAMPING_SPEED * dt);
                progress += (targetProgress - progress) * alpha;

                if (Math.abs(targetProgress - progress) < 0.0005) {
                    progress = targetProgress;
                }
            }

            const mouseAlpha = 1 - Math.exp(-DAMPING_SPEED * dt);
            if (progress >= 0.14 || skipping) {
                targetMouseX = 0;
                targetMouseY = 0;
            }

            mouseX += (targetMouseX - mouseX) * mouseAlpha;
            mouseY += (targetMouseY - mouseY) * mouseAlpha;

            if (Math.abs(targetMouseX - mouseX) < 0.003) {
                mouseX = targetMouseX;
            }

            if (Math.abs(targetMouseY - mouseY) < 0.003) {
                mouseY = targetMouseY;
            }

            applyVisuals(elapsedMs);

            // Re-arm reveal callback if the user scrolled back up below 70%.
            if (revealTriggered && progress < 0.7) {
                revealTriggered = false;
            }

            if (!revealTriggered && progress >= 0.76) {
                revealTriggered = true;
                onRevealStartRef.current?.();
            }

            if (progress >= 0.98) {
                finishIntro();

                return;
            }

            const stillMoving =
                (!openedFromReverse && elapsedMs < ENTRY_DURATION_MS) ||
                skipping ||
                Math.abs(targetProgress - progress) > 0.0005 ||
                Math.abs(targetMouseX - mouseX) > 0.003 ||
                Math.abs(targetMouseY - mouseY) > 0.003;

            if (stillMoving) {
                rafId = window.requestAnimationFrame(tick);
            } else {
                lastFrameTime = null;
            }
        };

        const scheduleTick = () => {
            if (completed || rafId !== null) {
                return;
            }

            lastFrameTime = null;
            rafId = window.requestAnimationFrame(tick);
        };

        const handleScroll = () => {
            if (!scrollEl || skipping || completed) {
                return;
            }

            const maxScroll = scrollEl.scrollHeight - scrollEl.clientHeight;
            targetProgress =
                maxScroll > 0 ? clamp01(scrollEl.scrollTop / maxScroll) : 0;

            if (targetProgress >= 0.14) {
                targetMouseX = 0;
                targetMouseY = 0;
            }

            scheduleTick();
        };

        const handlePointerMove = (event: PointerEvent) => {
            if (
                event.pointerType !== 'mouse' ||
                skipping ||
                completed ||
                progress >= 0.14
            ) {
                return;
            }

            const width = window.innerWidth || 1;
            const height = window.innerHeight || 1;
            targetMouseX = Math.max(
                -1,
                Math.min(1, (event.clientX / width - 0.5) * 2),
            );
            targetMouseY = Math.max(
                -1,
                Math.min(1, (event.clientY / height - 0.5) * 2),
            );

            scheduleTick();
        };

        const handlePointerLeave = () => {
            if (targetMouseX === 0 && targetMouseY === 0) {
                return;
            }

            targetMouseX = 0;
            targetMouseY = 0;
            scheduleTick();
        };

        const triggerSkip = () => {
            if (skipping || completed) {
                return;
            }

            skipping = true;
            skipStartTime = null;
            skipStartProgress = progress;
            targetMouseX = 0;
            targetMouseY = 0;
            scheduleTick();
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' || event.key === 'Enter') {
                event.preventDefault();
                event.stopPropagation();
                triggerSkip();
            }
        };

        skipActionRef.current = triggerSkip;

        scrollEl?.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('pointermove', handlePointerMove, {
            passive: true,
        });
        document.documentElement.addEventListener(
            'pointerleave',
            handlePointerLeave,
        );
        window.addEventListener('keydown', handleKeyDown, { capture: true });

        // Kick off entry (or reverse glide-in) on mount; rAF stops automatically once settled.
        scheduleTick();

        return () => {
            skipActionRef.current = null;

            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }

            scrollEl?.removeEventListener('scroll', handleScroll);
            window.removeEventListener('pointermove', handlePointerMove);
            document.documentElement.removeEventListener(
                'pointerleave',
                handlePointerLeave,
            );
            window.removeEventListener('keydown', handleKeyDown, {
                capture: true,
            });
            document.body.style.overflow = previousBodyOverflow;
        };
    }, [visible, openedFromReverse]);

    if (!visible) {
        return null;
    }

    const handleLayerError = () => {
        setUseFallbackPoster(true);
    };

    return (
        <div
            data-test="poster-reveal-intro"
            role="dialog"
            aria-modal="true"
            aria-label="Plain Week intro"
            className="fixed inset-0 z-50"
        >
            {/* Full-viewport cobalt blue backdrop, fading smoothly during Act 6. */}
            <div
                ref={backdropRef}
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 will-change-[opacity]"
                style={{ backgroundColor }}
            />

            {/* Extended native scroll track (420dvh) preserving trackpad / wheel / touch inertia. */}
            <div
                ref={scrollRef}
                className="no-scrollbar fixed inset-0 overflow-y-auto overscroll-y-contain"
            >
                <div
                    className="relative w-full"
                    style={{ height: `${INTRO_TRACK_HEIGHT_DVH}dvh` }}
                >
                    <div
                        className="sticky top-0 flex h-dvh w-full items-center justify-center overflow-hidden"
                        style={{ perspective: '1400px' }}
                    >
                        <div
                            ref={cardRef}
                            className="relative flex h-full w-full items-center justify-center overflow-hidden select-none will-change-[transform,border-radius,box-shadow,opacity]"
                            style={{
                                backgroundColor,
                                opacity: openedFromReverse ? 1 : 0,
                                transform: openedFromReverse
                                    ? 'translate3d(0, -100%, 0) scale(0.93)'
                                    : 'scale(1.03)',
                            }}
                        >
                            {useFallbackPoster ? (
                                <img
                                    src={fallbackPosterSrc}
                                    alt="Plain Week — Simple as Paper"
                                    loading="eager"
                                    fetchPriority="high"
                                    draggable={false}
                                    className="h-full w-full object-contain select-none"
                                />
                            ) : (
                                <>
                                    {/* Layer 0: Vintage paper vignette, subtle fold creases, and crisp SVG grain. */}
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0"
                                        style={{
                                            backgroundImage:
                                                'radial-gradient(circle at 50% 44%, rgba(255, 255, 255, 0.08), rgba(7, 22, 74, 0.24) 100%)',
                                        }}
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-white/12 shadow-[0_1px_0_rgba(6,18,62,0.22)]"
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/10 shadow-[1px_0_0_rgba(6,18,62,0.18)]"
                                    />
                                    <svg
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08] mix-blend-overlay"
                                    >
                                        <filter id="plain-week-paper-grain">
                                            <feTurbulence
                                                type="fractalNoise"
                                                baseFrequency="0.85"
                                                numOctaves="2"
                                                stitchTiles="stitch"
                                            />
                                        </filter>
                                        <rect
                                            width="100%"
                                            height="100%"
                                            filter="url(#plain-week-paper-grain)"
                                        />
                                    </svg>

                                    {/* Layer 1: Razor-sharp giant display title (exits in Act 5a). */}
                                    <div
                                        ref={titleRef}
                                        className="pointer-events-none absolute inset-x-4 top-4 z-10 flex justify-center sm:inset-x-8 sm:top-6 will-change-[transform,opacity]"
                                    >
                                        <h1 className="w-full text-center font-sans text-[clamp(3.1rem,13.6vw,12.25rem)] leading-[0.86] font-black tracking-[-0.045em] text-[#F4F2EA] uppercase drop-shadow-[0_2px_0_rgba(8,22,68,0.18)]">
                                            PLAIN WEEK
                                        </h1>
                                    </div>

                                    {/* Layer 3: 5 independent transparent sprites leaving one-by-one. */}
                                    <div className="pointer-events-none relative z-20 mt-10 aspect-16/10 w-[min(92vw,1080px)] sm:mt-16">
                                        {/* Act 3: Giant yellow pencil pulls out diagonally up-right. */}
                                        <img
                                            ref={pencilRef}
                                            src={resolvedLayers.pencil}
                                            alt=""
                                            aria-hidden="true"
                                            loading="eager"
                                            fetchPriority="high"
                                            draggable={false}
                                            onError={handleLayerError}
                                            className="absolute top-[2%] left-[53%] z-10 w-[30%] object-contain will-change-[transform,opacity]"
                                        />

                                        {/* Act 2a: Analog clock rolls away bottom-left. */}
                                        <img
                                            ref={clockRef}
                                            src={resolvedLayers.clock}
                                            alt=""
                                            aria-hidden="true"
                                            loading="eager"
                                            fetchPriority="high"
                                            draggable={false}
                                            onError={handleLayerError}
                                            className="absolute bottom-[7%] left-[19%] z-10 w-[14%] object-contain will-change-[transform,opacity]"
                                        />

                                        {/* Act 2b: 7 DAYS stamp peels off upper-right. */}
                                        <img
                                            ref={badgeRef}
                                            src={resolvedLayers.badge}
                                            alt=""
                                            aria-hidden="true"
                                            loading="eager"
                                            fetchPriority="high"
                                            draggable={false}
                                            onError={handleLayerError}
                                            className="absolute top-[33%] left-[67%] z-20 w-[16%] object-contain will-change-[transform,opacity]"
                                        />

                                        {/* Act 5b: Accordion folded weekly planner paper focuses then unfolds upward. */}
                                        <img
                                            ref={paperRef}
                                            src={resolvedLayers.paper}
                                            alt="Plain Week folded paper weekly planner"
                                            loading="eager"
                                            fetchPriority="high"
                                            draggable={false}
                                            onError={handleLayerError}
                                            className="absolute top-[16%] left-[12%] z-20 w-[74%] object-contain will-change-[transform,opacity]"
                                        />

                                        {/* Act 4: Seated beanie character hops up off the paper. */}
                                        <img
                                            ref={characterRef}
                                            src={resolvedLayers.character}
                                            alt="Plain Week mascot planning the week"
                                            loading="eager"
                                            fetchPriority="high"
                                            draggable={false}
                                            onError={handleLayerError}
                                            className="absolute top-[4%] left-[37%] z-30 w-[26%] object-contain will-change-[transform,opacity]"
                                        />
                                    </div>

                                    {/* Act 1: Crisp edge typography exits outward first. */}
                                    <div
                                        ref={metaLeftRef}
                                        aria-hidden="true"
                                        className="pointer-events-none absolute bottom-6 left-5 z-30 flex flex-col items-start gap-1.5 text-[#F4F2EA] sm:bottom-8 sm:left-8 will-change-[transform,opacity]"
                                    >
                                        <span className="inline-flex items-center rounded-sm border-2 border-[#F4F2EA]/90 px-2.5 py-0.5 font-sans text-xs font-extrabold tracking-[0.12em] uppercase -rotate-3 sm:text-sm">
                                            PLAIN
                                        </span>
                                        <span className="font-sans text-xs font-bold tracking-[0.06em] uppercase sm:text-base">
                                            WEEKLY ROUTINE
                                        </span>
                                    </div>

                                    <div
                                        ref={metaBottomRef}
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-x-0 bottom-14 z-30 flex justify-center sm:bottom-16 will-change-[transform,opacity]"
                                    >
                                        <span className="font-mono text-xs font-bold tracking-[0.14em] text-[#F4F2EA]/95 uppercase sm:text-sm">
                                            MON → SUN
                                        </span>
                                    </div>

                                    <div
                                        ref={metaRightRef}
                                        aria-hidden="true"
                                        className="pointer-events-none absolute right-4 bottom-8 z-30 hidden text-[#F4F2EA]/95 sm:right-7 sm:block will-change-[transform,opacity]"
                                    >
                                        <span className="block font-sans text-sm font-bold tracking-[0.12em] uppercase [writing-mode:vertical-rl] lg:text-base">
                                            SIMPLE AS PAPER / 7 DAYS
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Minimal pill skip button (top-right). */}
            <button
                ref={skipButtonRef}
                type="button"
                data-test="poster-intro-skip"
                onClick={() => skipActionRef.current?.()}
                className="fixed top-5 right-5 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/20 px-3.5 py-1.5 font-mono text-xs font-medium tracking-[0.14em] text-white/90 uppercase backdrop-blur-md transition-colors hover:border-white/45 hover:bg-black/35 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none"
            >
                <span>SKIP</span>
                <span aria-hidden="true">↵</span>
            </button>

            {/* Minimal bottom scroll cue (fades out within the first 8%). */}
            <div
                ref={hintRef}
                aria-hidden="true"
                className="pointer-events-none fixed inset-x-0 bottom-5 z-10 flex justify-center will-change-[opacity,transform]"
            >
                <span className="rounded-full bg-black/20 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.2em] text-white/90 uppercase backdrop-blur-sm">
                    SCROLL TO UNFOLD ↓
                </span>
            </div>

            {/* Subtle hairline scroll progress bar during the 6-act sequence. */}
            <div
                ref={progressBarRef}
                aria-hidden="true"
                className="pointer-events-none fixed bottom-5 left-1/2 z-10 h-1 w-24 -translate-x-1/2 overflow-hidden rounded-full bg-white/20 opacity-0 backdrop-blur-sm will-change-[opacity]"
            >
                <div className="h-full w-full origin-left scale-x-0 rounded-full bg-white/85 will-change-transform" />
            </div>
        </div>
    );
}
