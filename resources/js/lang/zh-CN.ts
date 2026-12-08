import type { en } from './en';
import { announcement } from './zh-CN/announcement';
import { app } from './zh-CN/app';
import { auth } from './zh-CN/auth';
import { billing } from './zh-CN/billing';
import { common } from './zh-CN/common';
import { labels } from './zh-CN/labels';
import { landing } from './zh-CN/landing';
import { planner } from './zh-CN/planner';
import { preferences } from './zh-CN/preferences';
import { pwa } from './zh-CN/pwa';
import { settings } from './zh-CN/settings';
import { task } from './zh-CN/task';

type PluralMessage = Partial<Record<Intl.LDMLPluralRule, string>> & {
    other: string;
};

type CatalogOf<T> = {
    [K in keyof T]: T[K] extends string ? string : PluralMessage;
};

/**
 * 内置简体中文语言包：覆盖 React 前端应用的全部用户可见文案。
 */
export const zhCN = {
    ...common,
    ...app,
    ...planner,
    ...pwa,
    ...task,
    ...settings,
    ...preferences,
    ...labels,
    ...auth,
    ...billing,
    ...landing,
    ...announcement,
} as const satisfies CatalogOf<typeof en>;
