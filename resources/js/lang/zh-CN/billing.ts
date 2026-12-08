/** 方案选择、结账、优惠码与法律页面通用文案。 */
export const billing = {
    'billing.paymentStillConfirming': '正在确认你的付款',
    'billing.paymentStillConfirmingDescription':
        '部分支付方式需要稍作等待。确认完成后将自动开启同步，请稍后刷新此页面查看。',
    'billing.confirmingPayment': '正在确认付款…',
    'billing.confirmingPaymentDescription':
        '支付渠道确认后，页面会自动继续。',
    'billing.choosePlanTitle': '选择方案',
    'billing.plansTitle': '无拘无束地规划每一周',
    /** 方案标题下方（本地已有任务时）。 */
    'billing.plansDescription': {
        one: '你的任务已保存，请选择接下来的使用方式。',
        other: '你的 {count} 项任务已保存，请选择接下来的使用方式。',
    },
    /** 方案标题下方（本地暂无任务时）。 */
    'billing.plansDescriptionEmpty': '请选择接下来的使用方式。',
    'billing.plan': '方案',
    'billing.lifetime': '终身版',
    'billing.lifetimeNote': '一次买断，永久同步。',
    'billing.weekly': '周付方案',
    'billing.weeklyNote': '轻量体验，无长期束缚。',
    'billing.perWeek': '每周',
    'billing.monthly': '月付方案',
    'billing.monthlyNote': '随时取消。',
    'billing.perMonth': '每月',
    'billing.featureUnlimited': '不限任务数量',
    'billing.featureSync': '跨设备实时同步',
    'billing.featureIntegrations': '日历同步、智能助手与应用接入',
    'billing.renewsMonthly': '每月自动续订，可随时在「设置 › 账单」中取消。',
    'billing.renewsWeekly': '每周自动续订，可随时在「设置 › 账单」中取消。',
    'billing.oneTimePayment': '一次性付款，无需续订。',
    'billing.continueFree': '继续使用免费版',
    /** 「继续使用免费版」下方的额度说明。 */
    'billing.freeTierLimit': '每周 5 项任务',
    /** 删除线原价前的屏幕阅读器提示。 */
    'billing.regularPrice': '原价：',
    /** 优惠前原价的屏幕阅读器提示。 */
    'billing.withoutTheCode': '未使用优惠码：',
    'billing.nothingToPay': '本次无需付款，也无需绑定银行卡，支付平台将直接确认订单。',
    'billing.codeCheckFailed': '无法验证优惠码，请检查网络连接。',
    'billing.haveCode': '有优惠码？',
    'billing.promotionCode': '优惠码',
    'billing.apply': '应用',
    /** `{code}` 为优惠码，`{price}` 为折后金额。 */
    'billing.codeApplied': '已应用 {code}：今日实付 {price}。',
    'billing.founderOffer': '创始特惠',
    'billing.launchOffer': '首发特惠',
    /** 方案标签：“首发立减 20%”。 */
    'billing.launchPercent': '首发 −{percent}%',
    'billing.launchOfferPercent': '首发立减 {percent}%',
    'billing.legal': '法律信息',
    'billing.termsOfService': '服务条款',
    'billing.privacyPolicy': '隐私政策',
    'billing.lastUpdated': '最后更新：{date}',
    'billing.checkoutFailed': '无法打开结账页面，请重试。',
    /** 额度上限弹窗：免费账号超出本周新建任务上限。 */
    'billing.limitTitle': '本周已达到 {limit} 项任务上限',
    /** `{text}` 为暂存草稿的任务内容；`{date}` 为额度重置日期。 */
    'billing.limitDraft':
        '已将「{text}」保存为草稿；选择付费方案或待 {date} 免费额度重置后即可添加。',
    /** 本地创建但因超限暂未同步的任务。 */
    'billing.limitHeld':
        '「{text}」已保留在当前设备，选择付费方案或待 {date} 免费额度重置后自动同步。',
    'billing.limitResets': '免费额度将于 {date} 重置。',
    'billing.limitPlansUnavailable': '无法加载方案列表，请检查网络连接。',
    'billing.seePlans': '查看方案',
    'billing.limitCompleted': {
        one: '本周已完成任务',
        other: '本周已完成任务',
    },
    'billing.limitWeeks': {
        one: '已持续规划周数',
        other: '已持续规划周数',
    },
    'billing.limitMonthlyNote': '随时取消。',
    'billing.limitWeeklyNote': '轻量体验，无长期束缚。',
    'billing.limitLifetimeNote': '一次买断，无需订阅。',
    /** 月付标签：相对周付的节省比例。 */
    'billing.savePercent': '省 {percent}%',
    'billing.subscribeMonthly': '按月订阅（{price}/月）',
    'billing.subscribeWeekly': '按周订阅（{price}/周）',
    'billing.buyLifetime': '立即买断（{price}）',
    'billing.notNowButton': '暂不',
    /** 点击「继续使用免费版」后展示的一次性终身优惠。 */
    'billing.offerBadge': '一次性买断',
    'billing.offerTitle': '一次付费，省心无忧',
    'billing.offerDescription':
        '在继续使用免费版前不妨考虑终身版：无需按期订阅，告别每周 5 项任务限制，价格仅约等于 6 个月月付。',
    /** 终身版价格后缀。 */
    'billing.once': '一次性',
    /** 付款成功后的欢迎标题。`{name}` 为用户名字。 */
    'billing.celebrationTitle': '开通成功，{name}！',
    /** 账号未填写姓名时的欢迎标题。 */
    'billing.celebrationTitleNoName': '开通成功！',
    /** `{plan}` 为方案名称。 */
    'billing.celebrationDescription':
        '你的{plan}已生效，现在周计划将在你的所有设备间自动同步。',
    /** 方案名称尚未返回时的说明。 */
    'billing.celebrationDescriptionNoPlan':
        '你的方案已生效，现在周计划将在你的所有设备间自动同步。',
    'billing.nextStep': '下一步建议',
    'billing.nextStepReminder': '给任务加上时间，我们会在开始前 5 分钟提醒你。',
    'billing.goToMyWeek': '前往我的周计划',
} as const;
