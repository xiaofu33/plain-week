import { useLiveQuery } from 'dexie-react-hooks';
import { querySomedayLists } from '@/lib/db/someday-lists';
import type { SomedayList } from '@/lib/db/types';

/**
 * All live undated task columns (visible and hidden) in display order.
 * Returns `undefined` only while the first IndexedDB read is in progress.
 */
export function useSomedayLists(): SomedayList[] | undefined {
    return useLiveQuery(() => querySomedayLists(), []);
}
