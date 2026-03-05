#!/usr/bin/env node

import { Command } from 'commander';
import fs from 'fs/promises';
import path from 'path';
import { fetchAndConvert } from '../src/index.js';

const program = new Command();

program
  .name('site-to-md')
  .description('A CLI to convert websites to clean, formatted Markdown')
  .version('1.0.0')
  .argument('<url>', 'The URL of the website to convert')
  .option('-o, --output <file>', 'Save the output to a specific file path')
  .option('--no-title', 'Do not prepend the article title to the markdown output')
  .action(async (url, options) => {
    try {
      // Basic URL validation
      new URL(url);
    } catch (e) {
      console.error('❌ Error: Invalid URL provided.');
      process.exit(1);
    }

    console.log(`⏳ Fetching and processing: ${url}...`);

    try {
      const result = await fetchAndConvert(url);
      
      let finalOutput = '';
      if (options.title && result.title) {
        finalOutput += `# ${result.title}\n\n`;
      }
      finalOutput += result.markdown;

      if (options.output) {
        const outputPath = path.resolve(process.cwd(), options.output);
        await fs.writeFile(outputPath, finalOutput, 'utf-8');
        console.log(`✅ Success! Markdown saved to: ${outputPath}`);
      } else {
        console.log('\n--- Markdown Output ---\n');
        console.log(finalOutput);
        console.log('\n-----------------------\n');
        console.log(`✅ Success! Extracted "${result.title}"`);
        console.log('💡 Tip: Use -o <filename.md> to save this output to a file.');
      }
    } catch (error) {
      console.error(`❌ Error during conversion: ${error.message}`);
      process.exit(1);
    }
  });

program.parse(process.argv);