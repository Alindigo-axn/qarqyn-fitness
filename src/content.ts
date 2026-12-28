// Всё, что меняется под конкретный клуб: тексты, цены, филиалы, контакты, картинки.

export const BRAND = "Qarqyn"
export const CONTACT = { city: "Астана", phone: "+7 700 000 00 00", whatsapp: "77000000000" }
export const DEMO_NOTE = "Демо-сайт. Название, адреса и цены приведены для примера."
export const AUTHOR = { text: "Дизайн: Telegram @aimaxn", href: "https://t.me/aimaxn" }

export const NAV = [
  { label: "Филиалы", href: "#branches" },
  { label: "Тренировки", href: "#classes" },
  { label: "Клубные карты", href: "#cards" },
  { label: "Прогресс", href: "#progress" },
  { label: "Вопросы", href: "#faq" },
]

export const HERO = {
  eyebrow: "Пять филиалов в Астане",
  title: "Тренажёрный зал, группы и сауна рядом с домом",
  text: "Одна карта на все залы сети. Тренер встретит вас на первой тренировке, и она бесплатная.",
}

export const FORMATS = [
  { tab: "Зал", text: "Силовая зона, кардио и функциональный тренинг", image: "dumbbells.jpg", alt: "Ряды гантелей в тренажёрном зале" },
  { tab: "Группы", text: "Восемь направлений, от бокса до пилатеса", image: "boxing.jpg", alt: "Боксёр у мешка в зале" },
  { tab: "Сауна", text: "Финская сауна в трёх филиалах", image: "sauna.jpg", alt: "Финская сауна с деревянными полками" },
]

/** 3D-штанга на первом экране. */
export const BAR = { lines: ["Добавь", "веса"] }
export const DISCS = [
  { kg: 25, color: "#d3202e", ink: "#ffffff", radius: 0.225, thickness: 0.062 },
  { kg: 20, color: "#1c4fd6", ink: "#ffffff", radius: 0.225, thickness: 0.053 },
  { kg: 15, color: "#f7bd00", ink: "#17191d", radius: 0.225, thickness: 0.044 },
  { kg: 10, color: "#0c8a4a", ink: "#ffffff", radius: 0.225, thickness: 0.036 },
  { kg: 5, color: "#f1f3f4", ink: "#17191d", radius: 0.135, thickness: 0.028 },
]

