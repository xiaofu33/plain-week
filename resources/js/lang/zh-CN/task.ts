/** 任务编辑弹窗、各类选择器以及重复任务作用范围提示。 */
export const task = {
    // 弹窗
    'task.editTitle': '编辑任务',
    'task.taskLabel': '任务',
    'task.notes': '备注',
    'task.notesPlaceholder': '在这里补充更多说明…',
    'task.markDone': '标记为已完成',
    'task.markNotDone': '标记为未完成',
    'task.updateFailed': '无法更新任务。',
    'task.moveFailed': '无法移动任务。',
    'task.clear': '清除',
    'task.apply': '应用',

    // 工具栏
    'task.more': '更多',
    'task.tomorrow': '明天',
    'task.nextWeek': '下周',
    'task.someday': '以后再说',
    'task.duplicate': '创建副本',
    'task.time': '时间',
    'task.timeValue': '时间：{time}',
    'task.setTime': '设置时间',
    'task.date': '日期',
    'task.dateValue': '日期：{date}',

    // 颜色
    'task.color': '颜色',
    'task.colorValue': '颜色：{color}',
    'task.taskColor': '任务颜色',

    // 子任务
    'task.completeSubtask': '完成“{text}”',
    'task.deleteSubtask': '删除“{text}”',
    'task.subtask': '子任务',
    'task.addSubtask': '添加子任务',
    'task.addSubtaskPlaceholder': '添加子任务…',

    // 重复选择器
    'task.repeat': '重复',
    'task.repeatValue': '重复：{summary}',
    'task.repeatFailed': '无法更改重复规则。',
    'task.repeatStopsSeries': '将停止整个重复系列。',
    'task.repeatAppliesSeries': '将应用于整个重复系列。',
    /** {date} 为完整日期，如“2026年10月12日星期一”。 */
    'task.repeatStarts': '从 {date} 开始。',
    'task.repeatEndsEarly': '结束日期早于首次重复。',
    'task.repeatNever': '不重复',
    'task.repeatDaily': '按天',
    'task.repeatWeekly': '按周',
    'task.repeatMonthlyOption': '按月',
    'task.repeatWeekdaysLabel': '星期',
    /** {weekday} 为任务所在日期的完整星期名称。 */
    'task.repeatAlwaysOn': '始终包含任务所在日（{weekday}）。',
    /** 每月几号选择器前的标签。 */
    'task.repeatMonthlyOnDay': '每月第',
    'task.dayOfMonth': '每月日期',
    'task.repeatLastDay': '不足该天数的月份将在当月最后一天执行。',
    /** 间隔天数输入框前的标签：“每 [2] 天”。 */
    'task.repeatEvery': '每',
    'task.numberOfDays': '间隔天数',
    /** 间隔天数输入框后的单位：“每 [2] 天”。 */
    'task.repeatDayUnit': { one: '天', other: '天' },
    'task.repeatInvalidEvery': '请输入 1 到 {max} 之间的天数。',
    /** 结束日期按钮前的标签。 */
    'task.repeatEnds': '结束日期',
    'task.repeatEndsValue': '结束于：{date}',
    'task.repeatNeverEnds': '永不结束',

    // 重复摘要
    'task.repeatEveryDays': { one: '每天', other: '每 {count} 天' },
    'task.repeatMonthly': '每月 {day} 日',
    /** {days} 为用顿号连接的短星期名，如“周一、周三”。 */
    'task.repeatWeekdays': '每{days}',
    /** {summary} 为规则摘要，{date} 为结束日期，如“每天，至12月31日”。 */
    'task.repeatUntil': '{summary}，至 {date}',

    // 作用范围确认
    'task.scopeEditTitle': '编辑重复任务',
    'task.scopeEditDescription': '仅修改当前任务，还是同时修改此后的所有重复任务？',
    'task.scopeDeleteTitle': '删除重复任务',
    'task.scopeDeleteDescription': '仅删除当前任务，还是同时删除此后的所有重复任务？',
    'task.scopeRepeatTitle': '更改重复规则',
    'task.scopeRepeatDescription':
        '仅对当前任务应用新规则（使其成为独立系列），还是同时应用于此后的所有任务？',
    'task.scopeStopTitle': '停止重复',
    'task.scopeStopDescription':
        '仅将当前任务转为单次任务，还是从当前任务起停止整个重复系列？',
    'task.scopeRemembered': '关闭任务弹窗前，后续修改都将沿用此选择。',
    'task.scopeFuture': '此任务及后续所有',
    'task.scopeThis': '仅此任务',
} as const;
