/** 设置 › 标签：任务颜色对应的标签名称。 */
export const labels = {
    'labels.title': '标签',
    'labels.description':
        '每种任务颜色都对应一个标签。按你的习惯命名后，新建任务时输入 #标签名 即可快速套用。标签名称会在你的设备间同步。',
    'labels.footnote':
        '留空则使用默认颜色名称。重命名标签不会改变已有任务的颜色。',
    'labels.reset': '将{color}重置为默认颜色名称',
    'labels.resetTooltip': '使用默认颜色名称',
    'labels.errorDuplicate': '已被「{color}」使用，请换一个名称。',
    'labels.errorReserved': '“{name}”是其他颜色的名称。',
    'labels.errorTooLong': '最多使用 {max} 个字符。',
    'labels.errorInvalid': '请至少包含一个非连字符的字符。',
} as const;
