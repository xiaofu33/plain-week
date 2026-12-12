import { Eye, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { SomedayColumn } from '@/components/planner/someday-column';
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { useSomedayLists } from '@/hooks/use-someday-lists';
import { useSomedayTasksByList } from '@/hooks/use-tasks';
import {
    createSomedayList,
    setSomedayListHidden,
} from '@/lib/db/someday-lists';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type Props = {
    weekStart: Date;
    /** 'YYYY-MM-DD' of today. */
    today: string;
    onOpenTask: (taskId: string) => void;
    className?: string;
};

/**
 * Undated task section ("tasks without a date"): a wrapping 3-column grid of
 * customizable lists, plus a compact corner control to restore hidden columns
 * or add new ones.
 */
export function SomedaySection({
    weekStart,
    today,
    onOpenTask,
    className,
}: Props) {
    const lists = useSomedayLists();
    const tasksByList = useSomedayTasksByList(weekStart, today);
    const [focusListId, setFocusListId] = useState<string | null>(null);
    const [manageOpen, setManageOpen] = useState(false);

    const visibleLists = (lists ?? []).filter((list) => !list.hidden);
    const hiddenLists = (lists ?? []).filter((list) => list.hidden);

    const handleAddColumnAfter = useCallback((afterId: string | null) => {
        void createSomedayList({ afterId })
            .then((created) => {
                setFocusListId(created.id);
                setManageOpen(false);
            })
            .catch(() => toast.error(t('planner.somedayColumnUpdateFailed')));
    }, []);

    const handleAutoFocusHandled = useCallback(() => {
        setFocusListId(null);
    }, []);

    const handleShowColumn = (listId: string) => {
        void setSomedayListHidden(listId, false).catch(() =>
            toast.error(t('planner.somedayColumnUpdateFailed')),
        );
    };

    return (
        <section
            aria-label={t('planner.somedaySectionLabel')}
            className={cn('relative flex flex-col', className)}
        >
            <div className="grid grid-cols-1 gap-x-5 gap-y-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-8">
                {visibleLists.map((list, index) => (
                    <SomedayColumn
                        key={list.id}
                        list={list}
                        columnNumber={index + 1}
                        tasks={
                            tasksByList === undefined
                                ? undefined
                                : (tasksByList[list.id] ?? [])
                        }
                        canMoveLeft={index > 0}
                        canMoveRight={index < visibleLists.length - 1}
                        autoFocusTitle={focusListId === list.id}
                        onAutoFocusHandled={handleAutoFocusHandled}
                        onAddColumnAfter={handleAddColumnAfter}
                        onOpenTask={onOpenTask}
                    />
                ))}
            </div>

            <div className="fixed end-4 bottom-4 z-20">
                <Popover open={manageOpen} onOpenChange={setManageOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            aria-label={t('planner.somedayColumnManage')}
                            className="relative size-10 rounded-xl border border-border/70 bg-background/90 shadow-sm backdrop-blur-sm hover:bg-muted"
                        >
                            {hiddenLists.length > 0 ? (
                                <Eye className="size-4" />
                            ) : (
                                <Plus className="size-4" />
                            )}
                            {hiddenLists.length > 0 && (
                                <span className="absolute -top-1 -end-1 flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                                    {hiddenLists.length}
                                </span>
                            )}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-56 p-2">
                        {hiddenLists.length > 0 ? (
                            <div className="mb-2 flex flex-col gap-0.5">
                                <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
                                    {t('planner.somedayColumnHidden')}
                                </p>
                                {hiddenLists.map((list, index) => {
                                    const name =
                                        list.name ||
                                        t('planner.somedayColumnPlaceholder', {
                                            number: index + 1,
                                        });

                                    return (
                                        <Button
                                            key={list.id}
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                handleShowColumn(list.id)
                                            }
                                            className="w-full justify-between font-normal"
                                        >
                                            <span className="truncate">
                                                {name}
                                            </span>
                                            <Eye className="size-3.5 shrink-0 text-muted-foreground" />
                                        </Button>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="px-2 py-1.5 text-xs text-muted-foreground">
                                {t('planner.somedayColumnNoneHidden')}
                            </p>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleAddColumnAfter(null)}
                            className="w-full justify-start gap-2"
                        >
                            <Plus className="size-3.5" />
                            <span>{t('planner.somedayColumnAdd')}</span>
                        </Button>
                    </PopoverContent>
                </Popover>
            </div>
        </section>
    );
}