const LIFTS = [
  { name: "Становая", kg: [70, 80, 85, 95, 100, 107.5, 115, 120] },
  { name: "Присед", kg: [60, 65, 72.5, 77.5, 82.5, 90, 95, 100] },
  { name: "Жим лёжа", kg: [45, 47.5, 52.5, 55, 57.5, 62.5, 65, 70] },
]
/** Пример отчёта о прогрессе. В history минуты за месяц: stocks сила, crypto кардио, fiat гибкость. */
export const PROGRESS = {
  history: Array.from({ length: 36 }, (_, i) => {
    const t = i / 35, now = new Date()
    return {
      date: new Date(now.getFullYear(), now.getMonth() - 35 + i, 1).toISOString(),
      fiat: 60 + t * 80 + Math.sin(i * 0.9) * 14,
      stocks: 150 + t * 290 + Math.sin(i * 0.55) * 34,
      crypto: 70 + t * 190 + Math.sin(i * 0.8 + 1) * 40,
    }
  }),
  daysLeft: 118,
  payments: [{ name: "Бокс", date: "Вт", amount: "18:30" }, { name: "Силовая", date: "Чт", amount: "19:00" }, { name: "Йога", date: "Вс", amount: "10:00" }],
  goals: [{ name: "Присед", progress: 0.83, target: "120 кг" }, { name: "Посещения", progress: 0.75, target: "12" }],
  cashflow: {
    months: Array.from({ length: 6 }, (_, i) => new Date(new Date().getFullYear(), new Date().getMonth() - 5 + i, 1).toLocaleDateString("ru-RU", { month: "short" }).replace(".", "")),
    income: [[2.4, 3.6, 5.4, 6.4, 5.0, 3.4], [2.0, 3.0, 4.4, 5.2, 4.2, 2.8], [1.6, 2.4, 3.4, 4.0, 3.3, 2.2]],
    spending: [[1.2, 2.2, 3.8, 4.6, 3.4, 1.8], [1.0, 1.8, 3.0, 3.8, 2.8, 1.5], [0.8, 1.4, 2.4, 3.0, 2.2, 1.2]],
  },
  liftTotal: 290,
  crypto: LIFTS.map((l) => ({ name: l.name, symbol: "было " + l.kg[0] + " кг", share: l.kg[7] / 290, change: "+" + (l.kg[7] - l.kg[0]) + " кг", ohlc: l.kg.map((v) => [v, v, v, v]) })),
  stocks: { days: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"], values: [50, 0, 60, 45, 0, 75, 30] },
}

export const FACTS = [["5", "филиалов на двух берегах"], ["06:00–00:00", "каждый день"], ["8", "групповых направлений"], ["0 ₸", "первая тренировка"]]

export const QUIZ = [
  { q: "Какая у вас цель?", a: ["Похудеть", "Набрать мышцы", "Держать себя в форме"] },
  { q: "Занимались раньше?", a: ["Занимаюсь сейчас", "Был перерыв", "Начну с нуля"] },
  { q: "Есть травмы или ограничения?", a: ["Нет", "Да, нужно учесть"] },
]
export const GOAL_IDS = ["weight", "mass", "fit"]

export const STEPS = [
  { when: "Сегодня", title: "Оставьте заявку", points: ["Нужны только имя и телефон", "Можно написать в WhatsApp", "Администратор подберёт время"] },
  { when: "В удобный день", title: "Приходите на пробную", points: ["Тренер проведёт по залу", "Спросит о цели и здоровье", "Даст первую тренировку"] },
  { when: "Сразу после", title: "Выберите карту", points: ["Срок от трёх месяцев", "Можно платить частями", "Заниматься можно в тот же день"] },
]

/** Загрузка зала по часам, 0..100. */
export const LOAD: [number, number][] = [[6, 35], [7, 58], [8, 52], [9, 38], [10, 30], [11, 26], [12, 40], [13, 44], [14, 28], [15, 24], [16, 36], [17, 62], [18, 88], [19, 100], [20, 92], [21, 66], [22, 40], [23, 20]]

export const PERKS = [
  { icon: "pin", title: "Все залы сети", text: "С «Безлимитом» тренируйтесь в любом филиале" },
  { icon: "pause", title: "Заморозка", text: "Уехали или заболели? Поставьте карту на паузу" },
  { icon: "user", title: "Гостевые визиты", text: "Приводите друга, до пяти раз по карте" },
  { icon: "check", title: "План от тренера", text: "Составим программу на первой неделе" },
]

export const CLASSES = [
  { id: "functional", name: "Функциональный тренинг", time: 50, beginner: true, goals: ["weight", "mass", "fit"] },
  { id: "boxing", name: "Бокс", time: 60, beginner: true, goals: ["weight"] },
  { id: "yoga", name: "Йога", time: 75, beginner: true, goals: ["fit"] },
  { id: "hiit", name: "Интервалы с канатами", time: 30, beginner: false, goals: ["weight"] },
  { id: "pilates", name: "Пилатес", time: 55, beginner: true, goals: ["fit"] },
  { id: "gymnastics", name: "Гимнастика на кольцах", time: 60, beginner: false, goals: ["mass", "fit"] },
  { id: "body", name: "Класс с гантелями", time: 45, beginner: true, goals: ["mass", "weight"] },
  { id: "strength", name: "Силовая со штангой", time: 60, beginner: false, goals: ["mass"] },
]

export type Branch = { id: string; name: string; address: string; bank: string; hours: string; area: number; price: number; zones: string[]; sauna: boolean; /** Центр карты: широта, долгота. */ at: [number, number]; /** Точный адрес для Google Карт, например "Астана, Кабанбай батыра 10". С ним на карте появится метка. */ place?: string }
export const BRANCHES: Branch[] = [
  { id: "center", name: "Центр", address: "ул. Примерная, 1", bank: "Правый берег", hours: "06:00–00:00", area: 1400, price: 20000, zones: ["Силовая зона", "Кардио", "Свободные веса", "Функциональный тренинг", "Йога и стретчинг"], sauna: true, at: [51.1655, 71.4270] },
  { id: "north", name: "Северный", address: "пр. Примерный, 24", bank: "Правый берег", hours: "06:00–00:00", area: 850, price: 15000, zones: ["Силовая зона", "Кардио", "Свободные веса", "Функциональный тренинг"], sauna: false, at: [51.1880, 71.4080] },
  { id: "park", name: "У парка", address: "ул. Образцовая, 8", bank: "Правый берег", hours: "06:00–00:00", area: 720, price: 15000, zones: ["Силовая зона", "Кардио", "Бокс"], sauna: false, at: [51.1560, 71.4680] },
  { id: "left", name: "Левый берег", address: "пр. Образцовый, 60", bank: "Левый берег", hours: "06:00–00:00", area: 1600, price: 20000, zones: ["Силовая зона", "Кардио", "Свободные веса", "Бокс", "Йога и стретчинг"], sauna: true, at: [51.1283, 71.4305] },
  { id: "south", name: "Южный", address: "ул. Типовая, 16", bank: "Левый берег", hours: "06:00–00:00", area: 1100, price: 20000, zones: ["Силовая зона", "Кардио", "Функциональный тренинг"], sauna: true, at: [51.0930, 71.4180] },
]

/** Цена за месяц в тенге до скидки за срок. */
export const PERIODS = [{ months: 3, label: "3 месяца", off: 0 }, { months: 6, label: "6 месяцев", off: 0.1 }, { months: 12, label: "Год", off: 0.2 }]
export const PLANS = [
  { name: "Один зал", price: 18750, text: "Когда удобен конкретный филиал", points: ["Один филиал на выбор", "Вход в любое время", "Вводная тренировка", "Заморозка 14 дней", "Один гостевой визит"] },
  { name: "Безлимит", price: 25000, main: true, text: "Все залы сети по одной карте", points: ["Все филиалы", "Все групповые тренировки", "Финская сауна", "Заморозка 30 дней", "Пять гостевых визитов"] },
  { name: "С тренером", price: 40000, text: "Когда нужен результат к сроку", points: ["Всё из «Безлимита»", "Тренер в мини-группе", "Личная программа", "Замеры каждые две недели"] },
]

export const FAQ = [
  ["Я никогда не был в зале. С чего начать?", "С пробной тренировки. Тренер спросит про здоровье и цель, покажет зал и подберёт спокойную нагрузку на первые недели."],
  ["Что взять с собой?", "Сменную обувь, удобную одежду и воду. Полотенца и замки для шкафчиков есть на стойке."],
  ["Действует ли карта во всех филиалах?", "«Безлимит» и «С тренером» работают во всех залах. «Один зал» действует в филиале, который вы выбрали."],
  ["Можно ли заморозить карту?", "Да, на две недели или на месяц, в зависимости от карты. Предупредите администратора заранее."],
  ["Можно платить частями?", "Да, карту на полгода или год можно разбить на равные платежи. Подробности подскажет администратор."],
]
