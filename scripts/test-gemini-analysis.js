#!/usr/bin/env node

/**
 * Test Gemini Analysis Script
 * Tests the Gemini integration with a small sample of bars
 */

import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// Sample bars for testing
const sampleBars = [
  {
    name: "Sports Column",
    address: "1930 Blake St, Denver, CO 80202",
    phone: "(303) 293-9600",
    website: "https://sportscolumn.com",
    rating: 4.2,
    user_ratings_total: 150,
    priority: "high",
    notes: "Great location in LoDo, multiple TVs, popular for Broncos games"
  },
  {
    name: "Jackson's Sports Bar",
    address: "1520 20th St, Denver, CO 80202",
    phone: "(303) 297-4333",
    website: "https://jacksonssportsbar.com",
    rating: 4.6,
    user_ratings_total: 46,
    priority: "medium",
    notes: "Classic sports bar, good for groups"
  }
];

async function testGeminiAnalysis() {
  console.log('🧪 Testing Gemini AI analysis with sample bars...\n');
  
  for (const bar of sampleBars) {
    console.log(`Analyzing: ${bar.name}`);
    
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
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      console.log('Raw response:', text);
      
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const analysis = JSON.parse(jsonMatch[0]);
        console.log('✅ Analysis:', analysis);
      } else {
        console.log('❌ No valid JSON found in response');
      }
      
    } catch (error) {
      console.error('❌ Error:', error.message);
    }
    
    console.log('---\n');
    
    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
}

// Run test
testGeminiAnalysis().catch(console.error);
