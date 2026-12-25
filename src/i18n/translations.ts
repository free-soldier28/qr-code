import type { Locale, QrContentType, ScanSource } from '../types';

export interface TranslationDict {
  appName: string;
  nav: {
    scanner: string;
    history: string;
    settings: string;
  };
  theme: {
    toggle: string;
    light: string;
    dark: string;
    system: string;
  };
  scanner: {
    title: string;
    subtitle: string;
    startCamera: string;
    stopCamera: string;
    switchCamera: string;
    torchOn: string;
    torchOff: string;
    uploadImage: string;
    dropHint: string;
    idleTitle: string;
    idleHint: string;
    startingCamera: string;
    scanningActive: string;
    permissionDeniedTitle: string;
    permissionDeniedHint: string;
    noCameraTitle: string;
    noCameraHint: string;
    cameraErrorTitle: string;
    cameraErrorHint: string;
    noQrFound: string;
    imageReadError: string;
    scanAnother: string;
    latestResult: string;
    cameraLabel: string;
    imageLabel: string;
    pasteHint: string;
  };
  result: {
    copy: string;
    copied: string;
    copyFailed: string;
    share: string;
    shareFallbackCopied: string;
    shareFailed: string;
    openLink: string;
    sendEmail: string;
    callNumber: string;
    sendSms: string;
    saveToHistory: string;
    saved: string;
    showQr: string;
    hideQr: string;
    rawContent: string;
    characters: string;
    close: string;
    deleteItem: string;
    wifiNetwork: string;
    wifiPassword: string;
    wifiSecurity: string;
    wifiHidden: string;
    wifiOpen: string;
    copyPassword: string;
    showPassword: string;
    hidePassword: string;
    yes: string;
    contactName: string;
    contactOrg: string;
    contactPhone: string;
    contactEmail: string;
    contactWebsite: string;
    emailTo: string;
    emailSubject: string;
    emailBody: string;
    smsTo: string;
    smsBody: string;
  };
  types: Record<QrContentType, string>;
  sources: Record<ScanSource, string>;
  history: {
    title: string;
    searchPlaceholder: string;
    filterAll: string;
    emptyTitle: string;
    emptyHint: string;
    noMatchesTitle: string;
    noMatchesHint: string;
    clearFilters: string;
    clearAll: string;
    clearConfirmTitle: string;
    clearConfirmHint: string;
    confirmDelete: string;
    cancel: string;
    itemsCount: (count: number) => string;
    historyCleared: string;
    itemDeleted: string;
    itemSaved: string;
    exportTxt: string;
    today: string;
    yesterday: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageTitle: string;
    languageHint: string;
    followSystem: string;
    detectedSystem: string;
    appearanceTitle: string;
    appearanceHint: string;
    scanningTitle: string;
    autoSaveTitle: string;
    autoSaveHint: string;
    soundTitle: string;
    soundHint: string;
    vibrateTitle: string;
    vibrateHint: string;
    storageTitle: string;
    storageHint: (count: number) => string;
    clearHistoryButton: string;
    languageNames: Record<Locale, string>;
  };
  pwa: {
    title: string;
    hint: string;
    installButton: string;
    installedLabel: string;
    iosButton: string;
    iosGuideTitle: string;
    iosStep1: string;
    iosStep2: string;
    iosStep3: string;
    browserHint: string;
    offlineNotice: string;
    close: string;
  };
}

export const SUPPORTED_LOCALES: Locale[] = ['ru', 'en', 'zh'];

const LOCALE_TAGS: Record<Locale, string> = {
  ru: 'ru-RU',
  en: 'en-US',
  zh: 'zh-CN',
};

