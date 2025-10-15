#!/usr/bin/env node

/**
 * OpenAI Bar Analysis Script
 * Uses OpenAI's GPT-4 to analyze each bar and provide priority recommendations
 * with detailed reasoning for sales targeting decisions.
 * 
 * Setup:
 * 1. Get OpenAI API key from: https://platform.openai.com/
 * 2. Copy env.txt to .env and add your key
 * 3. Run: node scripts/analyze-bars-openai.js
 */

import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class OpenAIBarAnalyzer {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    if (!this.apiKey) {
      console.error('❌ Please set OPENAI_API_KEY in your .env file');
      console.log('1. Copy env.txt to .env');
      console.log('2. Add your OpenAI API key to .env');
      console.log('3. Get your API key at: https://platform.openai.com/');
      process.exit(1);
    }
    
    this.dataPath = path.join(__dirname, '..', 'src', 'data', 'bars.json');
  }

  async analyzeBars() {
    console.log('🤖 Starting OpenAI bar analysis...\n');
    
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
          openai_priority: analysis.priority,
          openai_reasoning: analysis.reasoning,
          openai_confidence: analysis.confidence,
          openai_analysis_date: new Date().toISOString()
        };
        
        // Update the specific bar in the data
        bars[i] = updatedBar;
        
        // Save immediately after each analysis
        const updatedData = {
          ...data,
          bars: bars,
          lastOpenAIAnalyzed: new Date().toISOString()
        };
        
        fs.writeFileSync(this.dataPath, JSON.stringify(updatedData, null, 2));
        
        console.log(`  ✅ ${analysis.priority.toUpperCase()} priority (${analysis.confidence}% confidence) - Saved`);
        processedCount++;
        
        // Rate limiting - be nice to OpenAI
        await this.delay(1500);
        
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
You are an expert sales strategist and business analyst specializing in the hospitality industry. You're analyzing sports bars in Denver, Colorado for a B2B service targeting campaign.

BAR INFORMATION:
- Name: ${bar.name}
- Address: ${bar.address}
- Phone: ${bar.phone || 'Not available'}
- Website: ${bar.website || 'Not available'}
- Current Rating: ${bar.rating || 'Not available'}/5
- Review Count: ${bar.user_ratings_total || 'Not available'}
- Current Priority: ${bar.priority}
- Notes: ${bar.notes || 'No additional notes'}

ANALYSIS FRAMEWORK:
Evaluate this bar across multiple dimensions for sales targeting:

1. **Revenue Potential**: 
   - Bar size, capacity, and estimated revenue
   - Customer volume and spending patterns
   - Peak hours and seasonal variations

2. **Market Position**:
   - Location quality (downtown vs suburbs)
   - Competition density in the area
   - Target demographic alignment

3. **Business Maturity**:
   - Establishment age and stability
   - Review count and rating consistency
   - Brand recognition and reputation

4. **Growth Indicators**:
   - Recent rating trends
   - Review sentiment analysis
   - Expansion potential

5. **Sales Accessibility**:
   - Decision-maker availability
   - Technology adoption likelihood
   - Budget capacity indicators

6. **Strategic Value**:
   - Reference customer potential
   - Market influence and reach
   - Partnership opportunities

CRITICAL: You must respond with ONLY valid JSON. No additional text, explanations, or formatting outside the JSON object.

RESPONSE FORMAT (JSON only):
{
  "priority": "HIGH|MEDIUM|LOW",
  "reasoning": "Comprehensive analysis explaining the priority decision, covering the most relevant factors from the framework above",
  "confidence": 92,
  "key_factors": ["Factor 1", "Factor 2", "Factor 3", "Factor 4"],
  "sales_notes": "Specific sales approach and strategy recommendations for this bar",
  "risk_factors": ["Potential challenges or concerns to consider"],
  "opportunity_score": 85
}

Be strategic, data-driven, and realistic about sales potential. Consider that you're targeting bars for a service that needs to demonstrate clear ROI and value.
`;

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-5-mini',
          messages: [
            {
              role: 'system',
              content: 'You are an expert sales strategist and business analyst. Always respond with valid JSON only.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_completion_tokens: 1500
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(`OpenAI API error: ${data.error?.message || 'Unknown error'}`);
      }

      const content = data.choices[0].message.content;
      
      // Extract JSON from response with better parsing
      let jsonString = content.trim();
      
      // Try to find JSON in various formats
      const jsonPatterns = [
        /\{[\s\S]*\}/,  // Standard JSON object
        /```json\s*(\{[\s\S]*?\})\s*```/,  // JSON in code blocks
        /```\s*(\{[\s\S]*?\})\s*```/,  // JSON in generic code blocks
      ];
      
      for (const pattern of jsonPatterns) {
        const match = content.match(pattern);
        if (match) {
          jsonString = match[1] || match[0];
          break;
        }
      }
      
      // Clean up the JSON string
      jsonString = jsonString.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      
      try {
        return JSON.parse(jsonString);
      } catch (parseError) {
        console.log('Raw response:', content);
        console.log('Extracted JSON:', jsonString);
        throw new Error(`JSON parsing failed: ${parseError.message}`);
      }
    } catch (error) {
      console.error('OpenAI API error:', error.message);
      // Return fallback analysis
      return {
        priority: bar.priority || 'MEDIUM',
        reasoning: 'Analysis failed - using existing priority',
        confidence: 50,
        key_factors: ['Analysis unavailable'],
        sales_notes: 'Manual review recommended',
        risk_factors: ['Analysis failed'],
        opportunity_score: 50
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
  const analyzer = new OpenAIBarAnalyzer();
  
  try {
    await analyzer.analyzeBars();
    
    console.log('\n🎉 OpenAI analysis complete!');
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

export default OpenAIBarAnalyzer;
