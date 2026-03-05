import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

/**
 * Fetches a URL and converts its main content to Markdown.
 * @param {string} url - The URL to fetch.
 * @returns {Promise<{title: string, markdown: string, excerpt: string}>}
 */
export async function fetchAndConvert(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }
  
  const html = await response.text();
  return convertHtmlToMarkdown(html, url);
}

/**
 * Converts raw HTML to clean Markdown using Readability and Turndown.
 * @param {string} html - The raw HTML string.
 * @param {string} [url='http://localhost'] - Base URL for resolving relative links.
 * @returns {{title: string, markdown: string, excerpt: string}}
 */
export function convertHtmlToMarkdown(html, url = 'http://localhost') {
  // 1. Parse HTML into a DOM document
  const doc = new JSDOM(html, { url });
  
  // 2. Extract clean article content
  const reader = new Readability(doc.window.document);
  const article = reader.parse();

  if (!article) {
    throw new Error('Could not parse meaningful content from the provided HTML.');
  }

  // 3. Configure Turndown for Markdown conversion
  const turndownService = new TurndownService({
    headingStyle: 'atx',      // Use '#' for headings
    codeBlockStyle: 'fenced', // Use '```' for code blocks
    emDelimiter: '*'          // Use '*' for italics
  });
  
  // Add GitHub Flavored Markdown support (tables, strikethrough, task lists)
  turndownService.use(gfm);

  // Convert the cleaned HTML to Markdown
  const markdown = turndownService.turndown(article.content);

  return {
    title: article.title,
    excerpt: article.excerpt,
    markdown: markdown
  };
}