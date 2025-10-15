#!/usr/bin/env node

/**
 * Test OpenAI Analysis Script
 * Tests the OpenAI integration with a small sample of bars
 */

import dotenv from 'dotenv';

dotenv.config();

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

async function testOpenAIAnalysis() {
  console.log('🧪 Testing OpenAI analysis with sample bars...\n');
  
  for (const bar of sampleBars) {
    console.log(`Analyzing: ${bar.name}`);
    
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
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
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
      console.log('Raw response:', content);
      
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
        const analysis = JSON.parse(jsonString);
        console.log('✅ Analysis:', analysis);
      } catch (parseError) {
        console.log('❌ JSON parsing failed:', parseError.message);
        console.log('Extracted JSON:', jsonString);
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
testOpenAIAnalysis().catch(console.error);
