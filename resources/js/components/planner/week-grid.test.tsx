// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import { ScopePromptProvider } from '@/components/planner/scope-prompt';
import { WeekGrid } from '@/components/planner/week-grid';
import { wipeLocalDatabase } from '@/lib/db/database';

describe('WeekGrid', () => {
    beforeEach(() => wipeLocalDatabase());
    afterEach(cleanup);

    it('renders 6-column week (Sat/Sun split) above the 3-column undated section', async () => {
        render(
            <ScopePromptProvider>
                <WeekGrid
                    weekStart={new Date(2026, 9, 12)}
                    today="2026-10-15"
                    onOpenTask={() => {}}
                />
            </ScopePromptProvider>,
        );

        const sections = await screen.findAllByRole('region');

        expect(
            sections.map((section) => section.getAttribute('aria-label')),
        ).toEqual([
            'Mon 12 Oct',
            'Tue 13 Oct',
            'Wed 14 Oct',
            'Thu 15 Oct',
            'Fri 16 Oct',
            'Sat 17 Oct',
            'Sun 18 Oct',
            'Tasks without a date',
            'Someday',
            'Column 2',
            'Column 3',
        ]);

        const weekRow = sections[0].parentElement?.className;
        expect(weekRow).toContain('lg:grid-cols-6');
        // Saturday and Sunday share the 6th column container.
        expect(sections[5].parentElement).toBe(sections[6].parentElement);
        expect(sections[5].parentElement?.parentElement).toBe(
            sections[0].parentElement,
        );
    });
});
