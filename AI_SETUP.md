# AI Analysis Setup Guide

This guide will help you set up both Gemini and OpenAI AI integrations for intelligent bar priority analysis and comparison.

## 🚀 Quick Setup

### 1. Get API Keys

#### Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key

#### OpenAI API Key
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign in and go to API Keys
3. Click "Create new secret key"
4. Copy the generated API key

### 2. Configure Environment
1. Copy `env.txt` to `.env`:
   ```bash
   cp env.txt .env
   ```

2. Add your API keys to `.env`:
   ```
   GEMINI_API_KEY="your_gemini_api_key_here"
   OPENAI_API_KEY="your_openai_api_key_here"
   ```

### 3. Test the Integrations
```bash
# Test Gemini with sample bars
pnpm test-gemini

# Test OpenAI with sample bars
pnpm test-openai

# Analyze all bars with Gemini
pnpm analyze-gemini

# Analyze all bars with OpenAI
pnpm analyze-openai
```

## 🤖 AI Analysis Features

### Gemini Analysis
- **Model**: Gemini 1.5 Flash
- **Focus**: Business viability, location quality, customer base
- **Output**: Priority, reasoning, confidence, key factors, sales notes
- **Color**: Blue badges and panels

### OpenAI Analysis
- **Model**: GPT-4o
- **Focus**: Revenue potential, market position, business maturity, growth indicators
- **Output**: Priority, reasoning, confidence, key factors, sales strategy, risk factors, opportunity score
- **Color**: Purple badges and panels

## 🎯 Using the Web App

### Toggle AI Analysis
- Check the "Show AI Analysis" checkbox in the controls
- This will display both AI priority badges and detailed analysis in the sidebar

### Understanding the Display
- **Original Priority**: Your current priority (red/yellow/green badges)
- **Gemini Priority**: G: HIGH/MEDIUM/LOW (blue badges)
- **OpenAI Priority**: O: HIGH/MEDIUM/LOW (purple badges)
- **AI Analysis Panels**: Detailed reasoning, confidence, key factors, and recommendations
- **AI Comparison**: Side-by-side comparison when both analyses are available

## 📊 Analysis Comparison

### When Both AIs Agree ✅
- Shows green checkmark
- High confidence in the recommendation
- Strong consensus on priority level

### When AIs Disagree ⚠️
- Shows orange warning
- Review both analyses carefully
- Consider the different perspectives and reasoning

## 🔧 Troubleshooting

### Common Issues
1. **API Key Errors**: Make sure your `.env` file has both API keys
2. **Rate Limiting**: Scripts include delays to respect API limits
3. **JSON Parsing**: If you see parsing errors, the AI response might be malformed
4. **Cost Management**: OpenAI charges per token, monitor usage

### Getting Help
- Check the console output for detailed error messages
- Ensure your API keys have proper permissions
- Verify your internet connection
- Check API key billing/credits

## 💡 Tips for Best Results

1. **Run Both Analyses**: Compare insights from both AI systems
2. **Review Disagreements**: When AIs disagree, read both reasoning carefully
3. **Use Confidence Scores**: Higher confidence = more reliable recommendations
4. **Consider Risk Factors**: OpenAI provides risk assessment
5. **Monitor Costs**: OpenAI charges per request, plan accordingly

## 🚀 Recommended Workflow

1. **Setup**: Get both API keys and add to `.env`
2. **Test**: Run `pnpm test-gemini` and `pnpm test-openai`
3. **Analyze**: Run both analysis scripts on your full dataset
4. **Review**: Open the web app and toggle "Show AI Analysis"
5. **Compare**: Look for agreements and disagreements
6. **Decide**: Use AI insights to refine your manual priorities

## 📈 Expected Results

After running both analyses, you'll see:
- **Dual AI Recommendations**: Both Gemini and OpenAI priorities
- **Detailed Reasoning**: Different analytical approaches
- **Confidence Scores**: How sure each AI is
- **Risk Assessment**: OpenAI's risk factor analysis
- **Opportunity Scoring**: OpenAI's opportunity assessment
- **Comparison Summary**: Agreement/disagreement indicators

## 💰 Cost Considerations

- **Gemini**: Free tier available, generous limits
- **OpenAI**: Pay-per-use, monitor your usage
- **Recommendation**: Start with Gemini (free), add OpenAI for comparison

The dual AI approach gives you comprehensive insights from different analytical perspectives, helping you make more informed sales targeting decisions!
