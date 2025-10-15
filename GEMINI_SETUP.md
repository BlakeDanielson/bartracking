# Gemini AI Integration Setup Guide

This guide will help you set up Gemini AI integration for intelligent bar priority analysis.

## 🚀 Quick Setup

### 1. Get Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key

### 2. Configure Environment
1. Copy `env.txt` to `.env`:
   ```bash
   cp env.txt .env
   ```

2. Add your Gemini API key to `.env`:
   ```
   GEMINI_API_KEY="your_actual_api_key_here"
   ```

### 3. Test the Integration
```bash
# Test with sample bars
pnpm test-gemini

# Analyze all bars in your database
pnpm analyze-gemini
```

## 🤖 How It Works

### AI Analysis Features
- **Smart Priority Recommendations**: Gemini analyzes each bar based on multiple business factors
- **Detailed Reasoning**: Get explanations for why each priority was chosen
- **Confidence Scores**: See how confident the AI is in its recommendations
- **Key Factors**: Understand what drove the decision
- **Sales Notes**: Get specific sales approach recommendations

### Analysis Criteria
The AI considers these factors:
1. **Business Viability**: Size, capacity, revenue potential
2. **Location Quality**: Downtown vs suburbs, foot traffic, accessibility
3. **Customer Base**: Rating, review count, popularity
4. **Market Segment**: Upscale vs casual, target demographics
5. **Competition**: How many similar bars in the area
6. **Growth Potential**: New vs established, expansion opportunities

## 🎯 Using the Web App

### Toggle AI Analysis
- Check the "Show AI Analysis" checkbox in the controls
- This will display AI priority badges and detailed analysis in the sidebar

### Understanding the Display
- **Original Priority**: Your current priority (red/yellow/green badges)
- **AI Priority**: Gemini's recommendation (darker red/yellow/green badges)
- **AI Analysis Panel**: Detailed reasoning, confidence, key factors, and sales notes

## 📊 Expected Results

After running the analysis, you'll see:
- AI priority recommendations for each bar
- Detailed reasoning explaining the decision
- Confidence scores (0-100%)
- Key factors that influenced the decision
- Specific sales approach recommendations

## 🔧 Troubleshooting

### Common Issues
1. **API Key Error**: Make sure your `.env` file has the correct `GEMINI_API_KEY`
2. **Rate Limiting**: The script includes delays to respect API limits
3. **JSON Parsing**: If you see parsing errors, the AI response might be malformed

### Getting Help
- Check the console output for detailed error messages
- Ensure your API key has proper permissions
- Verify your internet connection

## 💡 Tips for Best Results

1. **Run Analysis Regularly**: Update your analysis as new bars are added
2. **Review AI Recommendations**: Use AI insights to refine your manual priorities
3. **Combine Approaches**: Use both manual and AI priorities for comprehensive targeting
4. **Monitor Confidence**: Focus on high-confidence AI recommendations

## 🚀 Next Steps

1. Set up your API key
2. Run `pnpm test-gemini` to verify everything works
3. Run `pnpm analyze-gemini` to analyze all your bars
4. Open the web app and toggle "Show AI Analysis"
5. Review the AI recommendations and reasoning

The AI analysis will help you make more informed decisions about which bars to target for your service!