export const translations: Record<Locale, TranslationDict> = {
  ru: {
    appName: 'QR Lens',
    nav: {
      scanner: 'Сканер',
      history: 'История',
      settings: 'Настройки',
    },
    theme: {
      toggle: 'Переключить тему',
      light: 'Светлая',
      dark: 'Тёмная',
      system: 'Системная',
    },
    scanner: {
      title: 'Сканер QR-кодов',
      subtitle: 'Наведите камеру на код или загрузите изображение с устройства.',
      startCamera: 'Запустить камеру',
      stopCamera: 'Остановить',
      switchCamera: 'Сменить камеру',
      torchOn: 'Вспышка вкл',
      torchOff: 'Вспышка',
      uploadImage: 'Загрузить фото',
      dropHint: 'Перетащите изображение с QR-кодом сюда',
      idleTitle: 'Камера выключена',
      idleHint: 'Нажмите «Запустить камеру» или выберите готовое изображение.',
      startingCamera: 'Подключение к камере…',
      scanningActive: 'Наведите рамку на QR-код',
      permissionDeniedTitle: 'Нет доступа к камере',
      permissionDeniedHint:
        'Разрешите доступ к камере в настройках браузера или загрузите изображение с QR-кодом.',
      noCameraTitle: 'Камера не найдена',
      noCameraHint:
        'На этом устройстве не обнаружена доступная камера. Вы можете загрузить фото или вставить скриншот.',
      cameraErrorTitle: 'Не удалось запустить камеру',
      cameraErrorHint:
        'Закройте другие приложения, использующие камеру, или загрузите изображение файла.',
      noQrFound: 'QR-код на изображении не найден',
      imageReadError: 'Не удалось прочитать выбранное изображение',
      scanAnother: 'Сканировать ещё',
      latestResult: 'Результат сканирования',
      cameraLabel: 'Камера',
      imageLabel: 'Изображение',
      pasteHint: 'Можно также вставить скриншот через Ctrl+V',
    },
    result: {
      copy: 'Копировать',
      copied: 'Скопировано',
      copyFailed: 'Не удалось скопировать',
      share: 'Поделиться',
      shareFallbackCopied: 'Меню шаринга недоступно — результат скопирован в буфер',
      shareFailed: 'Не удалось открыть меню шаринга',
      openLink: 'Открыть ссылку',
      sendEmail: 'Написать письмо',
      callNumber: 'Позвонить',
      sendSms: 'Отправить SMS',
      saveToHistory: 'Сохранить',
      saved: 'Сохранено',
      showQr: 'Показать QR',
      hideQr: 'Скрыть QR',
      rawContent: 'Исходное содержимое',
      characters: 'симв.',
      close: 'Закрыть',
      deleteItem: 'Удалить',
      wifiNetwork: 'Сеть Wi-Fi',
      wifiPassword: 'Пароль',
      wifiSecurity: 'Шифрование',
      wifiHidden: 'Скрытая сеть',
      wifiOpen: 'Без пароля',
      copyPassword: 'Копировать пароль',
      showPassword: 'Показать пароль',
      hidePassword: 'Скрыть пароль',
      yes: 'Да',
      contactName: 'Имя',
      contactOrg: 'Организация',
      contactPhone: 'Телефон',
      contactEmail: 'Почта',
      contactWebsite: 'Сайт',
      emailTo: 'Кому',
      emailSubject: 'Тема',
      emailBody: 'Сообщение',
      smsTo: 'Номер',
      smsBody: 'Текст',
    },
    types: {
      url: 'Ссылка',
      wifi: 'Wi-Fi',
      email: 'Почта',
      phone: 'Телефон',
      sms: 'SMS',
      vcard: 'Контакт',
      text: 'Текст',
    },
    sources: {
      camera: 'Камера',
      image: 'Изображение',
    },
    history: {
      title: 'История сканирования',
      searchPlaceholder: 'Поиск по истории…',
      filterAll: 'Все',
      emptyTitle: 'История пока пуста',
      emptyHint: 'Отсканируйте первый QR-код — он автоматически появится здесь.',
      noMatchesTitle: 'Ничего не найдено',
      noMatchesHint: 'Попробуйте изменить поисковый запрос или фильтр типа.',
      clearFilters: 'Сбросить фильтры',
      clearAll: 'Очистить',
      clearConfirmTitle: 'Удалить всю историю?',
      clearConfirmHint: 'Все сохранённые записи будут безвозвратно удалены из браузера.',
      confirmDelete: 'Удалить всё',
      cancel: 'Отмена',
      itemsCount: (count: number) => {
        const mod10 = count % 10;
        const mod100 = count % 100;
        if (mod10 === 1 && mod100 !== 11) return `${count} запись`;
        if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} записи`;
        return `${count} записей`;
      },
      historyCleared: 'История очищена',
      itemDeleted: 'Запись удалена',
      itemSaved: 'Сохранено в историю',
      exportTxt: 'Экспорт',
      today: 'Сегодня',
      yesterday: 'Вчера',
    },
    settings: {
      title: 'Настройки',
      subtitle: 'Язык интерфейса, тема оформления и поведение сканера.',
      languageTitle: 'Язык приложения',
      languageHint:
        'По умолчанию определяется языком системы. Если язык системы не поддерживается, выбирается английский.',
      followSystem: 'Как в системе',
      detectedSystem: 'Определён по системе',
      appearanceTitle: 'Оформление',
      appearanceHint: 'Выберите светлую, тёмную или системную тему.',
      scanningTitle: 'Параметры сканирования',
      autoSaveTitle: 'Автосохранение в историю',
      autoSaveHint: 'Автоматически добавлять каждый распознанный код в локальную историю.',
      soundTitle: 'Звуковой сигнал',
      soundHint: 'Короткий сигнал при успешном распознавании кода.',
      vibrateTitle: 'Вибрация',
      vibrateHint: 'Лёгкий тактильный отклик на поддерживаемых устройствах.',
      storageTitle: 'Локальная история',
      storageHint: (count: number) =>
        count === 0
          ? 'В браузере нет сохранённых записей.'
          : `Сохранено локально в браузере: ${count}.`,
      clearHistoryButton: 'Очистить историю',
      languageNames: {
        ru: 'Русский',
        en: 'English',
        zh: '简体中文',
      },
    },
    pwa: {
      title: 'Установка на устройство',
      hint: 'Добавьте QR Lens на экран «Домой» для быстрого запуска и работы офлайн.',
      installButton: 'Установить приложение',
      installedLabel: 'Приложение уже установлено на этом устройстве.',
      iosButton: 'Как установить на iOS',
      iosGuideTitle: 'Установка на iPhone и iPad',
      iosStep1: 'Нажмите кнопку «Поделиться» в нижней панели Safari.',
      iosStep2: 'Прокрутите меню и выберите «На экран «Домой»».',
      iosStep3: 'Нажмите «Добавить» в правом верхнем углу.',
      browserHint: 'Чтобы установить на телефон, откройте сайт в Chrome или Safari и выберите «Добавить на главный экран».',
      offlineNotice: 'Офлайн-режим — сканер и история доступны без сети.',
      close: 'Закрыть',
    },
  },
  en: {
    appName: 'QR Lens',
    nav: {
      scanner: 'Scanner',
      history: 'History',
      settings: 'Settings',
    },
    theme: {
      toggle: 'Toggle theme',
      light: 'Light',
      dark: 'Dark',
      system: 'System',
    },
    scanner: {
      title: 'QR Code Scanner',
      subtitle: 'Point your camera at a QR code or upload an image from your device.',
      startCamera: 'Start camera',
      stopCamera: 'Stop',
      switchCamera: 'Switch camera',
      torchOn: 'Flash on',
      torchOff: 'Flash',
      uploadImage: 'Upload image',
      dropHint: 'Drop an image containing a QR code here',
      idleTitle: 'Camera is off',
      idleHint: 'Tap “Start camera” or choose an image from your device.',
      startingCamera: 'Connecting to camera…',
      scanningActive: 'Align the QR code inside the frame',
      permissionDeniedTitle: 'Camera access denied',
      permissionDeniedHint:
        'Allow camera permission in your browser settings, or upload an image with a QR code.',
      noCameraTitle: 'No camera found',
      noCameraHint:
        'No usable camera was detected on this device. You can upload a photo or paste a screenshot.',
      cameraErrorTitle: 'Could not start camera',
      cameraErrorHint:
        'Close other apps using the camera, or upload an image file instead.',
      noQrFound: 'No QR code found in that image',
      imageReadError: 'Could not read the selected image',
      scanAnother: 'Scan another',
      latestResult: 'Scan result',
      cameraLabel: 'Camera',
      imageLabel: 'Image',
      pasteHint: 'You can also paste a screenshot with Ctrl+V',
    },
    result: {
      copy: 'Copy',
      copied: 'Copied',
      copyFailed: 'Copy failed',
      share: 'Share',
      shareFallbackCopied: 'Share menu unavailable — result copied to clipboard',
      shareFailed: 'Could not open share menu',
      openLink: 'Open link',
      sendEmail: 'Send email',
      callNumber: 'Call',
      sendSms: 'Send SMS',
      saveToHistory: 'Save',
      saved: 'Saved',
      showQr: 'Show QR',
      hideQr: 'Hide QR',
      rawContent: 'Raw content',
      characters: 'chars',
      close: 'Close',
      deleteItem: 'Delete',
      wifiNetwork: 'Wi-Fi network',
      wifiPassword: 'Password',
      wifiSecurity: 'Security',
      wifiHidden: 'Hidden network',
      wifiOpen: 'Open',
      copyPassword: 'Copy password',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      yes: 'Yes',
      contactName: 'Name',
      contactOrg: 'Organization',
      contactPhone: 'Phone',
      contactEmail: 'Email',
      contactWebsite: 'Website',
      emailTo: 'To',
      emailSubject: 'Subject',
      emailBody: 'Message',
      smsTo: 'Number',
      smsBody: 'Message',
    },
    types: {
      url: 'Link',
      wifi: 'Wi-Fi',
      email: 'Email',
      phone: 'Phone',
      sms: 'SMS',
      vcard: 'Contact',
      text: 'Text',
    },
    sources: {
      camera: 'Camera',
      image: 'Image',
    },
    history: {
      title: 'Scan history',
      searchPlaceholder: 'Search history…',
      filterAll: 'All',
      emptyTitle: 'No scans yet',
      emptyHint: 'Scan your first QR code and it will be saved here automatically.',
      noMatchesTitle: 'No matching results',
      noMatchesHint: 'Try adjusting your search query or type filter.',
      clearFilters: 'Reset filters',
      clearAll: 'Clear',
      clearConfirmTitle: 'Clear all scan history?',
      clearConfirmHint: 'All saved entries will be permanently removed from this browser.',
      confirmDelete: 'Clear all',
      cancel: 'Cancel',
      itemsCount: (count: number) => (count === 1 ? '1 item' : `${count} items`),
      historyCleared: 'History cleared',
      itemDeleted: 'Entry deleted',
      itemSaved: 'Saved to history',
      exportTxt: 'Export',
      today: 'Today',
      yesterday: 'Yesterday',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Interface language, theme appearance, and scanning behavior.',
      languageTitle: 'Language',
      languageHint:
        'Follows your system language by default. Unsupported system languages fall back to English.',
      followSystem: 'Match system',
      detectedSystem: 'Detected from system',
      appearanceTitle: 'Appearance',
      appearanceHint: 'Choose light, dark, or match your system preference.',
      scanningTitle: 'Scanning preferences',
      autoSaveTitle: 'Auto-save to history',
      autoSaveHint: 'Automatically save every decoded QR code in local history.',
      soundTitle: 'Scan sound',
      soundHint: 'Play a subtle chime when a QR code is detected.',
      vibrateTitle: 'Vibration',
      vibrateHint: 'Provide light haptic feedback on supported devices.',
      storageTitle: 'Local history',
      storageHint: (count: number) =>
        count === 0
          ? 'No entries are currently stored in this browser.'
          : `${count} ${count === 1 ? 'entry' : 'entries'} stored locally in this browser.`,
      clearHistoryButton: 'Clear history',
      languageNames: {
        ru: 'Русский',
        en: 'English',
        zh: '简体中文',
      },
    },
    pwa: {
      title: 'Install app',
      hint: 'Add QR Lens to your home screen for quick launch and offline access.',
      installButton: 'Install app',
      installedLabel: 'This app is already installed on your device.',
      iosButton: 'Install on iOS',
      iosGuideTitle: 'Install on iPhone or iPad',
      iosStep1: 'Tap the Share button in the Safari toolbar.',
      iosStep2: 'Scroll down and tap Add to Home Screen.',
      iosStep3: 'Tap Add in the top-right corner.',
      browserHint: 'Open this link in Chrome or Safari on your phone and choose “Add to Home Screen”.',
      offlineNotice: 'Offline mode — scanner and saved history work without internet.',
      close: 'Close',
    },
  },
  zh: {
    appName: 'QR Lens',
    nav: {
      scanner: '扫描',
      history: '历史',
      settings: '设置',
    },
    theme: {
      toggle: '切换主题',
      light: '浅色',
      dark: '深色',
      system: '跟随系统',
    },
    scanner: {
      title: '二维码扫描器',
      subtitle: '将摄像头对准二维码，或从设备上传图片进行识别。',
      startCamera: '开启摄像头',
      stopCamera: '停止',
      switchCamera: '切换镜头',
      torchOn: '闪光灯已开',
      torchOff: '闪光灯',
      uploadImage: '上传图片',
      dropHint: '将包含二维码的图片拖拽到此处',
      idleTitle: '摄像头未开启',
      idleHint: '点击“开启摄像头”或选择本地图片进行扫描。',
      startingCamera: '正在连接摄像头…',
      scanningActive: '请将二维码置于取景框内',
      permissionDeniedTitle: '无法访问摄像头',
      permissionDeniedHint: '请在浏览器设置中允许摄像头权限，或直接上传二维码图片。',
      noCameraTitle: '未检测到摄像头',
      noCameraHint: '当前设备没有可用摄像头，您可以上传照片或粘贴截图识别。',
      cameraErrorTitle: '摄像头启动失败',
      cameraErrorHint: '请关闭其他占用摄像头的应用，或改用上传图片方式识别。',
      noQrFound: '未在图片中识别到二维码',
      imageReadError: '无法读取所选图片',
      scanAnother: '继续扫描',
      latestResult: '扫描结果',
      cameraLabel: '摄像头',
      imageLabel: '图片',
      pasteHint: '也可使用 Ctrl+V 粘贴截图',
    },
    result: {
      copy: '复制',
      copied: '已复制',
      copyFailed: '复制失败',
      share: '分享',
      shareFallbackCopied: '当前环境不支持系统分享菜单，已为您复制到剪贴板',
      shareFailed: '无法打开分享菜单',
      openLink: '打开链接',
      sendEmail: '发送邮件',
      callNumber: '拨打电话',
      sendSms: '发送短信',
      saveToHistory: '保存',
      saved: '已保存',
      showQr: '显示二维码',
      hideQr: '隐藏二维码',
      rawContent: '原始内容',
      characters: '字符',
      close: '关闭',
      deleteItem: '删除',
      wifiNetwork: 'Wi-Fi 名称',
      wifiPassword: '密码',
      wifiSecurity: '加密方式',
      wifiHidden: '隐藏网络',
      wifiOpen: '无密码',
      copyPassword: '复制密码',
      showPassword: '显示密码',
      hidePassword: '隐藏密码',
      yes: '是',
      contactName: '姓名',
      contactOrg: '组织',
      contactPhone: '电话',
      contactEmail: '邮箱',
      contactWebsite: '网站',
      emailTo: '收件人',
      emailSubject: '主题',
      emailBody: '正文',
      smsTo: '号码',
      smsBody: '内容',
    },
    types: {
      url: '链接',
      wifi: 'Wi-Fi',
      email: '邮件',
      phone: '电话',
      sms: '短信',
      vcard: '联系人',
      text: '文本',
    },
    sources: {
      camera: '摄像头',
      image: '图片',
    },
    history: {
      title: '扫描历史',
      searchPlaceholder: '搜索历史记录…',
      filterAll: '全部',
      emptyTitle: '暂无扫描记录',
      emptyHint: '扫描二维码后，结果会自动保存在这里。',
      noMatchesTitle: '未找到匹配记录',
      noMatchesHint: '请尝试修改搜索关键词或筛选类型。',
      clearFilters: '重置筛选',
      clearAll: '清空',
      clearConfirmTitle: '确认清空全部历史记录？',
      clearConfirmHint: '所有本地保存的记录都将被永久删除。',
      confirmDelete: '清空全部',
      cancel: '取消',
      itemsCount: (count: number) => `${count} 条记录`,
      historyCleared: '历史记录已清空',
      itemDeleted: '记录已删除',
      itemSaved: '已保存到历史记录',
      exportTxt: '导出',
      today: '今天',
      yesterday: '昨天',
    },
    settings: {
      title: '设置',
      subtitle: '管理界面语言、外观主题与扫描行为。',
      languageTitle: '界面语言',
      languageHint: '默认跟随系统语言；若系统语言暂不支持，则自动使用英文。',
      followSystem: '跟随系统',
      detectedSystem: '已检测系统语言',
      appearanceTitle: '外观主题',
      appearanceHint: '选择浅色、深色或跟随系统设置。',
      scanningTitle: '扫描偏好',
      autoSaveTitle: '自动保存到历史记录',
      autoSaveHint: '每次成功识别二维码后自动保存到本地历史。',
      soundTitle: '提示音',
      soundHint: '识别成功时播放轻微提示音。',
      vibrateTitle: '震动反馈',
      vibrateHint: '在支持的设备上提供轻柔触感反馈。',
      storageTitle: '本地记录',
      storageHint: (count: number) =>
        count === 0 ? '浏览器中暂无已保存记录。' : `当前浏览器本地已保存 ${count} 条记录。`,
      clearHistoryButton: '清空历史记录',
      languageNames: {
        ru: 'Русский',
        en: 'English',
        zh: '简体中文',
      },
    },
    pwa: {
      title: '安装到设备',
      hint: '将 QR Lens 添加到主屏幕，支持快速启动与离线使用。',
      installButton: '安装应用',
      installedLabel: '此应用已安装在当前设备上。',
      iosButton: '在 iOS 上安装',
      iosGuideTitle: '在 iPhone / iPad 上安装',
      iosStep1: '点击 Safari 工具栏中的“分享”按钮。',
      iosStep2: '向下滚动并选择“添加到主屏幕”。',
      iosStep3: '点击右上角“添加”确认。',
      browserHint: '在手机浏览器中打开此页面，选择“添加到主屏幕”即可安装。',
      offlineNotice: '离线模式 — 扫描器与历史记录可无网使用。',
      close: '关闭',
    },
  },
};

export function detectSystemLocale(): Locale {
  if (typeof navigator === 'undefined') {
    return 'en';
  }
  const candidates =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];

  for (const rawLang of candidates) {
    if (!rawLang) continue;
    const base = rawLang.toLowerCase().split(/[-_]/)[0];
    if (base === 'ru') return 'ru';
    if (base === 'zh') return 'zh';
    if (base === 'en') return 'en';
  }
  return 'en';
}

export function formatScanTimestamp(
  timestamp: number,
  locale: Locale,
  dict: TranslationDict,
): string {
  const date = new Date(timestamp);
  const now = new Date();
  const tag = LOCALE_TAGS[locale];

  const timeFormatter = new Intl.DateTimeFormat(tag, {
    hour: '2-digit',
    minute: '2-digit',
  });
  const timeText = timeFormatter.format(date);

  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) {
    return `${dict.history.today}, ${timeText}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  if (isYesterday) {
    return `${dict.history.yesterday}, ${timeText}`;
  }

  const dateFormatter = new Intl.DateTimeFormat(tag, {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });

  return `${dateFormatter.format(date)}, ${timeText}`;
}
