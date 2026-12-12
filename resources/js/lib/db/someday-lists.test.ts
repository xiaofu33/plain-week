import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { db, wipeLocalDatabase } from './database';
import {
    createSomedayList,
    deleteSomedayList,
    moveSomedayList,
    querySomedayLists,
    renameSomedayList,
    restoreDeletedSomedayList,
    setSomedayListHidden,
} from './someday-lists';
import { createTask, moveTask } from './tasks';
import { DEFAULT_SOMEDAY_LIST_IDS } from './types';

describe('someday lists repository', () => {
    beforeEach(() => wipeLocalDatabase());

    it('exposes the three deterministic default columns without writing to IndexedDB', async () => {
        const lists = await querySomedayLists();

        expect(lists.map((list) => list.id)).toEqual([...DEFAULT_SOMEDAY_LIST_IDS]);
        expect(await db.someday_lists.count()).toBe(0);
    });

    it('renames a default column lazily and queues an outbox entry', async () => {
        await renameSomedayList('someday-0', '  idea  ');

        const lists = await querySomedayLists();
        expect(lists[0].name).toBe('idea');
        expect(await db.outbox.get('someday_list:someday-0')).toMatchObject({
            entity: 'someday_list',
            revision: 1,
        });
    });

    it('creates, reorders, hides and deletes columns with undo', async () => {
        const added = await createSomedayList({ afterId: 'someday-1', name: 'shopping' });
        let lists = await querySomedayLists();
        expect(lists.map((l) => l.id)).toEqual([
            'someday-0',
            'someday-1',
            added.id,
            'someday-2',
        ]);

        await moveSomedayList(added.id, -1);
        lists = await querySomedayLists();
        expect(lists.map((l) => l.id)).toEqual([
            'someday-0',
            added.id,
            'someday-1',
            'someday-2',
        ]);

        await setSomedayListHidden(added.id, true);
        lists = await querySomedayLists();
        expect(lists.find((l) => l.id === added.id)?.hidden).toBe(true);

        const task = await createTask({
            date: null,
            somedayListId: added.id,
            text: 'Buy milk',
        });
        expect(task.someday_list_id).toBe(added.id);

        const moved = await moveTask(task.id, {
            date: null,
            somedayListId: 'someday-1',
        });
        expect(moved.someday_list_id).toBe('someday-1');
        await moveTask(task.id, { date: null, somedayListId: added.id });

        const snapshot = await deleteSomedayList(added.id);

        expect((await querySomedayLists()).some((l) => l.id === added.id)).toBe(false);
        expect((await db.tasks.get(task.id))?.deleted_at).not.toBeNull();

        await restoreDeletedSomedayList(snapshot);
        expect((await querySomedayLists()).some((l) => l.id === added.id)).toBe(true);
        expect((await db.tasks.get(task.id))?.deleted_at).toBeNull();
    });
});
