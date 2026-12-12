import { v7 as uuidv7 } from 'uuid';
import { notifyLocalChange } from './changes';
import { db } from './database';
import { nextTimestamp } from './dates';
import { positionBetween } from './position';
import {
    DEFAULT_SOMEDAY_LIST_IDS,
    MAX_SOMEDAY_LIST_NAME_LENGTH,
    defaultSomedayListId,
} from './types';
import type { SomedayList, Task } from './types';

/**
 * Custom undated task columns ("tasks without a date").
 *
 * The three built-in columns use deterministic ids (`someday-0`, `someday-1`,
 * `someday-2`) and are materialized lazily on the first edit, so two offline
 * devices starting fresh never create duplicate defaults when they sync.
 * Added columns get UUID v7 ids and fractional-indexing positions.
 */

const DEFAULT_POSITIONS = ['a0', 'a1', 'a2'] as const;
const EPOCH_ISO = '1970-01-01T00:00:00.000Z';

/** Outbox key prefix so list ids never collide with task ids or label colors. */
export const SOMEDAY_LIST_OUTBOX_PREFIX = 'someday_list:';

export function somedayListOutboxKey(listId: string): string {
    return `${SOMEDAY_LIST_OUTBOX_PREFIX}${listId}`;
}

export function somedayListIdFromOutboxKey(key: string): string {
    return key.startsWith(SOMEDAY_LIST_OUTBOX_PREFIX)
        ? key.slice(SOMEDAY_LIST_OUTBOX_PREFIX.length)
        : key;
}

/** Trims a column name and collapses inner whitespace. */
export function normalizeSomedayListName(name: string): string {
    return name.trim().replace(/\s+/g, ' ');
}

/** Whether a normalized name exceeds `MAX_SOMEDAY_LIST_NAME_LENGTH` code points. */
export function isSomedayListNameTooLong(name: string): boolean {
    return Array.from(name).length > MAX_SOMEDAY_LIST_NAME_LENGTH;
}

/** Effective undated list id for a task row (falls back to legacy `someday_column`). */
export function effectiveSomedayListId(
    task: Pick<Task, 'someday_list_id' | 'someday_column'>,
): string {
    return task.someday_list_id ?? defaultSomedayListId(task.someday_column);
}

