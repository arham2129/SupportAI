import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Scrapes a URL and extracts main text content.
 * Strips navigation, footer, scripts, and ads.
 */
export async function scrapeUrl(url: string): Promise<{ text: string; title: string }> {
  try {
    const response = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; SupportAI/1.0; +https://supportai.dev/bot)',
        Accept: 'text/html,application/xhtml+xml',
      },
      maxRedirects: 3,
    });

    const $ = cheerio.load(response.data as string);

    // Remove noise elements
    $(
      'nav, footer, header, aside, script, style, noscript, iframe, ' +
      '.nav, .navigation, .footer, .header, .sidebar, .ad, .advertisement, ' +
      '[role="navigation"], [role="banner"], [role="complementary"]'
    ).remove();

    // Extract title
    const title =
      $('title').text().trim() ||
      $('h1').first().text().trim() ||
      new URL(url).hostname;

    // Try to find main content
    const mainSelectors = ['main', 'article', '[role="main"]', '.content', '.main', '#content', '#main', 'body'];
    let text = '';

    for (const selector of mainSelectors) {
      const el = $(selector).first();
      if (el.length && el.text().trim().length > 200) {
        text = el.text();
        break;
      }
    }

    if (!text) {
      text = $('body').text();
    }

    // Clean up whitespace
    text = text
      .replace(/\t/g, ' ')
      .replace(/ {2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    return { text, title };
  } catch (error) {
    throw new Error(`Failed to scrape URL "${url}": ${(error as Error).message}`);
  }
}
