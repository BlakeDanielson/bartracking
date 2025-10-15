#!/usr/bin/env node

/**
 * AI-Powered Bar Discovery Script
 * Uses web search and AI to find Denver sports bars
 * 
 * Setup:
 * 1. Get OpenAI API key from: https://platform.openai.com/
 * 2. Copy env.txt to .env and add your key
 * 3. Run: node scripts/ai-discover-bars.js
 */

import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class AIDiscovery {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    if (!this.apiKey) {
      console.error('❌ Please set OPENAI_API_KEY in your .env file');
      console.log('1. Copy env.txt to .env');
      console.log('2. Add your OpenAI API key to .env');
      console.log('3. Get your API key at: https://platform.openai.com/');
      process.exit(1);
    }
    
    this.discoveredBars = new Map();
    this.dataPath = path.join(__dirname, '..', 'src', 'data', 'bars.json');
  }

  async discoverBars() {
    console.log('🤖 AI-powered bar discovery...\n');
    
    const searchQueries = [
      'best sports bars Denver Colorado',
      'top rated sports bars downtown Denver',
      'sports bars LoDo Denver',
      'sports bars Ballpark Denver',
      'sports bars RiNo Denver',
      'sports bars Capitol Hill Denver',
      'sports bars Highlands Denver'
    ];

    for (const query of searchQueries) {
      console.log(`Searching: "${query}"`);
      
      try {
        const bars = await this.searchWithAI(query);
        console.log(`Found ${bars.length} bars`);
        
        for (const bar of bars) {
          if (!this.discoveredBars.has(bar.name)) {
            this.discoveredBars.set(bar.name, bar);
            console.log(`  ✅ ${bar.name}`);
          }
        }
        
        // Rate limiting
        await this.delay(2000);
        
      } catch (error) {
        console.error(`❌ Error searching "${query}":`, error.message);
      }
    }
    
    console.log(`\n🎉 AI discovery complete! Found ${this.discoveredBars.size} unique bars`);
    return Array.from(this.discoveredBars.values());
  }

  async searchWithAI(query) {
    const prompt = `
Find sports bars in Denver, Colorado based on this search query: "${query}"

Return a JSON array of bars with this exact structure:
[
  {
    "name": "Bar Name",
    "address": "Full address in Denver, CO",
    "phone": "Phone number if available",
    "website": "Website URL if available",
    "rating": 4.5,
    "reviewCount": 150,
    "description": "Brief description of the bar"
  }
]

Only include bars that are actually in Denver, Colorado. Return valid JSON only.
`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(`OpenAI API error: ${data.error?.message || 'Unknown error'}`);
    }

    const content = data.choices[0].message.content;
    
    try {
      // Extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', content);
      return [];
    }
  }

  formatBarData(bar) {
    // Approximate geocoding for Denver area
    const denverCenter = { lat: 39.7508, lng: -104.9965 };
    const randomOffset = () => (Math.random() - 0.5) * 0.1;
    
    return {
      id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: bar.name,
      address: bar.address,
      phone: bar.phone || null,
      website: bar.website || null,
      priority: this.determinePriority(bar),
      coordinates: [
        denverCenter.lat + randomOffset(),
        denverCenter.lng + randomOffset()
      ],
      notes: `AI Discovery: ${bar.description || ''} | Rating: ${bar.rating || 'N/A'}/5 (${bar.reviewCount || 0} reviews)`,
      rating: bar.rating,
      user_ratings_total: bar.reviewCount,
      source: 'ai'
    };
  }

  determinePriority(bar) {
    const rating = bar.rating || 0;
    const reviewCount = bar.reviewCount || 0;
    
    if (rating >= 4.0 && reviewCount >= 50) return 'high';
    if (rating >= 3.5 && reviewCount >= 20) return 'medium';
    return 'low';
  }

  async saveBars(bars) {
    const existingData = this.loadExistingData();
    const newBars = bars.map((bar, index) => ({
      ...this.formatBarData(bar),
      id: existingData.nextId + index
    }));

    const updatedData = {
      ...existingData,
      bars: [...existingData.bars, ...newBars],
      nextId: existingData.nextId + newBars.length,
      lastUpdated: new Date().toISOString()
    };

    fs.writeFileSync(this.dataPath, JSON.stringify(updatedData, null, 2));
    console.log(`\n💾 Saved ${newBars.length} new bars to ${this.dataPath}`);
  }

  loadExistingData() {
    try {
      const data = JSON.parse(fs.readFileSync(this.dataPath, 'utf8'));
      return {
        bars: data.bars || [],
        nextId: Math.max(...(data.bars || []).map(b => b.id), 0) + 1,
        lastUpdated: data.lastUpdated || new Date().toISOString()
      };
    } catch (error) {
      return {
        bars: [],
        nextId: 1,
        lastUpdated: new Date().toISOString()
      };
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Main execution
async function main() {
  const discovery = new AIDiscovery();
  
  try {
    const bars = await discovery.discoverBars();
    await discovery.saveBars(bars);
    
    console.log('\n🎉 AI discovery complete!');
    console.log('Run "pnpm dev" to see the updated bars in your app.');
    
  } catch (error) {
    console.error('❌ AI discovery failed:', error.message);
    process.exit(1);
  }
}

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export default AIDiscovery;