/** Sort order of undated columns: fractional position, then id tie-break. */
export function compareSomedayListOrder(
    a: Pick<SomedayList, 'position' | 'id'>,
    b: Pick<SomedayList, 'position' | 'id'>,
): number {
    if (a.position !== b.position) {
        return a.position < b.position ? -1 : 1;
    }

    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function defaultListRecord(index: 0 | 1 | 2): SomedayList {
    return {
        id: DEFAULT_SOMEDAY_LIST_IDS[index],
        name: '',
        position: DEFAULT_POSITIONS[index],
        hidden: false,
        created_at: EPOCH_ISO,
        updated_at: EPOCH_ISO,
        deleted_at: null,
    };
}

/**
 * Combines stored `someday_lists` rows with any built-in default columns not
 * yet persisted, drops tombstones, and returns them in display order.
 */
export function resolveSomedayLists(stored: SomedayList[]): SomedayList[] {
    const byId = new Map<string, SomedayList>();

    ([0, 1, 2] as const).forEach((index) => {
        const fallback = defaultListRecord(index);
        byId.set(fallback.id, fallback);
    });

    stored.forEach((row) => {
        byId.set(row.id, row);
    });

    return [...byId.values()]
        .filter((row) => row.deleted_at === null)
        .sort(compareSomedayListOrder);
}

/** All live undated columns (including hidden ones), in display order. */
export async function querySomedayLists(): Promise<SomedayList[]> {
    return resolveSomedayLists(await db.someday_lists.toArray());
}

/** The first visible undated column id, or `someday-0` when all are hidden. */
export async function queryDefaultSomedayListId(): Promise<string> {
    const lists = await querySomedayLists();

    return (
        lists.find((list) => !list.hidden)?.id ??
        lists[0]?.id ??
        DEFAULT_SOMEDAY_LIST_IDS[0]
    );
}

/** Reads a live list by id (including virtual defaults), or throws if missing. */
async function resolveListForEdit(id: string): Promise<SomedayList> {
    const stored = await db.someday_lists.get(id);

    if (stored) {
        if (stored.deleted_at !== null) {
            throw new Error(`Someday list ${id} has been deleted.`);
        }

        return stored;
    }

    const defaultIndex = DEFAULT_SOMEDAY_LIST_IDS.indexOf(
        id as (typeof DEFAULT_SOMEDAY_LIST_IDS)[number],
    );

    if (defaultIndex >= 0) {
        return defaultListRecord(defaultIndex as 0 | 1 | 2);
    }

    throw new Error(`Someday list ${id} does not exist.`);
}

async function queueSomedayListWrites(rows: SomedayList[]): Promise<void> {
    const keys = rows.map((row) => somedayListOutboxKey(row.id));
    const entries = await db.outbox.bulkGet(keys);

    await db.someday_lists.bulkPut(rows);
    await db.outbox.bulkPut(
        rows.map((row, index) => ({
            task_id: keys[index],
            entity: 'someday_list' as const,
            revision: (entries[index]?.revision ?? 0) + 1,
        })),
    );
}

/** Renames an undated column (`''` resets it to its default placeholder). */
export async function renameSomedayList(
    id: string,
    name: string,
): Promise<SomedayList> {
    const normalized = normalizeSomedayListName(name);

    if (isSomedayListNameTooLong(normalized)) {
        throw new Error(
            `A column name has at most ${MAX_SOMEDAY_LIST_NAME_LENGTH} characters.`,
        );
    }

    let changed = false;
    const saved = await db.transaction(
        'rw',
        [db.someday_lists, db.outbox],
        async () => {
            const current = await resolveListForEdit(id);

            if (current.name === normalized) {
                return current;
            }

            const now = nextTimestamp(
                current.updated_at === EPOCH_ISO
                    ? undefined
                    : current.updated_at,
            );
            const next: SomedayList = {
                ...current,
                name: normalized,
                created_at:
                    current.created_at === EPOCH_ISO ? now : current.created_at,
                updated_at: now,
            };

            await queueSomedayListWrites([next]);
            changed = true;

            return next;
        },
    );

    if (changed) {
        notifyLocalChange();
    }

    return saved;
}

/** Creates a new custom undated column after `afterId` (or at the end). */
export async function createSomedayList({
    afterId = null,
    name = '',
}: {
    afterId?: string | null;
    name?: string;
} = {}): Promise<SomedayList> {
    const normalized = normalizeSomedayListName(name);

    if (isSomedayListNameTooLong(normalized)) {
        throw new Error(
            `A column name has at most ${MAX_SOMEDAY_LIST_NAME_LENGTH} characters.`,
        );
    }

    const created = await db.transaction(
        'rw',
        [db.someday_lists, db.outbox],
        async () => {
            const lists = resolveSomedayLists(await db.someday_lists.toArray());
            const afterIndex = afterId
                ? lists.findIndex((item) => item.id === afterId)
                : -1;
            const after =
                afterIndex >= 0
                    ? lists[afterIndex]
                    : lists[lists.length - 1];
            const before =
                afterIndex >= 0 ? lists[afterIndex + 1] : undefined;
            const now = nextTimestamp();
            const row: SomedayList = {
                id: uuidv7(),
                name: normalized,
                position: positionBetween(after?.position, before?.position),
                hidden: false,
                created_at: now,
                updated_at: now,
                deleted_at: null,
            };

            await queueSomedayListWrites([row]);

            return row;
        },
    );

    notifyLocalChange();

    return created;
}

/** Hides or unhides an undated column without deleting its tasks. */
export async function setSomedayListHidden(
    id: string,
    hidden: boolean,
): Promise<SomedayList> {
    let changed = false;
    const saved = await db.transaction(
        'rw',
        [db.someday_lists, db.outbox],
        async () => {
            const current = await resolveListForEdit(id);

            if (current.hidden === hidden) {
                return current;
            }

            const now = nextTimestamp(
                current.updated_at === EPOCH_ISO
                    ? undefined
                    : current.updated_at,
            );
            const next: SomedayList = {
                ...current,
                hidden,
                created_at:
                    current.created_at === EPOCH_ISO ? now : current.created_at,
                updated_at: now,
            };

            await queueSomedayListWrites([next]);
            changed = true;

            return next;
        },
    );

    if (changed) {
        notifyLocalChange();
    }

    return saved;
}

/**
 * Moves a visible undated column one slot backward (`-1`) or forward (`1`)
 * among visible columns by swapping fractional positions with its neighbour.
 */
export async function moveSomedayList(
    id: string,
    direction: -1 | 1,
): Promise<boolean> {
    const moved = await db.transaction(
        'rw',
        [db.someday_lists, db.outbox],
        async () => {
            const all = resolveSomedayLists(await db.someday_lists.toArray());
            const visible = all.filter((item) => !item.hidden);
            const index = visible.findIndex((item) => item.id === id);
            const targetIndex = index + direction;

            if (index === -1 || targetIndex < 0 || targetIndex >= visible.length) {
                return false;
            }

            const current = visible[index];
            const neighbour = visible[targetIndex];
            const nowCurrent = nextTimestamp(
                current.updated_at === EPOCH_ISO
                    ? undefined
                    : current.updated_at,
            );
            const nowNeighbour = nextTimestamp(
                neighbour.updated_at === EPOCH_ISO
                    ? undefined
                    : neighbour.updated_at,
            );

            const updatedCurrent: SomedayList = {
                ...current,
                position: neighbour.position,
                created_at:
                    current.created_at === EPOCH_ISO
                        ? nowCurrent
                        : current.created_at,
                updated_at: nowCurrent,
            };
            const updatedNeighbour: SomedayList = {
                ...neighbour,
                position: current.position,
                created_at:
                    neighbour.created_at === EPOCH_ISO
                        ? nowNeighbour
                        : neighbour.created_at,
                updated_at: nowNeighbour,
            };

            await queueSomedayListWrites([updatedCurrent, updatedNeighbour]);

            return true;
        },
    );

    if (moved) {
        notifyLocalChange();
    }

    return moved;
}

export type DeletedSomedayListSnapshot = {
    list: SomedayList;
    wasStored: boolean;
    taskIds: string[];
};

/**
 * Soft-deletes an undated column and every live undated task belonging to it.
 * Returns a snapshot that `restoreDeletedSomedayList` can undo cleanly.
 */
export async function deleteSomedayList(
    id: string,
): Promise<DeletedSomedayListSnapshot> {
    const snapshot = await db.transaction(
        'rw',
        [db.someday_lists, db.tasks, db.outbox],
        async () => {
            const stored = await db.someday_lists.get(id);
            const current = await resolveListForEdit(id);
            const now = nextTimestamp(
                current.updated_at === EPOCH_ISO
                    ? undefined
                    : current.updated_at,
            );
            const deletedList: SomedayList = {
                ...current,
                created_at:
                    current.created_at === EPOCH_ISO ? now : current.created_at,
                updated_at: now,
                deleted_at: now,
            };

            await queueSomedayListWrites([deletedList]);

            // Tombstone every live undated task in this column.
            const liveTasks = (
                await db.tasks
                    .filter(
                        (task) =>
                            task.date === null &&
                            task.deleted_at === null &&
                            effectiveSomedayListId(task) === id,
                    )
                    .toArray()
            );

            if (liveTasks.length > 0) {
                const taskIds = liveTasks.map((task) => task.id);
                const entries = await db.outbox.bulkGet(taskIds);
                const tombstones = liveTasks.map((task) => {
                    const ts = nextTimestamp(task.updated_at);

                    return {
                        ...task,
                        updated_at: ts,
                        deleted_at: ts,
                    };
                });

                await db.tasks.bulkPut(tombstones);
                await db.outbox.bulkPut(
                    tombstones.map((task, index) => ({
                        task_id: task.id,
                        revision: (entries[index]?.revision ?? 0) + 1,
                    })),
                );
            }

            return {
                list: current,
                wasStored: stored !== undefined,
                taskIds: liveTasks.map((task) => task.id),
            };
        },
    );

    notifyLocalChange();

    return snapshot;
}

/** Restores a column and its tasks deleted by `deleteSomedayList`. */
export async function restoreDeletedSomedayList(
    snapshot: DeletedSomedayListSnapshot,
): Promise<void> {
    await db.transaction(
        'rw',
        [db.someday_lists, db.tasks, db.outbox],
        async () => {
            const storedList = await db.someday_lists.get(snapshot.list.id);

            if (storedList) {
                const now = nextTimestamp(storedList.updated_at);
                const restored: SomedayList = {
                    ...storedList,
                    name: snapshot.list.name,
                    position: snapshot.list.position,
                    hidden: snapshot.list.hidden,
                    updated_at: now,
                    deleted_at: null,
                };

                await queueSomedayListWrites([restored]);
            }

            if (snapshot.taskIds.length > 0) {
                const [storedTasks, entries] = await Promise.all([
                    db.tasks.bulkGet(snapshot.taskIds),
                    db.outbox.bulkGet(snapshot.taskIds),
                ]);
                const restoredTasks: Task[] = [];
                const restoredEntries: { task_id: string; revision: number }[] =
                    [];

                storedTasks.forEach((task, index) => {
                    if (!task) {
                        return;
                    }

                    restoredTasks.push({
                        ...task,
                        updated_at: nextTimestamp(task.updated_at),
                        deleted_at: null,
                    });
                    restoredEntries.push({
                        task_id: task.id,
                        revision: (entries[index]?.revision ?? 0) + 1,
                    });
                });

                if (restoredTasks.length > 0) {
                    await db.tasks.bulkPut(restoredTasks);
                    await db.outbox.bulkPut(restoredEntries);
                }
            }
        },
    );

    notifyLocalChange();
}
