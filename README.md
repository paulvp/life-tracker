## Setup

```bash
git clone https://github.com/paulvp/life-tracker
cd life-tracker

# Install dependencies
pnpm install

# Setup environment
cp .env.example .env
# Edit .env with your credentials
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string from Neon |
| `OPENROUTER_API_KEY` | OpenRouter API key for AI insights (optional) |
| `AI_MODEL` | OpenRouter model name (default: anthropic/claude-3-haiku) |

## Usage

### Local Development

```bash
pnpm run dev
```

Open http://localhost:5173

### Cloudflare Pages Deployment

```bash
# Build for Cloudflare
pnpm run build

# Deploy to Cloudflare Pages
pnpm run deploy
```

**Or deploy via Cloudflare Dashboard:**

1. Push your code to GitHub
2. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
3. Navigate to Workers & Pages → Create application → Pages
4. Connect your GitHub repository
5. Configure build settings:
   - Build command: `pnpm run build`
   - Build output directory: `.svelte-kit/cloudflare`
6. Add environment variables in Settings → Environment variables
7. Deploy


## ustomization

### Adding New Achievements

Edit `src/lib/achievementChecker.js`:

```javascript
export const ACHIEVEMENTS = [
  {
    id: 'my_achievement',
    name: 'My Achievement',
    description: 'Complete something awesome',
    icon: '🎉',
    xpReward: 100,
    checkCondition: (stats, entries) => {
      // Your logic here
      return stats.total_entries >= 50;
    }
  }
];
```

### Customizing Theme Colors

Edit `src/routes/+layout.svelte` CSS variables:

```css
:root {
  --bg-primary: #FFFEF9;
  --accent-yellow: #FCD34D;
  --text-primary: #1a1a1a;
  /* Add your colors */
}
```

### Adding New Tracker Types

1. Update database schema in `src/lib/db.js`
2. Add UI components in `src/lib/components/`
3. Update API endpoints in `src/routes/api/entries/+server.js`


## atabase Schema

### Tables

**users**: User accounts and profiles
- `id`, `username`, `email`, `created_at`

**tracker_entries**: Daily tracking data
- `id`, `user_id`, `date`, `day_level`, `recovery_level`, `productivity_level`, `notes`

**user_achievements**: Unlocked achievements
- `id`, `user_id`, `achievement_id`, `unlocked_at`

**user_stats**: User statistics and progress
- `id`, `user_id`, `total_points`, `current_streak`, `longest_streak`, `level`, `total_entries`

**character_stats**: Character progression (future feature)
- `id`, `user_id`, `display_name`, `health`, `mood`, `energy`

## Achievement System

### Available Achievements (10+)

- 🔥 **First Step** - Make your first entry (+50 XP)
- ⚡ **Week Warrior** - 7 days streak (+150 XP)
- 💪 **Month Master** - 30 days streak (+500 XP)
- 🎯 **Century** - 100 total entries (+300 XP)
- 🌟 **Year Legend** - 365 days streak (+2000 XP)
- 🚀 **Level 5** - Reach level 5 (+250 XP)
- 👑 **Level 10** - Reach level 10 (+1000 XP)
- 💎 **Excellence** - 90% monthly average (+400 XP)
- 🏅 **Perfectionist** - 7 consecutive perfect days (+800 XP)
- ⭐ **5K Club** - Earn 5000 XP (theme unlock)

## Links

- [SvelteKit Documentation](https://kit.svelte.dev/docs)
- [Cloudflare Pages](https://pages.cloudflare.com/)
- [Neon PostgreSQL](https://neon.tech/)
- [OpenRouter AI](https://openrouter.ai/)

MIT License

---

<p align="center">Made with ☕️</p>
