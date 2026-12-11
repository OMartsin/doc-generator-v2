# doc-generator-v2

Генерує Рахунок, Акт та Інвойс (.docx) за рейсами перевізника. Поля можна заповнити розпізнаванням Договору, Заявки або CMR через Gemini. Терміни описано в [GLOSSARY.md](GLOSSARY.md), рішення в [docs/adr](docs/adr).

## Як це працює

1. «Розпізнати документи»: браузер стискає файли (PDF у JPEG-сторінки, фото зменшує, DOCX перетворює на HTML), `/api/recognize` передає їх у Gemini і повертає витягнуті поля. Модель нічого не рахує.
2. Форма: курс НБУ (`/api/rates`), конвертацію, ПДВ і поділ на Ділянки рахує `app/domain/money`.
3. «Згенерувати»: документ записується в Журнал (`/api/journal`, Neon Postgres), а .docx збираються в браузері з шаблонів `public/templates` (docxtemplater).

## Структура

| Шлях | Що там |
|---|---|
| `shared/types` | Типи домену, спільні для клієнта і сервера (`Draft`, Журнал, розпізнавання) |
| `app/domain` | Бізнес-логіка без Vue: гроші, суми прописом, дати, маршрут, реквізити, документи, підготовка файлів |
| `app/composables` | Стан форми і зв'язок з API |
| `app/components` | Розділи форми, діалоги |
| `server/api` | Вхід, курс НБУ, розпізнавання, Журнал |
| `server/utils` | Сесія, Gemini (промпт і схема відповіді), репозиторій Журналу |
| `public/templates` | Шаблони .docx: `rakhunok` (Рахунок), `akt` (Акт), `invoice` (Інвойс) |

Шаблони можна правити у Word. Теги `{name}` мають залишатися одним шматком тексту, не розбитим форматуванням. Список тегів дивіться в `app/domain/documents/context.ts`.

## Запуск

```sh
npm install
cp .env.example .env
npm run hash-password -- "пароль"   # вставити результат у .env
npm run db:init                     # створює таблицю journal (потрібен DATABASE_URL)
npm run dev
```

Змінні середовища:
- `NUXT_AUTH_PASSWORD_HASH`, `NUXT_AUTH_SESSION_SECRET`: вхід за спільним паролем;
- `NUXT_GEMINI_API_KEY`: ключ з Google AI Studio;
- `NUXT_GEMINI_MODEL`: модель, за замовчуванням `gemini-3.5-flash-lite`;
- `NUXT_GEMINI_FALLBACK_MODELS`: запасні моделі Gemini через кому, за замовчуванням `gemini-3.6-flash,gemini-3.1-flash-lite`;
- `NUXT_OPENROUTER_API_KEY`: необов’язковий платний запасний канал, коли всі моделі Gemini недоступні;
- `NUXT_OPENROUTER_MODEL`: модель OpenRouter, за замовчуванням `google/gemini-3.5-flash-lite`;
- `DATABASE_URL`: Neon Postgres.

## Деплой

Vercel: імпортувати репозиторій і додати змінні середовища. Базу створити на neon.tech (регіон Frankfurt), connection string записати в `DATABASE_URL` у Vercel і локальний `.env`, а таблицю створити один раз через `npm run db:init` або вставивши `db/schema.sql` у SQL Editor Neon. У Vercel регіон функцій варто поставити `fra1` (Settings → Functions).

Автотестів немає, і це свідоме рішення.
