/** 设置页面及其相关组件文案。 */
export const settings = {
    // 布局与导航
    'settings.layout.title': '设置',
    'settings.layout.description': '管理你的个人资料与账号设置',
    'settings.layout.sendFeedback': '意见反馈',
    'settings.layout.backToPlanner': '返回周计划',
    'settings.nav.profile': '个人资料',
    'settings.nav.security': '账号安全',
    'settings.nav.appearance': '外观',
    'settings.nav.preferences': '偏好设置',
    'settings.nav.labels': '标签',
    'settings.nav.notifications': '通知提醒',
    'settings.nav.integrations': '外部集成',
    'settings.nav.agents': '智能体与应用',
    'settings.nav.data': '数据管理',
    'settings.nav.billing': '账单',

    // 个人资料
    'settings.profile.title': '个人资料设置',
    'settings.profile.heading': '个人资料',
    'settings.profile.description': '更新你的姓名与电子邮箱地址',
    'settings.profile.name': '姓名',
    'settings.profile.namePlaceholder': '请输入姓名',
    'settings.profile.email': '电子邮箱',
    /** `<resend>` 包裹重新发送验证邮件的链接。 */
    'settings.profile.unverified':
        '你的电子邮箱尚未验证。<resend>点击此处重新发送验证邮件。</resend>',
    'settings.profile.verificationSent': '新的验证链接已发送到你的电子邮箱。',

    // 注销账号
    'settings.deleteUser.title': '注销账号',
    'settings.deleteUser.description': '永久删除你的账号及其全部数据',
    'settings.deleteUser.warning': '警告',
    'settings.deleteUser.warningText': '请谨慎操作，此操作无法撤销。',
    'settings.deleteUser.button': '注销账号',
    'settings.deleteUser.dialogTitle': '确定要注销你的账号吗？',
    'settings.deleteUser.dialogDescription':
        '账号注销后，所有关联资源与数据都将被永久删除。请输入你的密码以确认永久注销账号。',
    'settings.deleteUser.password': '密码',
    'settings.deleteUser.dialogDescriptionNoPassword':
        '账号注销后，所有关联资源与数据都将被永久删除。',
    'settings.deleteUser.confirmFirst': '注销账号前，请先通过单点登录验证身份。',
    /** `<link>` 包裹前往 Apple 订阅管理页面的链接。 */
    'settings.deleteUser.appStore':
        '注销账号不会自动取消你在应用商店的订阅。<link>请前往 Apple 账号取消订阅</link>，以免继续扣费。',
    'settings.deleteUser.googlePlay':
        '你的 Google Play 订阅将被取消：不再自动续订，已支付费用不予退还。',

    // 账号安全
    'settings.security.title': '安全设置',
    'settings.security.passwordTitle': '修改密码',
    'settings.security.passwordDescription': '请使用足够长且随机的密码以保障账号安全',
    'settings.security.currentPassword': '当前密码',
    'settings.security.newPassword': '新密码',
    'settings.security.confirmPassword': '确认新密码',
    'settings.security.setPasswordTitle': '设置密码',
    'settings.security.setPasswordDescription':
        '你目前使用单点登录。设置密码后，也可以使用邮箱和密码登录。',

    // 两步验证
    'settings.twoFactor.title': '两步验证',
    'settings.twoFactor.description': '管理你的两步验证设置',
    'settings.twoFactor.enabledHint':
        '登录时将提示你输入动态安全验证码，可通过手机上的身份验证器应用获取。',
    'settings.twoFactor.disabledHint':
        '启用两步验证后，登录时将提示你输入动态安全验证码，可通过手机上的身份验证器应用获取。',
    'settings.twoFactor.disable': '停用两步验证',
    'settings.twoFactor.enable': '启用两步验证',
    'settings.twoFactor.continueSetup': '继续设置',
    'settings.twoFactor.recoveryTitle': '两步验证恢复码',
    'settings.twoFactor.recoveryDescription':
        '当你遗失验证设备时，可使用恢复码找回账号访问权限。请将其妥善保存在安全的密码管理器中。',
    'settings.twoFactor.viewCodes': '查看恢复码',
    'settings.twoFactor.hideCodes': '隐藏恢复码',
    'settings.twoFactor.regenerate': '重新生成恢复码',
    'settings.twoFactor.codesLabel': '恢复码列表',
    'settings.twoFactor.codesLoading': '正在加载恢复码',
    /** `<strong>` 包裹「重新生成恢复码」按钮名称。 */
    'settings.twoFactor.codesWarning':
        '每个恢复码仅可使用一次，使用后即失效。如需更多恢复码，请点击上方的<strong>重新生成恢复码</strong>。',
    'settings.twoFactor.enabledTitle': '已启用两步验证',
    'settings.twoFactor.enabledDescription':
        '两步验证已开启。请使用身份验证器应用扫描二维码或输入配置密钥。',
    'settings.twoFactor.verifyTitle': '验证动态码',
    'settings.twoFactor.verifyDescription': '请输入身份验证器应用中的 6 位验证码',
    'settings.twoFactor.setupTitle': '启用两步验证',
    'settings.twoFactor.setupDescription':
        '请使用身份验证器应用扫描二维码或手动输入配置密钥以完成启用',
    'settings.twoFactor.manualEntry': '或手动输入配置密钥',
    'settings.twoFactor.confirm': '确认',
    'settings.twoFactor.qrFailed': '获取二维码失败',
    'settings.twoFactor.keyFailed': '获取配置密钥失败',
    'settings.twoFactor.codesFailed': '获取恢复码失败',

    // 通行密钥
    'settings.passkeys.title': '通行密钥',
    'settings.passkeys.description': '管理用于免密登录的通行密钥',
    'settings.passkeys.emptyTitle': '暂无通行密钥',
    'settings.passkeys.emptyDescription': '添加通行密钥以实现免密登录',
    /** `{time}` 为相对时间，如“3 天前”。 */
    'settings.passkeys.added': '添加于 {time}',
    'settings.passkeys.lastUsed': '上次使用于 {time}',
    /** 删除图标按钮的屏幕阅读器文案。 */
    'settings.passkeys.remove': '移除',
    'settings.passkeys.removeTitle': '移除通行密钥',
    'settings.passkeys.removeDescription':
        '确定要移除通行密钥“{name}”吗？移除后将无法再使用它登录。',
    'settings.passkeys.removing': '正在移除…',
    'settings.passkeys.unsupported': '当前浏览器不支持通行密钥。',
    'settings.passkeys.add': '添加通行密钥',
    'settings.passkeys.nameLabel': '通行密钥名称',
    'settings.passkeys.namePlaceholder': '例如：我的电脑、常用手机',
    'settings.passkeys.nameHint': '起一个便于日后识别的名称。',
    'settings.passkeys.register': '注册通行密钥',
    'settings.passkeys.registering': '正在注册…',
    /** 新通行密钥的建议名称，例如“Mac 上的 Chrome”。 */
    'settings.passkeys.defaultName': '{os} 上的 {browser}',
    'settings.passkeys.signIn': '使用通行密钥登录',
    'settings.passkeys.authenticating': '正在验证…',
    'settings.passkeys.orEmail': '或使用邮箱继续',

    // 外观
    'settings.appearance.title': '外观设置',
    'settings.appearance.description': '自定义你的界面外观主题',
    'settings.appearance.light': '浅色',
    'settings.appearance.dark': '深色',
    'settings.appearance.system': '跟随系统',

    // 通知提醒
    'settings.notifications.title': '通知提醒',
    'settings.notifications.description': '为你安排的任务发送提醒',
    'settings.notifications.explanation':
        '每天早上你会收到一条汇总通知，列出当天尚未完成且未设时间的任务；设置了时间的任务则会在开始前 5 分钟单独提醒。点击通知可直接打开对应任务，汇总通知则会打开周计划。',
    'settings.notifications.needsInstallTitle': '将 Plain Week 添加到主屏幕',
    'settings.notifications.needsInstall':
        '在 iPhone 和 iPad 上，仅支持通过添加到主屏幕的应用接收通知（需系统 16.4 及以上）。请在 Safari 中轻点「分享」›「添加到主屏幕」，从主屏幕打开后再开启通知。',
    'settings.notifications.unsupportedTitle': '当前浏览器不支持通知',
    'settings.notifications.unsupported':
        '当前浏览器无法接收 Plain Week 的推送通知。请使用较新版本的 Chrome、Edge、Firefox 或 Safari。',
    'settings.notifications.deniedTitle': '通知权限已被拦截',
    'settings.notifications.denied':
        '当前浏览器阻止了 Plain Week 的通知。请在浏览器地址栏旁的站点权限设置中允许通知，然后返回此处开启。',
    'settings.notifications.turnedOn': '已为当前设备开启通知。',
    'settings.notifications.turnedOff': '已为当前设备关闭通知。',
    'settings.notifications.stayOff': '通知未开启：请在浏览器弹窗中点击允许。',
    'settings.notifications.turnOffFailed': '关闭通知失败，请重试。',
    'settings.notifications.turnOnFailed': '开启通知失败，请刷新页面后重试。',
    'settings.notifications.offline': '当前处于离线状态，恢复网络后再开启通知。',
    /** 首次添加带时间任务后的单次提醒引导。`{task}` 为任务文本。 */
    'settings.notifications.promptTitle': '需要在「{task}」开始前提醒你吗？',
    'settings.notifications.promptDescription':
        '每个定时任务开始前 5 分钟提醒一次，外加每天早晨一次汇总。绝无多余打扰。',
    'settings.notifications.promptAccept': '开启提醒',
    'settings.notifications.promptDismiss': '暂不',
    'settings.notifications.deviceLabel': '本机通知',
    'settings.notifications.deviceHint':
        '请在每台需要接收提醒的手机或电脑上分别开启。退出登录会自动关闭本机通知。',
    'settings.notifications.morningLabel': '每日晨间汇总',
    /** `{timezone}` 为时区标识，如“Asia/Shanghai”。 */
    'settings.notifications.timezone':
        '按你的时区 {timezone} 发送（取自最近一次同步的设备）。',
    'settings.notifications.timezoneUnknown':
        '任一设备完成同步后将按你的时区发送；在此之前按服务器时区发送。',

    // 外部集成
    'settings.integrations.title': '外部集成',
    'settings.integrations.description': '将 Plain Week 连接到其他服务',
    'settings.integrations.needsReconnecting': '需要重新连接',
    'settings.integrations.googleDescription':
        '在你的 Google 账号中创建名为“Plain Week”的日历以展示计划任务。同步为单向：请在此处编辑任务，而非在日历中修改。',
    'settings.integrations.googleBroken':
        'Google 已停止接受对 {email} 的访问授权。请重新连接以保持日历同步更新。',
    'settings.integrations.googleConnected':
        '已连接到 {email}。你的计划任务将显示在其中的“Plain Week”日历中。',
    'settings.integrations.connect': '连接',
    'settings.integrations.reconnect': '重新连接',
    'settings.integrations.disconnect': '断开连接',
    'settings.integrations.disconnectTitle': '断开 Google 日历连接？',
    'settings.integrations.disconnectBroken':
        'Plain Week 已无法访问 {email}，原有的“Plain Week”日历会保留在原处；如不再需要，请在 Google 日历中手动删除。你的任务仍安全保存在 Plain Week 中。',
    'settings.integrations.disconnectDescription':
        '将从 {email} 中删除“Plain Week”日历。你的任务仍安全保存在 Plain Week 中。',
    'settings.integrations.waiting': '等待首次同步。',
    /** `<when>` 包裹相对时间（如“5 分钟前”）。 */
    'settings.integrations.lastSynced': '上次同步：<when>{time}</when>。',
    'settings.integrations.syncProblem': '上次同步出现异常',
    'settings.integrations.ics.title': '日历订阅源',
    'settings.integrations.ics.description':
        '在苹果日历、iCloud、Outlook 或其他日历应用中订阅你的计划任务。订阅源为只读，请在此处编辑任务。日历应用通常每 15 分钟至数小时刷新一次。',
    'settings.integrations.ics.enabled':
        '将下方链接作为订阅日历添加到你的日历应用中。日历应用通常每 15 分钟至数小时刷新一次。',
    /** `<plan>` 包裹前往方案页的链接。 */
    'settings.integrations.ics.needsPlan':
        '日历订阅源需要付费方案：<plan>选择方案</plan>即可开启。',
    'settings.integrations.ics.enable': '启用',
    'settings.integrations.ics.urlLabel': '日历订阅链接',
    'settings.integrations.ics.copy': '复制',
    'settings.integrations.ics.copied': '已复制链接',
    'settings.integrations.ics.copyFailed': '复制失败，请手动选中链接进行复制。',
    'settings.integrations.ics.open': '在日历应用中打开',
    'settings.integrations.ics.private':
        '请妥善保管此链接：任何获取该链接的人都能查看你的任务和备注。',
    'settings.integrations.ics.pausedTitle': '你的日历订阅已暂停更新',
    /** `<plan>` 包裹前往方案页的链接。 */
    'settings.integrations.ics.paused':
        '日历订阅源需要付费方案。<plan>选择方案</plan>以恢复更新，或将其停用。',
    'settings.integrations.ics.failed': '操作未能完成，请稍后重试。',
    'settings.integrations.ics.howTo': '如何订阅',
    /** `<b>` 包裹应用名称。 */
    'settings.integrations.ics.howToApple':
        '<b>苹果日历</b>（Mac）：点击「文件 › 新建日历订阅」，或直接点击「在日历应用中打开」。',
    'settings.integrations.ics.howToIcloud':
        '<b>iCloud</b>（网页版）：在「日历」旁点击「+ › 添加订阅日历」。',
    'settings.integrations.ics.howToOutlook':
        '<b>Outlook</b>：点击「添加日历 › 从网络订阅」。',
    'settings.integrations.ics.howToGoogle':
        '<b>Google 日历</b>：点击「其他日历 › + › 通过网址添加」。',
    'settings.integrations.ics.regenerate': '重新生成链接',
    'settings.integrations.ics.regenerateTitle': '生成新的订阅链接？',
    'settings.integrations.ics.regenerateDescription':
        '当前链接将立即失效，已订阅的日历会停止更新，你需要使用新链接重新订阅。',
    'settings.integrations.ics.disable': '停用',
    'settings.integrations.ics.disableTitle': '停用日历订阅源？',
    'settings.integrations.ics.disableDescription':
        '链接将立即失效，已订阅的日历会停止更新。请在日历应用中移除该订阅。你的任务仍保留在 Plain Week 中。',

    // 智能体与应用
    'settings.agents.title': '智能体与应用',
    'settings.agents.description': '允许 Claude 等智能体和第三方应用查看并规划你的一周',
    /** 实例关闭 MCP 服务时的说明。 */
    'settings.agents.descriptionApiOnly': '允许第三方应用查看并规划你的一周',
    'settings.agents.needsPlanTitle': '智能体接入需要付费方案',
    /** `<plan>` 包裹前往方案页的链接；`{limit}` 为免费版每周任务上限。 */
    'settings.agents.needsPlan':
        '第三方应用可在免费方案下使用（每周最多新建 {limit} 项任务）。你可以现在配置智能体，待<plan>选择付费方案</plan>后即可生效。',
    'settings.agents.url.title': '远程服务地址',
    'settings.agents.url.description':
        'Plain Week 提供标准远程服务接口，将此地址添加到支持远程接入的智能体即可使用。',
    'settings.agents.url.copy': '复制地址',
    'settings.agents.copy': '复制',
    'settings.agents.copied': '已复制',
    'settings.agents.copyFailed': '复制失败，请手动选中文本进行复制。',
    /** `<when>` 包裹相对时间（如“3 天前”）。 */
    'settings.agents.created': '创建于 <when>{time}</when>',
    'settings.agents.connected': '连接于 <when>{time}</when>',
    'settings.agents.lastUsed': '上次使用于 <when>{time}</when>',
    'settings.agents.neverUsed': '从未使用',
    'settings.agents.setup.title': '连接智能体或应用',
    'settings.agents.setup.description':
        '智能体和应用将获得与你相同的周计划权限：可查看、添加、修改和删除任务。',
    'settings.agents.setup.titleApps': '连接应用',
    'settings.agents.setup.descriptionApps':
        '应用将获得与你相同的周计划权限：可查看、添加、修改和删除任务。',
    'settings.agents.setup.appsTab': '应用',
    'settings.agents.setup.otherClients': '其他客户端',
    /** `<strong>` 包裹客户端中的按钮名称。 */
    'settings.agents.setup.claudeStep1':
        '在 claude.ai 或 Claude 桌面端中，打开「设置 › 连接器」，选择<strong>添加自定义连接器</strong>。',
    'settings.agents.setup.claudeStep2':
        '将其命名为“Plain Week”，并粘贴上方的远程服务地址。',
    'settings.agents.setup.claudeStep3':
        '点击「连接」，并在弹出的 Plain Week 窗口中点击「批准」，无需手动创建令牌。',
    'settings.agents.setup.claudeCodeIntro': '先在下方创建一个个人令牌，然后运行：',
    'settings.agents.setup.copyCommand': '复制命令',
    'settings.agents.setup.otherIntro':
        '适用于支持远程接入协议的客户端。支持网页授权的客户端只需填写地址；其他客户端请附带个人令牌：',
    'settings.agents.setup.copyConfiguration': '复制配置',
    'settings.agents.tokens.title': '个人令牌',
    'settings.agents.tokens.description':
        '供无法通过网页登录、需使用令牌认证的智能体和应用使用。请妥善保密：在撤销前，令牌拥有你周计划的完整访问权限。',
    'settings.agents.tokens.newTokenTitle': '请立即复制“{name}”的令牌',
    'settings.agents.tokens.newTokenHint': '关闭后将无法再次查看此令牌。',
    'settings.agents.tokens.copy': '复制令牌',
    'settings.agents.tokens.new': '新建令牌',
    'settings.agents.tokens.placeholder': '例如：笔记本上的开发助手',
    'settings.agents.tokens.create': '创建',
    'settings.agents.tokens.empty': '暂无个人令牌。',
    'settings.agents.tokens.revoke': '撤销',
    'settings.agents.tokens.revokeTitle': '撤销“{name}”？',
    'settings.agents.tokens.revokeDescription':
        '使用此令牌的智能体和应用将立即失去访问权限，此操作无法撤销。',
    'settings.agents.apps.title': '已连接的应用',
    'settings.agents.apps.description': '你曾批准连接到 Plain Week 的智能体和应用。',
    'settings.agents.apps.setup.signIn':
        '在兼容应用中选择「登录」并在弹出窗口中批准即可，无需令牌；不支持网页登录的应用可改用个人令牌。',
    'settings.agents.apps.setup.building':
        '正在开发自己的客户端？应用可通过开放接口同步数据，支持网页授权登录或在请求头中附带个人令牌。',
    'settings.agents.apps.setup.baseUrl': '接口基础地址',
    'settings.agents.apps.setup.copyApiUrl': '复制接口地址',
    'settings.agents.apps.setup.header': '请求头',
    'settings.agents.apps.setup.copyHeader': '复制请求头',
    'settings.agents.apps.setup.tryIt': '测试请求',
    'settings.agents.apps.setup.metadata': '授权服务元数据',
    'settings.agents.apps.setup.copyMetadataUrl': '复制元数据地址',
    /** `<code>` 包裹协议头。 */
    'settings.agents.apps.setup.metadataHint':
        '列出授权、令牌与客户端注册端点。应用可自动注册并回调至本地环回地址或 <code>plainweek://</code> 链接。',
    'settings.agents.apps.empty': '暂无已连接的应用。',
    'settings.agents.apps.disconnect': '断开连接',
    'settings.agents.apps.disconnectTitle': '断开 {name}？',
    'settings.agents.apps.disconnectDescription':
        '{name} 将立即失去对你周计划的访问权限。如需再次使用，需重新连接并批准。',
    'settings.agents.activity.title': '操作记录',
    'settings.agents.activity.description':
        '展示最近 90 天内智能体对你周计划所做的更改。如需撤销，可让智能体撤回或在周计划中直接编辑。',
    'settings.agents.activity.empty': '智能体尚未进行过任何更改。',
    'settings.agents.activity.clientToken': '个人令牌',
    'settings.agents.activity.clientOauth': '已连接应用',
    'settings.agents.activity.pages': '操作记录分页',
    'settings.agents.activity.newer': '较新',
    'settings.agents.activity.older': '较早',

    // 账单
    'settings.billing.title': '账单',
    'settings.billing.description': '管理你的订阅方案、付款方式与发票记录',
    'settings.billing.lifetime': '终身版',
    'settings.billing.lifetimeSince': '自 {date} 起已归你永久使用，同步服务永久有效。',
    'settings.billing.lifetimeDescription': '同步服务永久有效。',
    'settings.billing.paymentFailed': '订阅扣款失败',
    'settings.billing.paymentFailedDescription':
        '请更新付款方式以继续同步。在此期间，你的任务仍保留在当前设备。',
    'settings.billing.weekly': '周付方案',
    'settings.billing.cancelled': '已取消订阅。同步服务将继续有效至 {date}。',
    'settings.billing.renewsOn': '将于 {date} 自动续订。',
    'settings.billing.renewsWeekly': '每周自动续订。',
    'settings.billing.monthly': '月付方案',
    'settings.billing.renewsMonthly': '每月自动续订。',
    'settings.billing.noPlan': '暂无方案',
    'settings.billing.noPlanDescription': '选择一个方案以在所有设备间同步任务。',
    'settings.billing.choosePlan': '选择方案',
    /** 免费账号说明。 */
    'settings.billing.freePlan': '免费方案',
    /** `{date}` 为额度重置的星期。 */
    'settings.billing.freeUsage':
        '本周已新建 {used}/{limit} 项任务，将于{date}重置。选择付费方案即可解除数量限制。',
    'settings.billing.invoices': '发票记录',
    'settings.billing.manage': '管理订阅',
    /** 应用商店名称。 */
    'settings.billing.storeAppStore': 'App Store',
    'settings.billing.storeGooglePlay': 'Google Play',
    'settings.billing.storeRenewsOn': '将于 {date} 续订。请在 {store} 中更改或取消。',
    'settings.billing.storeEndsOn':
        '将于 {date} 到期，到期前同步保持可用（购自 {store}）。',
    'settings.billing.storePaymentFailed':
        '上次续订扣款失败。请在 {store} 中更新付款方式以继续同步。',
    'settings.billing.storeLifetime': '购自 {store}，同步服务永久有效。',
    'settings.billing.storeLifetimeOn': '于 {date} 购自 {store}，同步服务永久有效。',
    'settings.billing.storeManage': '在 {store} 中管理',
    /** 屏幕阅读器的新标签页提示。 */
    'settings.billing.opensInNewTab': '（在新标签页中打开）',
    /** 额外的商店订阅续费提醒。 */
    'settings.billing.storeAlsoRenewing':
        '你在 {store} 中的{plan}也将于 {date} 续订，请前往该处取消以避免重复扣费。',
    /** 额外的商店订阅重试扣款提醒。 */
    'settings.billing.storeAlsoRetrying':
        '你在 {store} 中的{plan}扣款失败并正在重试。如不再需要，请前往该处取消。',
    'settings.billing.upgrade': '升级为终身版',
    'settings.billing.upgradeDescription':
        '一次性买断，告别周期续费。你当前的订阅将在已付周期结束后自动终止。',

    // 数据管理（导出与导入）
    'settings.data.title': '数据管理',
    'settings.data.export.title': '导出数据',
    'settings.data.export.description':
        '将你的所有任务（包含重复任务）下载为备份文件，可用于本地存档或迁移到其他 Plain Week 实例。',
    'settings.data.export.button': '导出数据',
    'settings.data.import.title': '导入数据',
    'settings.data.import.description':
        '将导出文件中的任务添加到当前周计划。已有任务不受影响；重复导入同一文件会添加重复的任务。',
    'settings.data.import.button': '导入数据…',
    'settings.data.format.title': '文件格式',
    /** 文件名格式保持原样。 */
    'settings.data.format.description':
        '导出的 plain-week-export-YYYY-MM-DD.json 文件包含格式标记、版本号及完整任务列表（内容、日期或「以后再说」栏位、排序位置、完成状态、颜色、时间、备注、子任务与重复规则），不包含已删除的任务。',
    /** `{formatted}` 为按当前语言格式化的数量。 */
    'settings.data.tasks': {
        one: '{formatted} 项任务',
        other: '{formatted} 项任务',
    },
    /** `{tasks}` 为任务数量文本，如“12 项任务”。 */
    'settings.data.preview': '将新增 {tasks}，你现有的任务不会被修改。',
    'settings.data.previewRecurring':
        '将新增 {tasks}（含 {recurring} 项重复任务），你现有的任务不会被修改。',
    'settings.data.importing': '正在导入 {tasks}…',
    'settings.data.importingButton': '正在导入…',
    'settings.data.importButton': '开始导入',
    'settings.data.progress': '导入进度',
    'settings.data.exported': '已导出 {tasks}',
    'settings.data.exportedNotSynced':
        '当前尚未与账号完成同步，导出结果可能缺少其他设备上的最新更改。',
    'settings.data.imported': '已导入 {tasks}',
    'settings.data.nothingToExport': '当前没有可导出的任务。',
    'settings.data.nothingInFile': '此文件中没有任务数据。',
    'settings.data.exportFailed': '导出数据失败。',
    'settings.data.readFailed': '无法读取此文件。',
    'settings.data.importFailed': '导入此文件失败。',
    'settings.data.importStopped': '导入在写入 {written}/{total} 项任务后中止，已写入的任务已保留。',

    // 导入校验错误提示
    'settings.transfer.tooLarge': '文件过大，无法导入（超过 {size} MB）。',
    'settings.transfer.notJson': '此文件不是有效的标准数据格式。',
    'settings.transfer.notExport': '这不是 Plain Week 的导出文件。',
    'settings.transfer.newerVersion':
        '此文件来自更新版本的 Plain Week（格式版本 {version}），请更新应用后再导入。',
    'settings.transfer.unsupportedVersion': '不支持的导出格式版本：{version}。',
    'settings.transfer.noTaskList': '此文件中缺少任务列表。',
    /** 导入错误中的条目名称，`{number}` 从 1 开始计数。 */
    'settings.transfer.task': '第 {number} 项任务',
    'settings.transfer.notObject': '{label}不是有效对象。',
    /** `{field}` 为文件字段名（保持原样）；`{rule}` 为校验规则提示。 */
    'settings.transfer.fieldError': '{label}：字段“{field}”{rule}。',
    'settings.transfer.rule.duplicateId': '与文件中的其他任务重复',
    'settings.transfer.rule.missing': '缺失',
    'settings.transfer.rule.string': '必须为文本',
    'settings.transfer.rule.notEmpty': '不能为空',
    'settings.transfer.rule.boolean': '必须为布尔值',
    'settings.transfer.rule.timestamp': '必须为标准时间戳格式（如 2026-10-15T08:35:00.123Z）',
    'settings.transfer.rule.timestampOrNull': '必须为时间戳或空值',
    'settings.transfer.rule.list': '必须为列表',
    'settings.transfer.rule.object': '必须为对象',
    'settings.transfer.rule.objectOrNull': '必须为对象或空值',
    'settings.transfer.rule.subtaskId': '必须为 1 至 {max} 个字符的文本',
    'settings.transfer.rule.unknownKey': '包含未知键名“{key}”',
    'settings.transfer.rule.dateOrNull': '必须为日期格式（如 2026-10-15）或空值',
    'settings.transfer.rule.every': '必须为 1 至 {max} 之间的天数',
    'settings.transfer.rule.weekdays': '必须为 1 至 7 之间不重复且有序的星期列表',
    'settings.transfer.rule.dayOfMonth': '必须为 1 至 31 之间的日期数字',
    'settings.transfer.rule.recurrenceType': '必须为 "daily"、"weekly" 或 "monthly"',
    'settings.transfer.rule.somedayColumn': '必须为 0、1、2 或空值',
    'settings.transfer.rule.somedayRequired': '在 "date" 为空时必填',
    'settings.transfer.rule.positionMax': '最多包含 {max} 个字符',
    'settings.transfer.rule.colorOneOf': '必须为以下值之一：{colors}',
    'settings.transfer.rule.taskIdOrNull': '必须为任务标识或空值',
    'settings.transfer.rule.selfSeries': '不能指向任务自身',
    'settings.transfer.rule.dateRequired': '对重复任务为必填项',
    'settings.transfer.rule.exceptionRecurrence': '不能在重复系列的例外项上设置',
    'settings.transfer.rule.untilBefore': '不能早于任务日期',
    'settings.transfer.rule.exceptionRequired': '对重复系列的例外项为必填项',
    'settings.transfer.rule.timeOrNull': '必须为时间格式（如 09:30）或空值',

    // 相对时间
    'settings.relativeTime.now': '刚刚',
} as const;
