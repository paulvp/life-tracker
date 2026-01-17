# life-tracker

## ✨ विशेषताएं

- 📊 **इंटरैक्टिव हीटमैप**: कई आयामों में दैनिक प्रगति को ट्रैक करने के लिए विज़ुअल वर्ष-व्यू ग्रिड
- 🎯 **तीन ट्रैकर्स**: रंग-कोडित संकेतकों के साथ दिन की गुणवत्ता, रिकवरी और उत्पादकता स्तर की निगरानी करें
- 🏆 **उपलब्धि प्रणाली**: XP पुरस्कार और प्रगति ट्रैकिंग के साथ 10+ उपलब्धियां अनलॉक करें
- 📈 **एनालिटिक्स डैशबोर्ड**: स्ट्रीक्स, लेवल, विस्तृत आंकड़े और प्रदर्शन रुझान देखें
- 👤 **यूज़र प्रोफाइल**: सुरक्षित यूज़र प्रमाणीकरण और व्यक्तिगत डेटा प्रबंधन
- 🎨 **नियो-ब्रूटलिज़्म डिज़ाइन**: नरम छाया और जीवंत रंगों के साथ बोल्ड, आधुनिक इंटरफ़ेस
- 🌓 **डार्क/लाइट थीम**: localStorage दृढ़ता के साथ स्वचालित थीम स्विचिंग
- 📱 **पूरी तरह से रिस्पॉन्सिव**: डेस्कटॉप, टैबलेट और मोबाइल डिवाइस के लिए अनुकूलित
- ⚡ **रियल-टाइम अपडेट**: तत्काल UI फीडबैक के साथ डिबाउंस्ड ऑटो-सेव
- 🔔 **उपलब्धि सूचनाएं**: अनलॉक की गई उपलब्धियों के लिए एनिमेटेड पॉपअप
- 🗄️ **Neon PostgreSQL**: स्वचालित स्केलिंग और एज सपोर्ट के साथ सर्वरलेस डेटाबेस
- ☁️ **Cloudflare Pages**: एज फ़ंक्शन के साथ तेज़ वैश्विक परिनियोजन

## 🚀 सेटअप

```bash
git clone https://github.com/paulvp/life-tracker
cd life-tracker

# डिपेंडेंसी इंस्टॉल करें
pnpm install

# एनवायरनमेंट सेटअप करें
cp .env.example .env
# अपने क्रेडेंशियल्स के साथ .env को एडिट करें
```

### एनवायरनमेंट वेरिएबल्स

| वेरिएबल | विवरण |
|----------|-------------|
| `DATABASE_URL` | Neon से PostgreSQL कनेक्शन स्ट्रिंग |
| `OPENROUTER_API_KEY` | AI इनसाइट्स के लिए OpenRouter API की (वैकल्पिक) |
| `AI_MODEL` | OpenRouter मॉडल नाम (डिफ़ॉल्ट: anthropic/claude-3-haiku) |

## 📖 उपयोग

### लोकल डेवलपमेंट

```bash
pnpm run dev
```

http://localhost:5173 खोलें

### Cloudflare Pages परिनियोजन

```bash
# Cloudflare के लिए बिल्ड करें
pnpm run build

# Cloudflare Pages पर डिप्लॉय करें
pnpm run deploy
```

**या Cloudflare डैशबोर्ड के माध्यम से डिप्लॉय करें:**

