import {
    ChevronLeft,
    ChevronRight,
    EyeOff,
    MoreHorizontal,
    Plus,
    Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { TaskList } from '@/components/planner/task-list';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    deleteSomedayList,
    moveSomedayList,
    renameSomedayList,
    restoreDeletedSomedayList,
    setSomedayListHidden,
} from '@/lib/db/someday-lists';
import { MAX_SOMEDAY_LIST_NAME_LENGTH } from '@/lib/db/types';
import type { SomedayList } from '@/lib/db/types';
import { t } from '@/lib/i18n';
import { saveLocally } from '@/lib/planner/save-locally';
import { toastWithUndo } from '@/lib/planner/undo';
import type { PlannerTask } from '@/lib/recurrence/expand';
import { cn } from '@/lib/utils';

type Props = {
    list: SomedayList;
    /** 1-based visual index used for the placeholder name when unnamed. */
    columnNumber: number;
    tasks: PlannerTask[] | undefined;
    canMoveLeft: boolean;
    canMoveRight: boolean;
    autoFocusTitle?: boolean;
    onAutoFocusHandled?: () => void;
    onAddColumnAfter: (listId: string) => void;
    onOpenTask: (taskId: string) => void;
    className?: string;
};

/**
 * One custom undated task column ("tasks without a date"):
 * inline-editable title, overflow menu (hide, move forward/backward, add
 * column, delete with undo) and a ruled task list below.
 */
export function SomedayColumn({
    list,
    columnNumber,
    tasks,
    canMoveLeft,
    canMoveRight,
    autoFocusTitle = false,
    onAutoFocusHandled,
    onAddColumnAfter,
    onOpenTask,
    className,
}: Props) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(list.name);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const placement = useMemo(
        () => ({ date: null, somedayListId: list.id }) as const,
        [list.id],
    );

    const placeholder =
        columnNumber === 1
            ? t('planner.someday')
            : t('planner.somedayColumnPlaceholder', { number: columnNumber });
    const displayName = list.name || placeholder;

    useEffect(() => {
        if (!editing) {
            setDraft(list.name);
        }
    }, [editing, list.name]);

    useEffect(() => {
        if (autoFocusTitle) {
            setDraft(list.name);
            setEditing(true);
            onAutoFocusHandled?.();
        }
    }, [autoFocusTitle, list.name, onAutoFocusHandled]);

    useEffect(() => {
        if (editing) {
            inputRef.current?.focus();
            inputRef.current?.select();
        }
    }, [editing]);

    const commitTitle = () => {
        setEditing(false);
        const trimmed = draft.trim().replace(/\s+/g, ' ');

        if (trimmed === list.name) {
            setDraft(list.name);

            return;
        }

        void renameSomedayList(list.id, trimmed).catch(() => {
            setDraft(list.name);
            toast.error(t('planner.somedayColumnUpdateFailed'));
        });
    };

    const handleHide = () => {
        void setSomedayListHidden(list.id, true).catch(() =>
            toast.error(t('planner.somedayColumnUpdateFailed')),
        );
    };

    const handleMove = (direction: -1 | 1) => {
        void moveSomedayList(list.id, direction).catch(() =>
            toast.error(t('planner.somedayColumnUpdateFailed')),
        );
    };

    const performDelete = () => {
        void deleteSomedayList(list.id)
            .then((snapshot) => {
                toastWithUndo(
                    t('planner.somedayColumnDeleted', { name: displayName }),
                    () =>
                        saveLocally(restoreDeletedSomedayList(snapshot), {
                            error: t('planner.somedayColumnRestoreFailed'),
                        }),
                );
            })
            .catch(() => toast.error(t('planner.somedayColumnDeleteFailed')));
    };

    const handleDeleteRequest = () => {
        if ((tasks?.length ?? 0) > 0) {
            setConfirmDeleteOpen(true);

            return;
        }

        performDelete();
    };

    return (
        <section
            data-someday-column={list.id}
            aria-label={displayName}
            className={cn(
                'group/someday flex min-h-0 min-w-0 flex-col',
                className,
            )}
        >
            <div className="flex h-row items-end justify-between gap-2 border-b border-border pb-2">
                <div className="min-w-0 flex-1">
                    {editing ? (
                        <input
                            ref={inputRef}
                            type="text"
                            value={draft}
                            maxLength={MAX_SOMEDAY_LIST_NAME_LENGTH}
                            aria-label={t('planner.somedayColumnRename')}
                            placeholder={placeholder}
                            onChange={(event) => setDraft(event.target.value)}
                            onBlur={commitTitle}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    commitTitle();
                                } else if (event.key === 'Escape') {
                                    event.preventDefault();
                                    setDraft(list.name);
                                    setEditing(false);
                                }
                            }}
                            className="w-full bg-transparent text-start text-base leading-6 font-bold tracking-tight text-foreground outline-none placeholder:text-muted-foreground/45 lg:text-[17px]"
                        />
                    ) : (
                        <button
                            type="button"
                            onClick={() => setEditing(true)}
                            className={cn(
                                'block h-6 w-full truncate text-start text-base leading-6 tracking-tight transition-opacity hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none lg:text-[17px]',
                                list.name
                                    ? 'font-bold text-muted-foreground/75'
                                    : columnNumber === 1
                                      ? 'font-bold text-muted-foreground/55'
                                      : 'font-semibold text-muted-foreground/45 pointer-fine:opacity-0 pointer-fine:group-hover/someday:opacity-100',
                            )}
                        >
                            {displayName}
                        </button>
                    )}
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={t('planner.somedayColumnMenu')}
                            className="size-7 shrink-0 rounded-full text-muted-foreground/70 transition-opacity hover:text-foreground focus-visible:opacity-100 aria-expanded:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover/someday:opacity-100"
                        >
                            <MoreHorizontal className="size-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem onSelect={handleHide}>
                            <EyeOff className="size-4" />
                            <span>{t('planner.somedayColumnHide')}</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            disabled={!canMoveLeft}
                            onSelect={() => handleMove(-1)}
                        >
                            <ChevronLeft className="size-4 rtl:rotate-180" />
                            <span>{t('planner.somedayColumnMoveLeft')}</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            disabled={!canMoveRight}
                            onSelect={() => handleMove(1)}
                        >
                            <ChevronRight className="size-4 rtl:rotate-180" />
                            <span>{t('planner.somedayColumnMoveRight')}</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onSelect={() => onAddColumnAfter(list.id)}
                        >
                            <Plus className="size-4" />
                            <span>{t('planner.somedayColumnAdd')}</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            variant="destructive"
                            onSelect={handleDeleteRequest}
                        >
                            <Trash2 className="size-4" />
                            <span>{t('planner.somedayColumnDelete')}</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <TaskList
                placement={placement}
                tasks={tasks}
                newTaskLabel={t('planner.newTaskInColumn', {
                    name: displayName,
                })}
                onOpenTask={onOpenTask}
                className="lg:min-h-[calc(var(--spacing-row)*6)]"
            />

            <AlertDialog
                open={confirmDeleteOpen}
                onOpenChange={setConfirmDeleteOpen}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {t('planner.somedayColumnDeleteTitle', {
                                name: displayName,
                            })}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {t('planner.somedayColumnDeleteDescription', {
                                count: tasks?.length ?? 0,
                            })}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>
                            {t('common.cancel')}
                        </AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            onClick={performDelete}
                        >
                            {t('planner.somedayColumnDeleteConfirm')}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </section>
    );
}
