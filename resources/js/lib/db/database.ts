import { Dexie } from 'dexie';
import type { EntityTable } from 'dexie';
import type {
    MetaEntry,
    OutboxEntry,
    SomedayList,
    Task,
    TaskLabel,
} from './types';

export class PlainWeekDatabase extends Dexie {
    tasks!: EntityTable<Task, 'id'>;
    outbox!: EntityTable<OutboxEntry, 'task_id'>;
    meta!: EntityTable<MetaEntry, 'key'>;
    labels!: EntityTable<TaskLabel, 'color'>;
    someday_lists!: EntityTable<SomedayList, 'id'>;

    constructor(name = 'plain-week') {
        super(name);

        this.version(1).stores({
            tasks: 'id, date, [date+position], someday_column, updated_at, deleted_at',
            outbox: 'task_id',
            meta: 'key',
        });

        // Recurring tasks. Rows whose indexed value is null (or missing) stay
        // out of an index, so `recurrence.type` lists series rows only and
        // `[series_id+occurrence_date]` exception rows only.
        this.version(2)
            .stores({
                tasks: 'id, date, [date+position], someday_column, updated_at, deleted_at, recurrence.type, [series_id+occurrence_date]',
            })
            .upgrade((tx) =>
                tx
                    .table<Task, string>('tasks')
                    .toCollection()
                    .modify((task) => {
                        task.recurrence ??= null;
                        task.series_id ??= null;
                        task.occurrence_date ??= null;
                    }),
            );

        // Label names, one row per colour.
        this.version(3).stores({ labels: 'color' });

        // Custom undated columns and per-task column assignment.
        this.version(4)
            .stores({
                tasks: 'id, date, [date+position], someday_column, someday_list_id, updated_at, deleted_at, recurrence.type, [series_id+occurrence_date]',
                someday_lists: 'id, position, updated_at, deleted_at',
            })
            .upgrade((tx) =>
                tx
                    .table<Task, string>('tasks')
                    .toCollection()
                    .modify((task) => {
                        task.someday_list_id ??= null;
                    }),
            );
    }
}

export const db = new PlainWeekDatabase();

/** The user id stored in `meta.user_id`, as a string. */
export function ownerOf(entry: MetaEntry): string {
    return typeof entry.value === 'string' || typeof entry.value === 'number'
        ? String(entry.value)
        : '';
}

/** Every table of the database; transactions that wipe must include them all. */
export function allTables(database: PlainWeekDatabase) {
    return [
        database.tasks,
        database.outbox,
        database.meta,
        database.labels,
        database.someday_lists,
    ];
}

/**
 * Clears every table. Call it inside a transaction over `allTables()`.
 *
 * Helpers that run inside a caller's transaction return a Dexie promise, not
 * a native one (no `async`): awaiting a native promise from a nested async
 * function can resume outside the transaction's zone, and Dexie then commits
 * early (PrematureCommitError) before the caller's next operation.
 */
export function clearAllTables(database: PlainWeekDatabase): Promise<void> {
    return Dexie.Promise.all(
        allTables(database).map((table) => table.clear()),
    ).then(() => undefined);
}

/**
 * Removes every local record, pending change and sync metadata, including the
 * onboarding flags: the device is left like a first-time guest's, so the demo
 * tasks are seeded again.
 */
export async function wipeLocalDatabase(
    database: PlainWeekDatabase = db,
): Promise<void> {
    await database.transaction('rw', allTables(database), () =>
        clearAllTables(database),
    );
}
