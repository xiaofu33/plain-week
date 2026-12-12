import { useRef } from 'react';
import { DayColumn } from '@/components/planner/day-column';
import { SomedaySection } from '@/components/planner/someday-section';
import { useScrollToToday } from '@/hooks/use-scroll-to-today';
import { useWeekTasks } from '@/hooks/use-tasks';
import { weekDateKeys } from '@/lib/db/dates';

type Props = {
    weekStart: Date;
    /** 'YYYY-MM-DD' of today, to highlight it. */
    today: string;
    onOpenTask: (taskId: string) => void;
    /** Incremented when the poster intro crosses 25% to trigger a light reveal. */
    revealCount?: number;
};

/**
 * Tweek-inspired weekly layout with exact ruled-line alignment:
 *
 * - Top section (desktop): 6 equal columns. Monday–Friday have a 1-row header
 *   + 10 ruled rows (11 rows total). The 6th column stacks Saturday (1-row
 *   header + 5 rows = 6 rows) directly over Sunday (1-row header + 4 rows =
 *   5 rows), so Sunday's divider aligns with row 6 and its bottom rule aligns
 *   with row 10 of Monday–Friday.
 * - Bottom section: custom undated task columns in a wrapping 3-column grid
 *   (6 ruled rows per column by default).
 */
export function WeekGrid({
    weekStart,
    today,
    onOpenTask,
    revealCount = 0,
}: Props) {
    const tasks = useWeekTasks(weekStart);
    const grid = useRef<HTMLDivElement>(null);
    const days = weekDateKeys(weekStart);
    const weekdays = days.slice(0, 5);
    const weekend = days.slice(5);
    // Right after a week change `tasks` still holds the previous week's days.
    const loaded = tasks?.[days[0]] !== undefined;
    useScrollToToday(grid, {
        weekStartKey: days[0],
        showsToday: days.includes(today),
        ready: loaded,
    });

    return (
        <div ref={grid} className="flex flex-col">
            <div className="grid grid-cols-1 gap-x-5 gap-y-8 lg:grid-cols-6 lg:gap-y-0">
                {weekdays.map((date, dayIndex) => (
                    <DayColumn
                        key={date}
                        date={date}
                        tasks={tasks?.[date]}
                        isToday={date === today}
                        onOpenTask={onOpenTask}
                        revealCount={revealCount}
                        dayIndex={dayIndex}
                        listClassName="lg:min-h-[calc(var(--spacing-row)*10)]"
                    />
                ))}
                <div className="flex min-w-0 flex-col gap-y-8 lg:gap-y-0">
                    {weekend.map((date, index) => (
                        <DayColumn
                            key={date}
                            date={date}
                            tasks={tasks?.[date]}
                            isToday={date === today}
                            onOpenTask={onOpenTask}
                            revealCount={revealCount}
                            dayIndex={5 + index}
                            className={index === 1 ? 'lg:flex-1' : undefined}
                            listClassName={
                                index === 0
                                    ? 'lg:min-h-[calc(var(--spacing-row)*5)]'
                                    : 'lg:min-h-[calc(var(--spacing-row)*4)]'
                            }
                        />
                    ))}
                </div>
            </div>
            <SomedaySection
                weekStart={weekStart}
                today={today}
                onOpenTask={onOpenTask}
                className="mt-8 lg:mt-10"
            />
        </div>
    );
}
