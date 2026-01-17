# life-tracker

## ✨ Возможности

- 📊 **Интерактивная тепловая карта**: Визуальная сетка годового обзора для отслеживания ежедневного прогресса по нескольким параметрам
- 🎯 **Три трекера**: Отслеживайте качество дня, восстановление и уровень продуктивности с цветовыми индикаторами
- 🏆 **Система достижений**: Разблокируйте более 10 достижений с наградами XP и отслеживанием прогресса
- 📈 **Панель аналитики**: Просматривайте серии, уровни, детальную статистику и тренды производительности
- 👤 **Профили пользователей**: Безопасная аутентификация и персонализированное управление данными
- 🎨 **Нео-брутализм дизайн**: Смелый современный интерфейс с мягкими тенями и яркими цветами
- 🌓 **Темная/Светлая тема**: Автоматическое переключение тем с сохранением в localStorage
- 📱 **Полностью адаптивный**: Оптимизирован для настольных компьютеров, планшетов и мобильных устройств
- ⚡ **Обновления в реальном времени**: Автосохранение с задержкой и мгновенная обратная связь UI
- 🔔 **Уведомления о достижениях**: Анимированные всплывающие окна для разблокированных достижений
- 🗄️ **Neon PostgreSQL**: Serverless база данных с автоматическим масштабированием и поддержкой edge
- ☁️ **Cloudflare Pages**: Быстрое глобальное развертывание с edge-функциями

## 🚀 Установка

```bash
git clone https://github.com/paulvp/life-tracker
cd life-tracker

# Установка зависимостей
pnpm install

# Настройка окружения
cp .env.example .env
# Отредактируйте .env своими учетными данными
```

### Переменные окружения

| Переменная | Описание |
|----------|-------------|
| `DATABASE_URL` | Строка подключения PostgreSQL от Neon |
| `OPENROUTER_API_KEY` | API ключ OpenRouter для AI-инсайтов (опционально) |
| `AI_MODEL` | Название модели OpenRouter (по умолчанию: anthropic/claude-3-haiku) |

## 📖 Использование

### Локальная разработка

```bash
pnpm run dev
```

Откройте http://localhost:5173

### Развертывание на Cloudflare Pages

```bash
# Сборка для Cloudflare
pnpm run build

# Развертывание на Cloudflare Pages
pnpm run deploy
```

**Или разверните через панель Cloudflare:**

1. Отправьте код на GitHub
2. Перейдите в [Cloudflare Dashboard](https://dash.cloudflare.com/)
3. Перейдите в Workers & Pages → Create application → Pages
4. Подключите ваш GitHub репозиторий
5. Настройте параметры сборки:
   - Команда сборки: `pnpm run build`
   - Директория вывода: `.svelte-kit/cloudflare`
6. Добавьте переменные окружения в Settings → Environment variables
7. Разверните! 🚀

## ⚙️ Настройка

### Добавление новых достижений

Отредактируйте `src/lib/achievementChecker.js`:

```javascript
export const ACHIEVEMENTS = [
  {
    id: 'my_achievement',
    name: 'Мое достижение',
    description: 'Завершите что-то потрясающее',
    icon: '🎉',
    xpReward: 100,
    checkCondition: (stats, entries) => {
      // Ваша логика здесь
      return stats.total_entries >= 50;
    }
  }
];
```

### Настройка цветов темы

Отредактируйте CSS переменные в `src/routes/+layout.svelte`:

```css
:root {
  --bg-primary: #FFFEF9;
  --accent-yellow: #FCD34D;
  --text-primary: #1a1a1a;
  /* Добавьте свои цвета */
}
```

### Добавление новых типов трекеров

1. Обновите схему базы данных в `src/lib/db.js`
2. Добавьте UI компоненты в `src/lib/components/`
3. Обновите API endpoints в `src/routes/api/entries/+server.js`

## 🗄️ Схема базы данных

### Таблицы (создаются автоматически)

**users**: Учетные записи и профили пользователей
- `id`, `username`, `email`, `created_at`

**tracker_entries**: Данные ежедневного отслеживания
- `id`, `user_id`, `date`, `day_level`, `recovery_level`, `productivity_level`, `notes`

**user_achievements**: Разблокированные достижения
- `id`, `user_id`, `achievement_id`, `unlocked_at`

**user_stats**: Статистика и прогресс пользователя
- `id`, `user_id`, `total_points`, `current_streak`, `longest_streak`, `level`, `total_entries`

**character_stats**: Прогресс персонажа (будущая функция)
- `id`, `user_id`, `display_name`, `health`, `mood`, `energy`

## 🏆 Система достижений

### Доступные достижения (10+)

- 🔥 **Первый шаг** - Сделайте первую запись (+50 XP)
- ⚡ **Воин недели** - Серия 7 дней (+150 XP)
- 💪 **Мастер месяца** - Серия 30 дней (+500 XP)
- 🎯 **Столетие** - 100 записей всего (+300 XP)
- 🌟 **Легенда года** - Серия 365 дней (+2000 XP)
- 🚀 **Уровень 5** - Достигните 5 уровня (+250 XP)
- 👑 **Уровень 10** - Достигните 10 уровня (+1000 XP)
- 💎 **Превосходство** - 90% среднемесячный показатель (+400 XP)
- 🏅 **Перфекционист** - 7 идеальных дней подряд (+800 XP)
- ⭐ **Клуб 5K** - Заработайте 5000 XP (разблокировка темы)

## 🤝 Вклад в проект

1. Сделайте форк репозитория
2. Создайте ветку функции (`git checkout -b feature/CoolFeature`)
3. Зафиксируйте изменения (`git commit -m 'Add CoolFeature'`)
4. Отправьте в ветку (`git push origin feature/CoolFeature`)
5. Откройте Pull Request

## 🔗 Ссылки

- [Документация SvelteKit](https://kit.svelte.dev/docs)
- [Cloudflare Pages](https://pages.cloudflare.com/)
- [Neon PostgreSQL](https://neon.tech/)
- [OpenRouter AI](https://openrouter.ai/)

## 💬 Поддержка

- Создайте [Issue](https://github.com/paulvp/life-tracker/issues)
- Проверьте существующие issues для решений

## ⚠️ Уведомление о безопасности

**НИКОГДА не коммитьте файл `.env` с реальными учетными данными!**

Всегда используйте `.env.example` как шаблон и добавьте `.env` в `.gitignore`.

## 📝 Лицензия

MIT License

---

<p align="center">Сделано с ☕️ и 🌃</p>
<p align="center"><sub>добавьте ⭐</sub></p>
