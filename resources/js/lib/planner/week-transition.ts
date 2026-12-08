import { toDateKey } from '@/lib/db/dates';

export type WeekSlideDirection = 'previous' | 'next';

/**
 * Tweek-style two-phase week switch timing:
 * 7 day columns slide out 32px + fade (120ms), swap week state at midpoint,
 * then slide in from 32px + fade (180ms), while the week number fades in place
 * and Someday stays stationary.
 */
const WEEK_MOTION = {
    shiftPx: 32,
    leaveMs: 120,
    enterMs: 180,
    easing: 'ease',
} as const;

let inFlight = false;

/**
 * Returns the visual direction from `from` to `to`, or `null` when both dates
 * fall on the same week start.
 */
export function directionBetweenWeeks(
    from: Date,
    to: Date,
): WeekSlideDirection | null {
    const fromKey = toDateKey(from);
    const toKey = toDateKey(to);

    if (toKey === fromKey) {
        return null;
    }

    return toKey > fromKey ? 'next' : 'previous';
}

export function prefersReducedMotion(): boolean {
    return (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}

function isRtlDocument(): boolean {
    return (
        typeof document !== 'undefined' &&
        document.documentElement.dir === 'rtl'
    );
}

function getAnimatableElements(): {
    days: HTMLElement[];
    weekNumbers: HTMLElement[];
} {
    if (typeof document === 'undefined') {
        return { days: [], weekNumbers: [] };
    }

    const days = Array.from(
        document.querySelectorAll<HTMLElement>('[data-week-day="true"]'),
    ).filter((el) => typeof el.animate === 'function');

    const weekNumbers = Array.from(
        document.querySelectorAll<HTMLElement>('[data-week-number="true"]'),
    ).filter((el) => typeof el.animate === 'function');

    return { days, weekNumbers };
}

function waitAnimations(
    animations: Animation[],
    fallbackMs: number,
): Promise<void> {
    if (animations.length === 0) {
        return Promise.resolve();
    }

    return new Promise((resolve) => {
        const timer = setTimeout(resolve, fallbackMs + 16);

        void Promise.allSettled(animations.map((a) => a.finished)).then(() => {
            clearTimeout(timer);
            resolve();
        });
    });
}

function cancelAll(animations: Animation[]): void {
    for (const animation of animations) {
        try {
            animation.cancel();
        } catch {
            // Ignore animations already detached from the DOM.
        }
    }
}

/**
 * Runs the Tweek-style leave -> swap -> enter transition via the Web
 * Animations API. Rapid clicks while a transition is already in flight skip
 * starting a second animation and apply the state update immediately so no
 * clicks are dropped.
 */
export function runWeekSlideTransition(
    direction: WeekSlideDirection,
    applyUpdate: () => void,
): void {
    if (inFlight || prefersReducedMotion()) {
        applyUpdate();

        return;
    }

    const { days, weekNumbers } = getAnimatableElements();

    if (days.length === 0) {
        applyUpdate();

        return;
    }

    inFlight = true;

    const sign = (direction === 'next' ? 1 : -1) * (isRtlDocument() ? -1 : 1);
    const { shiftPx, leaveMs, enterMs, easing } = WEEK_MOTION;

    const leaveAnimations: Animation[] = [
        ...days.map((el) =>
            el.animate(
                [
                    { opacity: 1, transform: 'translateX(0)' },
                    {
                        opacity: 0,
                        transform: `translateX(${-sign * shiftPx}px)`,
                    },
                ],
                { duration: leaveMs, easing, fill: 'forwards' },
            ),
        ),
        ...weekNumbers.map((el) =>
            el.animate([{ opacity: 1 }, { opacity: 0 }], {
                duration: leaveMs,
                easing,
                fill: 'forwards',
            }),
        ),
    ];

    void (async () => {
        try {
            await waitAnimations(leaveAnimations, leaveMs);

            // Swap the week synchronously and immediately start the enter
            // animation in the same turn so newly mounted day columns never
            // flash at opacity 1 before sliding in.
            applyUpdate();
            cancelAll(leaveAnimations);

            const nextTargets = getAnimatableElements();
            const enterAnimations: Animation[] = [
                ...nextTargets.days.map((el) =>
                    el.animate(
                        [
                            {
                                opacity: 0,
                                transform: `translateX(${sign * shiftPx}px)`,
                            },
                            { opacity: 1, transform: 'translateX(0)' },
                        ],
                        { duration: enterMs, easing, fill: 'forwards' },
                    ),
                ),
                ...nextTargets.weekNumbers.map((el) =>
                    el.animate([{ opacity: 0 }, { opacity: 1 }], {
                        duration: enterMs,
                        easing,
                        fill: 'forwards',
                    }),
                ),
            ];

            await waitAnimations(enterAnimations, enterMs);
            cancelAll(enterAnimations);
        } finally {
            cancelAll(leaveAnimations);
            inFlight = false;
        }
    })();
}
