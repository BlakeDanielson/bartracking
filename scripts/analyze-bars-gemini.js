#!/usr/bin/env node

/**
 * Gemini AI Bar Analysis Script
 * Uses Google's Gemini AI to analyze each bar and provide priority recommendations
 * with detailed reasoning for sales targeting decisions.
 * 
 * Setup:
 * 1. Get Gemini API key from: https://aistudio.google.com/app/apikey
 * 2. Copy env.txt to .env and add your key
 * 3. Run: node scripts/analyze-bars-gemini.js
 */

import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class GeminiBarAnalyzer {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    if (!this.apiKey) {
      console.error('❌ Please set GEMINI_API_KEY in your .env file');
      console.log('1. Copy env.txt to .env');
      console.log('2. Add your Gemini API key to .env');
      console.log('3. Get your API key at: https://aistudio.google.com/app/apikey');
      process.exit(1);
    }
    
    this.genAI = new GoogleGenerativeAI(this.apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    this.dataPath = path.join(__dirname, '..', 'src', 'data', 'bars.json');
  }

  async analyzeBars() {
    console.log('🤖 Starting Gemini AI bar analysis...\n');
    
    const data = this.loadData();
    const bars = data.bars;
    
    console.log(`Analyzing ${bars.length} bars...\n`);
    
    let processedCount = 0;
    
    for (let i = 0; i < bars.length; i++) {
      const bar = bars[i];
      console.log(`Analyzing ${i + 1}/${bars.length}: ${bar.name}`);
      
      try {
        const analysis = await this.analyzeBar(bar);
        const updatedBar = {
          ...bar,
          ai_priority: analysis.priority,
          ai_reasoning: analysis.reasoning,
          ai_confidence: analysis.confidence,
          ai_analysis_date: new Date().toISOString()
        };
        
        // Update the specific bar in the data
        bars[i] = updatedBar;
        
        // Save immediately after each analysis
        const updatedData = {
          ...data,
          bars: bars,
          lastAnalyzed: new Date().toISOString()
        };
        
        fs.writeFileSync(this.dataPath, JSON.stringify(updatedData, null, 2));
        
        console.log(`  ✅ ${analysis.priority.toUpperCase()} priority (${analysis.confidence}% confidence) - Saved`);
        processedCount++;
        
        // Rate limiting - be nice to Gemini
        await this.delay(1000);
        
      } catch (error) {
        console.error(`❌ Error analyzing ${bar.name}:`, error.message);
        // Keep original bar data if analysis fails - no need to update file
        processedCount++;
      }
    }
    
    console.log(`\n🎉 Analysis complete! Processed ${processedCount} bars`);
    console.log(`💾 All updates saved to bars.json`);
    
    return bars;
  }

  async analyzeBar(bar) {
    const prompt = `
You are a sales strategist analyzing sports bars in Denver for a service targeting campaign. 

Analyze this bar and provide a priority recommendation (HIGH, MEDIUM, or LOW) with detailed reasoning:

BAR INFORMATION:
- Name: ${bar.name}
- Address: ${bar.address}
- Phone: ${bar.phone || 'Not available'}
- Website: ${bar.website || 'Not available'}
- Current Rating: ${bar.rating || 'Not available'}/5
- Review Count: ${bar.user_ratings_total || 'Not available'}
- Current Priority: ${bar.priority}
- Notes: ${bar.notes || 'No additional notes'}

ANALYSIS CRITERIA:
Consider these factors for sales targeting:
1. **Business Viability**: Size, capacity, revenue potential
2. **Location Quality**: Downtown vs suburbs, foot traffic, accessibility
3. **Customer Base**: Rating, review count, popularity
4. **Market Segment**: Upscale vs casual, target demographics
5. **Competition**: How many similar bars in the area
6. **Growth Potential**: New vs established, expansion opportunities

RESPONSE FORMAT (JSON only):
{
  "priority": "HIGH|MEDIUM|LOW",
  "reasoning": "Detailed explanation of why this priority was chosen, considering the business factors above",
  "confidence": 85,
  "key_factors": ["Factor 1", "Factor 2", "Factor 3"],
  "sales_notes": "Specific sales approach recommendations for this bar"
}

Be strategic and realistic about sales potential. Consider that you're targeting bars for a service that needs to provide value to their business.
`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No valid JSON found in response');
      }
    } catch (error) {
      console.error('Gemini API error:', error.message);
      // Return fallback analysis
      return {
        priority: bar.priority || 'MEDIUM',
        reasoning: 'Analysis failed - using existing priority',
        confidence: 50,
        key_factors: ['Analysis unavailable'],
        sales_notes: 'Manual review recommended'
      };
    }
  }

  loadData() {
    try {
      const data = JSON.parse(fs.readFileSync(this.dataPath, 'utf8'));
      return data;
    } catch (error) {
      console.error('Error loading bars data:', error.message);
      process.exit(1);
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Main execution
async function main() {
  const analyzer = new GeminiBarAnalyzer();
  
  try {
    await analyzer.analyzeBars();
    
    console.log('\n🎉 Gemini analysis complete!');
    console.log('Run "pnpm dev" to see the updated bars with AI analysis in your app.');
    
  } catch (error) {
    console.error('❌ Analysis failed:', error.message);
    process.exit(1);
  }
}

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export default GeminiBarAnalyzer;
