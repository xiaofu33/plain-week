/** 可安装应用：更新与离线提示、安装指引弹窗、意见反馈。 */
export const pwa = {
    'pwa.offlineVisit': '当前处于离线状态，此页面需要网络连接。',
    'pwa.updateAvailable': '发现新版本',
    'pwa.reload': '刷新',
    'pwa.sendFeedback': '意见反馈',
    'pwa.installMobileApp': '安装手机版',
    'pwa.installTitle': '在手机上使用 Plain Week',
    'pwa.installDescriptionSignedIn':
        '安装为桌面应用，直接从主屏幕打开并支持离线使用。在手机上登录同一账号即可同步本周计划。',
    'pwa.installDescriptionGuest':
        '安装为桌面应用，直接从主屏幕打开并支持离线使用。未登录时，手机端会独立保存本地计划。',
    'pwa.qrLabel': '{value} 的二维码',
    'pwa.scanCode':
        '使用手机相机扫描二维码，或在手机浏览器中打开 <host>{host}</host>。',
    'pwa.iphone': 'iPhone',
    'pwa.android': 'Android',
    'pwa.iphoneOpenSafari': '在 Safari 浏览器中打开。',
    'pwa.iphoneShare': '轻点分享按钮 <shareIcon></shareIcon>。',
    'pwa.iphoneAddToHome':
        '选择<action>添加到主屏幕</action> <addIcon></addIcon>，然后轻点「添加」。',
    'pwa.androidOpenChrome': '在 Chrome 浏览器中打开。',
    'pwa.androidMenu': '轻点右上角菜单 <menuIcon></menuIcon>。',
    'pwa.androidInstall':
        '选择<action>安装应用</action>（或「添加到主屏幕」），然后轻点「安装」。',
    'pwa.gotIt': '知道了',
} as const;
