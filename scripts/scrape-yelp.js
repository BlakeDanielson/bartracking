#!/usr/bin/env node

/**
 * Yelp Scraping Script for Denver Sports Bars
 * Free alternative to Google Places API
 * 
 * Setup:
 * 1. Install Playwright: pnpm add -D playwright
 * 2. Install browsers: npx playwright install
 * 3. Run: node scripts/scrape-yelp.js
 */

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class YelpScraper {
  constructor() {
    this.dataPath = path.join(__dirname, '..', 'src', 'data', 'bars.json');
    this.scrapedBars = new Map();
  }

  async scrapeYelp() {
    console.log('🔍 Scraping Yelp for Denver sports bars...\n');
    
    const browser = await chromium.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
      const page = await browser.newPage();
      
      // Search for sports bars in Denver
      const searchUrl = 'https://www.yelp.com/search?find_desc=sports+bar&find_loc=Denver%2C+CO&sortby=rating';
      console.log(`Navigating to: ${searchUrl}`);
      
      await page.goto(searchUrl, { waitUntil: 'networkidle' });
      
      // Wait for results to load
      await page.waitForSelector('[data-testid="search-result"]', { timeout: 10000 });
      
      // Extract bar information
      const bars = await page.evaluate(() => {
        const results = [];
        const elements = document.querySelectorAll('[data-testid="search-result"]');
        
        elements.forEach((element, index) => {
          try {
            const nameElement = element.querySelector('h3 a, h4 a');
            const name = nameElement?.textContent?.trim();
            
            const addressElement = element.querySelector('[class*="address"]');
            const address = addressElement?.textContent?.trim();
            
            const ratingElement = element.querySelector('[aria-label*="star rating"]');
            const rating = ratingElement?.getAttribute('aria-label')?.match(/(\d+\.?\d*)/)?.[1];
            
            const reviewCountElement = element.querySelector('[class*="reviewCount"]');
            const reviewCount = reviewCountElement?.textContent?.match(/(\d+)/)?.[1];
            
            const phoneElement = element.querySelector('[href^="tel:"]');
            const phone = phoneElement?.getAttribute('href')?.replace('tel:', '');
            
            const websiteElement = element.querySelector('[href*="biz"]');
            const yelpUrl = websiteElement?.href;
            
            if (name && address) {
              results.push({
                name,
                address: address.replace(/\n/g, ', '),
                phone: phone || null,
                website: yelpUrl || null,
                rating: rating ? parseFloat(rating) : null,
                reviewCount: reviewCount ? parseInt(reviewCount) : 0,
                source: 'yelp'
              });
            }
          } catch (error) {
            console.error('Error parsing element:', error);
          }
        });
        
        return results;
      });
      
      console.log(`Found ${bars.length} bars from Yelp`);
      
      // Process and format bars
      for (const bar of bars) {
        const formattedBar = this.formatBarData(bar);
        this.scrapedBars.set(formattedBar.name, formattedBar);
        console.log(`  ✅ ${formattedBar.name} (${formattedBar.rating}/5)`);
      }
      
    } catch (error) {
      console.error('❌ Scraping failed:', error.message);
    } finally {
      await browser.close();
    }
    
    return Array.from(this.scrapedBars.values());
  }

  formatBarData(bar) {
    // Simple geocoding approximation for Denver area
    const denverCenter = { lat: 39.7508, lng: -104.9965 };
    const randomOffset = () => (Math.random() - 0.5) * 0.1; // ±0.05 degrees
    
    return {
      id: `yelp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: bar.name,
      address: bar.address,
      phone: bar.phone,
      website: bar.website,
      priority: this.determinePriority(bar),
      coordinates: [
        denverCenter.lat + randomOffset(),
        denverCenter.lng + randomOffset()
      ],
      notes: `Yelp: ${bar.rating || 'N/A'}/5 (${bar.reviewCount || 0} reviews)`,
      rating: bar.rating,
      user_ratings_total: bar.reviewCount,
      source: 'yelp'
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
      ...bar,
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
}

// Main execution
async function main() {
  const scraper = new YelpScraper();
  
  try {
    const bars = await scraper.scrapeYelp();
    await scraper.saveBars(bars);
    
    console.log('\n🎉 Yelp scraping complete!');
    console.log('Run "pnpm dev" to see the updated bars in your app.');
    
  } catch (error) {
    console.error('❌ Scraping failed:', error.message);
    process.exit(1);
  }
}

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export default YelpScraper;
