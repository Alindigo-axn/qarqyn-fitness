# Лендинг фитнес-клуба

React и TypeScript, сборка на Vite.

    npm install
    npm run dev      # разработка
    npm run build    # готовый сайт в папке dist

## Где что лежит

- `src/content.ts`: название, контакты, филиалы, цены, квиз, вопросы, диски штанги, данные отчёта.
- `src/landing.tsx`: разметка и заголовки секций.
- `src/landing.css`: цвета в первой строке, акцент `--acc`.
- `src/finance-bento.tsx`: отчёт о прогрессе. `src/blocks.tsx`: штанга, календарь посещений.
- Номер WhatsApp: `CONTACT.whatsapp`, только цифры. 
- Google Карта: впишите точный адрес филиала в поле `place` в `BRANCHES`, и на карте появится метка. Ключ API не нужен.
- Фото: `public/images`. `boxing.jpg` и `strength.jpg` похожи на кадры из фильма, перед запуском замените их на свои или лицензионные.

## Заявки

Без обработчика форма ничего не отправляет и пишет об этом. Подключите CRM или бота в `src/main.tsx` через `onLead`. В заявке приходят `name`, `phone`, `interest`. Токен бота держите на сервере, не в коде страницы.

## Источники

- Finance Bento, Roman Vasnev: https://21st.dev/@romanvasnev/components/finance-bento
- Barbell Loader, @emiralbayrak038: https://21st.dev/@emiralbayrak038/components/barbell-loader
- Календарь посещений по мотивам Returns Calendar.
- Лицензии этих компонентов проверьте перед коммерческим запуском.
- Стиль вдохновлён сайтом plane.so. Шрифт Onest: лицензия OFL.
