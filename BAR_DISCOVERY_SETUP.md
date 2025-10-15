# 🍺 Automated Bar Discovery Setup

This guide shows you how to automatically discover and populate Denver sports bars using Google Places API.

## 🚀 Quick Start (Recommended)

### 1. Get Google Places API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the **Places API** and **Places API (New)**
4. Create credentials (API Key)
5. Restrict the API key to Places API only (for security)

### 2. Set Up Environment
```bash
# Set your API key (replace with your actual key)
export GOOGLE_PLACES_API_KEY="your-api-key-here"

# Or create a .env file
echo "GOOGLE_PLACES_API_KEY=your-api-key-here" > .env
```

### 3. Run Discovery Script
```bash
# Discover bars and add to your app
pnpm discover-bars

# Or test without API key (dry run)
pnpm discover-bars:dry-run
```

## 📊 What You'll Get

The script will automatically find and add:
- ✅ **Bar names and addresses**
- ✅ **Phone numbers and websites**
- ✅ **Ratings and review counts**
- ✅ **GPS coordinates for mapping**
- ✅ **Smart priority assignment** (High/Medium/Low based on ratings)
- ✅ **Operating hours status**

## 💰 Cost Estimate

- **Google Places API**: ~$0.017 per request
- **Typical discovery run**: ~50-100 requests = **$1-2 total**
- **One-time cost** to populate your entire database

## 🔧 Advanced Configuration

### Customize Search Areas
Edit `scripts/discover-bars.js` to search specific neighborhoods:

```javascript
const SPORTS_BAR_KEYWORDS = [
  'sports bar downtown denver',
  'sports bar lodo denver',
  'sports bar ballpark denver',
  'sports bar rino denver',
  'sports bar capitol hill denver',
  'sports bar highlands denver',
  'sports bar cherry creek denver'
];
```

### Adjust Priority Logic
Modify the `determinePriority()` function to match your criteria:

```javascript
determinePriority(bar) {
  const rating = bar.rating || 0;
  const reviewCount = bar.user_ratings_total || 0;
  
  // Your custom logic here
  if (rating >= 4.5 && reviewCount >= 100) return 'high';
  if (rating >= 4.0 && reviewCount >= 50) return 'medium';
  return 'low';
}
```

## 🛠️ Alternative Methods

### Option 2: Playwright Web Scraping (Free)
```bash
# Install Playwright
pnpm add -D playwright

# Run scraping script
node scripts/scrape-yelp.js
```

### Option 3: AI-Powered Search
```bash
# Install OpenAI
pnpm add openai

# Run AI discovery
node scripts/ai-discover-bars.js
```

## 📈 Expected Results

After running the discovery script, you should see:
- **50-100+ Denver sports bars** automatically added
- **Accurate GPS coordinates** for mapping
- **Contact information** for sales outreach
- **Priority rankings** based on popularity
- **Updated app** with all new bars visible

## 🔄 Keeping Data Fresh

Run the discovery script periodically to:
- Find new bars that opened
- Update contact information
- Refresh ratings and reviews
- Maintain accurate data

```bash
# Run monthly to keep data fresh
pnpm discover-bars
```

## 🚨 Troubleshooting

### API Key Issues
```bash
# Test your API key
curl "https://maps.googleapis.com/maps/api/place/textsearch/json?query=sports+bar+denver&key=YOUR_API_KEY"
```

### Rate Limiting
The script includes built-in delays to respect Google's rate limits. If you hit limits:
- Wait a few minutes and try again
- Reduce the number of search keywords
- Check your API quota in Google Cloud Console

### No Results Found
- Verify your API key is correct
- Check that Places API is enabled
- Ensure you're searching within Denver bounds
- Try different search keywords

## 🎯 Next Steps

1. **Run discovery script** to populate your database
2. **Review and adjust priorities** based on your sales strategy
3. **Add custom notes** for bars you've visited
4. **Set up regular updates** to keep data fresh
5. **Export data** for your CRM system

Your sports bar tracker will be fully populated and ready for sales targeting! 🍺
