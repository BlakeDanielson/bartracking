# 🔑 Environment Setup

Simple setup using a `.env` file for API keys.

## Quick Setup

1. **Copy the template:**
   ```bash
   cp env.txt .env
   ```

2. **Edit `.env` with your keys:**
   ```bash
   nano .env
   ```

3. **Add your API keys:**
   ```
   OPENAI_API_KEY="sk-proj-your-actual-key-here"
   GOOGLE_API_KEY="AIzaSy-your-actual-key-here"
   ```

## Usage

```bash
# Discover bars with Google Places API
pnpm discover-bars

# Discover bars with AI
pnpm ai-discover

# Scrape Yelp (no API key needed)
pnpm scrape-yelp
```

## Get API Keys

**Google Places API:**
- Go to: https://console.cloud.google.com/
- Enable "Places API (New)" (not the legacy one)
- Create API key

**OpenAI API:**
- Go to: https://platform.openai.com/
- Get API key

That's it! 🍺
