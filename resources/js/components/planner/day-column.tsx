import { TaskList } from '@/components/planner/task-list';
import { t } from '@/lib/i18n';
import { formatDay, formatWeekday } from '@/lib/planner/format';
import type { PlannerTask } from '@/lib/recurrence/expand';
import { cn } from '@/lib/utils';

type Props = {
    /** 'YYYY-MM-DD'. */
    date: string;
    tasks: PlannerTask[] | undefined;
    isToday: boolean;
    onOpenTask: (taskId: string) => void;
    /** Incremented when the poster intro crosses 25% to trigger a light reveal. */
    revealCount?: number;
    /** 0..6 index within the week for subtle divider stagger. */
    dayIndex?: number;
    className?: string;
    listClassName?: string;
};

/**
 * One day column following Tweek's minimal paper layout:
 * a single-row-tall header ("12 Dec … Today") with a crisp 2px bottom rule
 * (accent blue for today, foreground black for every other day) above its
 * ruled task list.
 */
export function DayColumn({
    date,
    tasks,
    isToday,
    onOpenTask,
    revealCount = 0,
    dayIndex = 0,
    className,
    listClassName,
}: Props) {
    const dayLabel = formatDay(date);
    const weekday = formatWeekday(date);
    const rightLabel = isToday ? t('planner.today') : weekday;
    const shouldReveal = revealCount > 0;

    return (
        <section
            data-week-day="true"
            aria-label={t('planner.dayLabel', { weekday, day: dayLabel })}
            aria-current={isToday ? 'date' : undefined}
            className={cn(
                'flex min-h-0 min-w-0 flex-col max-lg:scroll-mt-20',
                className,
            )}
        >
            <h2
                key={shouldReveal ? `reveal-${revealCount}` : 'static'}
                style={
                    shouldReveal
                        ? { animationDelay: `${Math.min(dayIndex, 6) * 35}ms` }
                        : undefined
                }
                className={cn(
                    'flex h-row items-end justify-between gap-2 border-b-2 border-foreground pb-2 text-base leading-6 lg:text-[17px]',
                    isToday && 'border-planner-accent text-planner-accent',
                    shouldReveal &&
                        'animate-planner-divider-reveal motion-reduce:animate-none',
                )}
            >
                <span className="font-bold tracking-tight">{dayLabel}</span>
                <span
                    className={cn(
                        'text-sm font-normal text-muted-foreground/65',
                        isToday && 'text-planner-accent',
                    )}
                >
                    {rightLabel}
                </span>
            </h2>
            <TaskList
                placement={{ date }}
                tasks={tasks}
                newTaskLabel={t('planner.newTaskForDay', {
                    weekday,
                    day: dayLabel,
                })}
                onOpenTask={onOpenTask}
                className={listClassName}
            />
        </section>
    );
}
