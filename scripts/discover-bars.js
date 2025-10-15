#!/usr/bin/env node

/**
 * Denver Sports Bars Discovery Script
 * Uses Google Places API (New) to find and populate sports bars
 * 
 * Setup:
 * 1. Get Google Places API key from: https://console.cloud.google.com/
 * 2. Enable "Places API (New)" in your project
 * 3. Copy env.txt to .env and add your key
 * 4. Run: node scripts/discover-bars.js
 */

import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const DENVER_BOUNDS = {
  northeast: { lat: 39.9142, lng: -104.6003 },
  southwest: { lat: 39.6144, lng: -105.1099 }
};

const SPORTS_BAR_KEYWORDS = [
  'sports bar',
  'sports bar denver',
  'sports bar downtown denver',
  'sports bar lodo denver',
  'sports bar ballpark denver',
  'sports bar rino denver',
  'sports bar capitol hill denver',
  'sports bar highlands denver'
];

class BarDiscovery {
  constructor() {
    this.apiKey = process.env.GOOGLE_API_KEY;
    if (!this.apiKey) {
      console.error('❌ Please set GOOGLE_API_KEY in your .env file');
      console.log('1. Copy env.txt to .env');
      console.log('2. Add your Google API key to .env');
      console.log('3. Get your API key at: https://console.cloud.google.com/');
      console.log('4. Make sure to enable "Places API (New)" in your project');
      process.exit(1);
    }
    
    this.discoveredBars = new Map(); // Use Map to avoid duplicates
    this.dataPath = path.join(__dirname, '..', 'src', 'data', 'bars.json');
  }

  async discoverBars() {
    console.log('🔍 Discovering Denver sports bars...\n');
    
    for (const keyword of SPORTS_BAR_KEYWORDS) {
      console.log(`Searching for: "${keyword}"`);
      
      try {
        const bars = await this.searchPlaces(keyword);
        console.log(`Found ${bars.length} bars`);
        
        for (const bar of bars) {
          if (!this.discoveredBars.has(bar.id)) {
            this.discoveredBars.set(bar.id, bar);
            console.log(`  ✅ Added: ${bar.name}`);
          } else {
            console.log(`  ⏭️  Duplicate: ${bar.name}`);
          }
        }
        
        // Rate limiting - be nice to Google
        await this.delay(1000);
        
      } catch (error) {
        console.error(`❌ Error searching "${keyword}":`, error.message);
      }
    }
    
    console.log(`\n🎉 Discovery complete! Found ${this.discoveredBars.size} unique bars`);
    
    // Skip enrichment for now since we're getting good data from search API
    // The search API already provides most of the data we need
    
    return Array.from(this.discoveredBars.values());
  }

  async searchPlaces(query) {
    const url = 'https://places.googleapis.com/v1/places:searchText';
    
    const requestBody = {
      textQuery: query,
      locationBias: {
        circle: {
          center: {
            latitude: DENVER_BOUNDS.northeast.lat,
            longitude: DENVER_BOUNDS.northeast.lng
          },
          radius: 50000 // 50km radius
        }
      },
      maxResultCount: 20,
      includedType: 'bar'
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': this.apiKey,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.types,places.websiteUri,places.nationalPhoneNumber'
      },
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(`Google Places API error: ${response.status} - ${data.error?.message || 'Unknown error'}`);
    }

    return data.places?.map(place => this.formatBarData(place)) || [];
  }

  formatBarData(place) {
    return {
      id: place.id,
      name: place.displayName?.text || 'Unknown',
      address: place.formattedAddress || 'Address not available',
      phone: place.nationalPhoneNumber || null,
      website: place.websiteUri || null,
      priority: 'medium', // Default priority
      coordinates: [place.location?.latitude || 0, place.location?.longitude || 0],
      notes: `Rating: ${place.rating || 'N/A'}/5 (${place.userRatingCount || 0} reviews)`,
      google_place_id: place.id,
      rating: place.rating,
      user_ratings_total: place.userRatingCount,
      types: place.types
    };
  }

  async enrichBarData(bars) {
    console.log('\n🔍 Enriching bar data with detailed information...');
    
    for (let i = 0; i < bars.length; i++) {
      const bar = bars[i];
      console.log(`Enriching ${i + 1}/${bars.length}: ${bar.name}`);
      
      try {
        const details = await this.getPlaceDetails(bar.google_place_id);
        bar.phone = details.nationalPhoneNumber || bar.phone;
        bar.website = details.websiteUri || bar.website;
        const hoursInfo = details.openingHours ? ` | Hours: ${details.openingHours.openNow ? 'Open' : 'Closed'}` : '';
        bar.notes = `Rating: ${bar.rating || 'N/A'}/5 (${bar.user_ratings_total || 0} reviews)${hoursInfo}`;
        
        // Rate limiting
        await this.delay(100);
        
      } catch (error) {
        console.error(`❌ Error enriching ${bar.name}:`, error.message);
      }
    }
  }

  async getPlaceDetails(placeId) {
    const url = `https://places.googleapis.com/v1/places/${placeId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'X-Goog-Api-Key': this.apiKey,
        'X-Goog-FieldMask': 'id,displayName,formattedAddress,nationalPhoneNumber,websiteUri,openingHours'
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(`Google Places Details API error: ${response.status} - ${data.error?.message || 'Unknown error'}`);
    }

    return data;
  }

  async saveBars(bars) {
    const existingData = this.loadExistingData();
    const newBars = bars.map((bar, index) => ({
      ...bar,
      id: existingData.nextId + index,
      priority: this.determinePriority(bar)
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

  determinePriority(bar) {
    // Simple priority logic based on rating and review count
    const rating = bar.rating || 0;
    const reviewCount = bar.user_ratings_total || 0;
    
    if (rating >= 4.0 && reviewCount >= 50) return 'high';
    if (rating >= 3.5 && reviewCount >= 20) return 'medium';
    return 'low';
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Main execution
async function main() {
  const discovery = new BarDiscovery();
  
  try {
    const bars = await discovery.discoverBars();
    await discovery.saveBars(bars);
    
    console.log('\n🎉 Bar discovery complete!');
    console.log('Run "pnpm dev" to see the updated bars in your app.');
    
  } catch (error) {
    console.error('❌ Discovery failed:', error.message);
    process.exit(1);
  }
}

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export default BarDiscovery;