1. अपना कोड GitHub पर पुश करें
2. [Cloudflare Dashboard](https://dash.cloudflare.com/) पर जाएं
3. Workers & Pages → Create application → Pages पर नेविगेट करें
4. अपनी GitHub रिपॉजिटरी कनेक्ट करें
5. बिल्ड सेटिंग्स कॉन्फ़िगर करें:
   - बिल्ड कमांड: `pnpm run build`
   - बिल्ड आउटपुट डायरेक्टरी: `.svelte-kit/cloudflare`
6. Settings → Environment variables में एनवायरनमेंट वेरिएबल्स जोड़ें
7. डिप्लॉय करें! 🚀

## ⚙️ कस्टमाइज़ेशन

### नई उपलब्धियां जोड़ना

`src/lib/achievementChecker.js` को एडिट करें:

```javascript
export const ACHIEVEMENTS = [
  {
    id: 'my_achievement',
    name: 'मेरी उपलब्धि',
    description: 'कुछ शानदार पूरा करें',
    icon: '🎉',
    xpReward: 100,
    checkCondition: (stats, entries) => {
      // यहां आपका लॉजिक
      return stats.total_entries >= 50;
    }
  }
];
```

### थीम रंग कस्टमाइज़ करना

`src/routes/+layout.svelte` में CSS वेरिएबल्स एडिट करें:

```css
:root {
  --bg-primary: #FFFEF9;
  --accent-yellow: #FCD34D;
  --text-primary: #1a1a1a;
  /* अपने रंग जोड़ें */
}
```

### नए ट्रैकर प्रकार जोड़ना

1. `src/lib/db.js` में डेटाबेस स्कीमा अपडेट करें
2. `src/lib/components/` में UI कंपोनेंट्स जोड़ें
3. `src/routes/api/entries/+server.js` में API एंडपॉइंट्स अपडेट करें

## 🗄️ डेटाबेस स्कीमा

### टेबल्स (स्वचालित रूप से बनाई गई)

**users**: यूज़र अकाउंट्स और प्रोफाइल्स
- `id`, `username`, `email`, `created_at`

**tracker_entries**: दैनिक ट्रैकिंग डेटा
- `id`, `user_id`, `date`, `day_level`, `recovery_level`, `productivity_level`, `notes`

**user_achievements**: अनलॉक की गई उपलब्धियां
- `id`, `user_id`, `achievement_id`, `unlocked_at`

**user_stats**: यूज़र आंकड़े और प्रगति
- `id`, `user_id`, `total_points`, `current_streak`, `longest_streak`, `level`, `total_entries`

**character_stats**: कैरेक्टर प्रगति (भविष्य की सुविधा)
- `id`, `user_id`, `display_name`, `health`, `mood`, `energy`

## 🏆 उपलब्धि प्रणाली

### उपलब्ध उपलब्धियां (10+)

- 🔥 **पहला कदम** - अपनी पहली एंट्री बनाएं (+50 XP)
- ⚡ **सप्ताह योद्धा** - 7 दिन की स्ट्रीक (+150 XP)
- 💪 **महीने का मास्टर** - 30 दिन की स्ट्रीक (+500 XP)
- 🎯 **शताब्दी** - कुल 100 एंट्रीज़ (+300 XP)
- 🌟 **वर्ष की किंवदंती** - 365 दिन की स्ट्रीक (+2000 XP)
- 🚀 **लेवल 5** - लेवल 5 तक पहुंचें (+250 XP)
- 👑 **लेवल 10** - लेवल 10 तक पहुंचें (+1000 XP)
- 💎 **उत्कृष्टता** - 90% मासिक औसत (+400 XP)
- 🏅 **परफेक्शनिस्ट** - लगातार 7 परफेक्ट दिन (+800 XP)
- ⭐ **5K क्लब** - 5000 XP कमाएं (थीम अनलॉक)

## 🤝 योगदान

1. रिपॉजिटरी को फोर्क करें
2. एक फीचर ब्रांच बनाएं (`git checkout -b feature/CoolFeature`)
3. अपने परिवर्तन कमिट करें (`git commit -m 'Add CoolFeature'`)
4. ब्रांच में पुश करें (`git push origin feature/CoolFeature`)
5. एक Pull Request खोलें

## 🔗 लिंक्स

- [SvelteKit डॉक्यूमेंटेशन](https://kit.svelte.dev/docs)
- [Cloudflare Pages](https://pages.cloudflare.com/)
- [Neon PostgreSQL](https://neon.tech/)
- [OpenRouter AI](https://openrouter.ai/)

## 💬 सपोर्ट

- एक [Issue](https://github.com/paulvp/life-tracker/issues) बनाएं
- समाधान के लिए मौजूदा issues चेक करें

## ⚠️ सुरक्षा सूचना

**कभी भी अपनी `.env` फ़ाइल को वास्तविक क्रेडेंशियल्स के साथ कमिट न करें!**

हमेशा `.env.example` को टेम्पलेट के रूप में उपयोग करें और `.env` को `.gitignore` में जोड़ें।

## 📝 लाइसेंस

MIT License

---

<p align="center">☕️ और 🌃 के साथ बनाया गया</p>
<p align="center"><sub>⭐ जोड़ें</sub></p>
