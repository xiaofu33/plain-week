// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import {
    DEFAULT_INTRO_LAYERS,
    INTRO_SEEN_STORAGE_KEY,
    POSTER_BG_COLOR,
    PosterRevealIntro,
    clearIntroSeen,
} from './poster-reveal-intro';

function stubReducedMotion(reduce: boolean) {
    vi.stubGlobal(
        'matchMedia',
        vi.fn((query: string) => ({
            matches: query.includes('prefers-reduced-motion') ? reduce : false,
        })),
    );
}

describe('PosterRevealIntro', () => {
    beforeEach(() => {
        clearIntroSeen();
        document.body.style.overflow = '';
        stubReducedMotion(false);
    });

    afterEach(() => {
        cleanup();
        clearIntroSeen();
        document.body.style.overflow = '';
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('renders crisp typography with layered transparent sprites and locks body overflow', () => {
        render(<PosterRevealIntro />);

        const dialog = screen.getByRole('dialog', {
            name: 'Plain Week intro',
        });
        expect(dialog).not.toBeNull();
        expect(document.body.style.overflow).toBe('hidden');
        expect(screen.getByRole('heading', { name: 'PLAIN WEEK' })).not.toBeNull();

        const paper = screen.getByRole('img', {
            name: 'Plain Week folded paper weekly planner',
        });
        expect(paper.getAttribute('src')).toBe(DEFAULT_INTRO_LAYERS.paper);
        expect(paper.getAttribute('loading')).toBe('eager');
        expect(paper.getAttribute('draggable')).toBe('false');
        expect(paper.className).toContain('object-contain');

        const character = screen.getByRole('img', {
            name: 'Plain Week mascot planning the week',
        });
        expect(character.getAttribute('src')).toBe(
            DEFAULT_INTRO_LAYERS.character,
        );

        expect(screen.getByText('SCROLL TO UNFOLD ↓')).not.toBeNull();
        expect(screen.getByRole('button', { name: /SKIP/i })).not.toBeNull();

        const backdrop = dialog.firstElementChild as HTMLElement | null;
        expect(backdrop?.style.backgroundColor).toBeTruthy();
        expect(POSTER_BG_COLOR).toBe('#1849C6');
    });

    it('falls back seamlessly to hero-poster.webp if a layered sprite fails to load', () => {
        render(<PosterRevealIntro />);

        const paper = screen.getByRole('img', {
            name: 'Plain Week folded paper weekly planner',
        });
        fireEvent.error(paper);

        const fallback = screen.getByRole('img', {
            name: 'Plain Week — Simple as Paper',
        });
        expect(fallback.getAttribute('src')).toBe('/images/hero-poster.webp');
        expect(fallback.className).toContain('object-contain');
    });

    it('skips rendering when prefers-reduced-motion is enabled', () => {
        stubReducedMotion(true);
        render(<PosterRevealIntro />);

        expect(
            screen.queryByRole('dialog', { name: 'Plain Week intro' }),
        ).toBeNull();
        expect(document.body.style.overflow).toBe('');
    });

    it('skips rendering when already seen in the current session', () => {
        window.sessionStorage.setItem(INTRO_SEEN_STORAGE_KEY, '1');
        render(<PosterRevealIntro oncePerSession />);

        expect(
            screen.queryByRole('dialog', { name: 'Plain Week intro' }),
        ).toBeNull();
    });

    it('smoothly completes on SKIP, fires callbacks, unmounts, and restores overflow', async () => {
        const frames = new Map<number, FrameRequestCallback>();
        let nextId = 1;
        let currentTime = 0;

        vi.stubGlobal(
            'requestAnimationFrame',
            vi.fn((cb: FrameRequestCallback) => {
                const id = nextId++;
                frames.set(id, cb);

                return id;
            }),
        );
        vi.stubGlobal(
            'cancelAnimationFrame',
            vi.fn((id: number) => {
                frames.delete(id);
            }),
        );

        const flushFrame = (deltaMs: number) => {
            currentTime += deltaMs;
            const pending = Array.from(frames.entries());
            frames.clear();
            for (const [, cb] of pending) {
                cb(currentTime);
            }
        };

        const onRevealStart = vi.fn();
        const onComplete = vi.fn();
        const user = userEvent.setup();

        render(
            <PosterRevealIntro
                onRevealStart={onRevealStart}
                onComplete={onComplete}
            />,
        );

        await user.click(screen.getByRole('button', { name: /SKIP/i }));

        act(() => {
            for (let i = 0; i < 40; i++) {
                flushFrame(20);
            }
        });

        expect(onRevealStart).toHaveBeenCalledOnce();
        expect(onComplete).toHaveBeenCalledOnce();
        expect(window.sessionStorage.getItem(INTRO_SEEN_STORAGE_KEY)).toBe('1');
        expect(
            screen.queryByRole('dialog', { name: 'Plain Week intro' }),
        ).toBeNull();
        expect(document.body.style.overflow).toBe('');
    });

    it('triggers smooth skip on Escape key', async () => {
        const frames = new Map<number, FrameRequestCallback>();
        let nextId = 1;
        let currentTime = 0;

        vi.stubGlobal(
            'requestAnimationFrame',
            vi.fn((cb: FrameRequestCallback) => {
                const id = nextId++;
                frames.set(id, cb);

                return id;
            }),
        );
        vi.stubGlobal(
            'cancelAnimationFrame',
            vi.fn((id: number) => {
                frames.delete(id);
            }),
        );

        const onComplete = vi.fn();
        const user = userEvent.setup();

        render(<PosterRevealIntro onComplete={onComplete} />);
        await user.keyboard('{Escape}');

        act(() => {
            for (let i = 0; i < 40; i++) {
                currentTime += 20;
                const pending = Array.from(frames.entries());
                frames.clear();
                for (const [, cb] of pending) {
                    cb(currentTime);
                }
            }
        });

        expect(onComplete).toHaveBeenCalledOnce();
        expect(
            screen.queryByRole('dialog', { name: 'Plain Week intro' }),
        ).toBeNull();
    });

    it('pulls the poster curtain back down when scrolling up at the top of the planner', () => {
        window.sessionStorage.setItem(INTRO_SEEN_STORAGE_KEY, '1');
        render(<PosterRevealIntro oncePerSession allowReverseOnScrollUp />);

        expect(
            screen.queryByRole('dialog', { name: 'Plain Week intro' }),
        ).toBeNull();

        act(() => {
            fireEvent.wheel(window, { deltaY: -80 });
        });

        expect(
            screen.getByRole('dialog', { name: 'Plain Week intro' }),
        ).not.toBeNull();
    });
});
