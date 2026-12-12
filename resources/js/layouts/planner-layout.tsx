import { router, usePage } from '@inertiajs/react';
import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { LimitSheet } from '@/components/billing/limit-sheet';
import { InstallAppDialog } from '@/components/install-app/install-app-card';
import {
    PosterRevealIntro,
    clearIntroSeen,
} from '@/components/intro/poster-reveal-intro';
import { KeyboardCursorProvider } from '@/components/planner/keyboard-cursor';
import { PlannerDnd } from '@/components/planner/planner-dnd';
import { PlannerHeader } from '@/components/planner/planner-header';
import { PushPrompt } from '@/components/planner/push-prompt';
import { ScopePromptProvider } from '@/components/planner/scope-prompt';
import { ShortcutsDialog } from '@/components/planner/shortcuts-dialog';
import { TaskDialog } from '@/components/planner/task-dialog/task-dialog';
import { WeekGrid } from '@/components/planner/week-grid';
import { SyncProvider } from '@/components/sync-provider';
import { useCarryOver } from '@/hooks/use-carry-over';
import { useGuestOnboarding } from '@/hooks/use-guest-onboarding';
import { clearTaskParam, useTaskLink } from '@/hooks/use-task-link';
import { useToday } from '@/hooks/use-today';
import { useWeekNavigation } from '@/hooks/use-week-navigation';
import { parseDateKey } from '@/lib/db/dates';
import { edit as settings } from '@/routes/profile';

/**
 * The weekly planner, as a persistent layout: the planner page renders
 * nothing on top of it, the sign-in, sign-up and plan pages render their
 * floating card over it. Moving between those pages keeps the planner
 * mounted (same week, no reload). It reads and writes only the local
 * database; sync runs in the background for signed-in users.
 */
export default function PlannerLayout({ children }: { children: ReactNode }) {
    const today = useToday();
    const navigation = useWeekNavigation(today);
    const [openTaskId, setOpenTaskId] = useState<string | null>(null);
    const [introCycle, setIntroCycle] = useState(0);
    const [introReplayMode, setIntroReplayMode] = useState(false);
    const [revealCount, setRevealCount] = useState(0);

    const closeTask = useCallback(() => {
        setOpenTaskId(null);
        clearTaskParam();
    }, []);

    const page = usePage();
    const signedIn = Boolean(page.props.auth.user);
    const isPlannerPage = page.component === 'planner';
    const openSettings = useCallback(() => router.visit(settings()), []);

    const handleRevealStart = useCallback(() => {
        setRevealCount((count) => count + 1);
    }, []);

    const handleIntroComplete = useCallback(() => {
        setIntroReplayMode(false);
    }, []);

    const handleReplayIntro = useCallback(() => {
        clearIntroSeen();
        setIntroReplayMode(true);
        setIntroCycle((cycle) => cycle + 1);
    }, []);

    useGuestOnboarding(today, navigation.isCurrentWeek);
    useCarryOver(today);
    // `/?task=<id>` (notifications, calendar events): show the task's week
    // (Someday: the current one) and open it, unless a task is already open.
    useTaskLink((task) => {
        if (openTaskId !== null) {
            clearTaskParam();

            return;
        }

        if (task.date === null) {
            navigation.goToToday();
        } else {
            navigation.goToWeekOf(parseDateKey(task.date));
        }

        setOpenTaskId(task.id);
    });

    return (
        <SyncProvider>
            <ScopePromptProvider>
                <KeyboardCursorProvider
                    today={today}
                    navigation={navigation}
                    onOpenTask={setOpenTaskId}
                    onOpenSettings={signedIn ? openSettings : undefined}
                >
                    {/* The header followed by the week view and custom undated columns below. */}
                    <div className="flex min-h-dvh flex-col bg-background text-foreground">
                        <PlannerHeader
                            weekStart={navigation.weekStart}
                            isCurrentWeek={navigation.isCurrentWeek}
                            onPreviousWeek={navigation.previousWeek}
                            onNextWeek={navigation.nextWeek}
                            onToday={navigation.goToToday}
                        />
                        <main className="flex flex-1 flex-col overflow-x-clip px-4 pt-4 pb-10 lg:px-6 lg:pt-4 lg:pb-8">
                            <PlannerDnd
                                weekStart={navigation.weekStart}
                                onPreviousWeek={navigation.previousWeek}
                                onNextWeek={navigation.nextWeek}
                            >
                                <WeekGrid
                                    weekStart={navigation.weekStart}
                                    today={today}
                                    onOpenTask={setOpenTaskId}
                                    revealCount={revealCount}
                                />
                            </PlannerDnd>
                        </main>
                    </div>
                    <TaskDialog taskId={openTaskId} onClose={closeTask} />
                    <ShortcutsDialog canOpenSettings={signedIn} />
                    <InstallAppDialog />
                    <LimitSheet />
                    <PushPrompt waiting={openTaskId !== null} />
                    {children}
                    {isPlannerPage && (
                        <PosterRevealIntro
                            key={introCycle}
                            oncePerSession={!introReplayMode}
                            onRevealStart={handleRevealStart}
                            onComplete={handleIntroComplete}
                        />
                    )}
                    {import.meta.env.DEV && isPlannerPage && (
                        <button
                            type="button"
                            data-test="replay-intro"
                            onClick={handleReplayIntro}
                            className="fixed bottom-3 left-3 z-40 rounded-full border border-border/60 bg-background/80 px-2.5 py-1 font-mono text-[11px] text-muted-foreground/70 backdrop-blur-sm transition-colors hover:border-border hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            Replay Intro
                        </button>
                    )}
                </KeyboardCursorProvider>
            </ScopePromptProvider>
        </SyncProvider>
    );
}
