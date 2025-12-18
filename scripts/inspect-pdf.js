// Simple script to inspect PDF structure
import * as pdfjsLib from 'pdfjs-dist';
import { readFileSync } from 'fs';

// Set up worker
pdfjsLib.GlobalWorkerOptions.workerSrc = './node_modules/pdfjs-dist/build/pdf.worker.mjs';

async function inspectPDF() {
  try {
    const data = readFileSync('../public/questions.pdf');
    const pdf = await pdfjsLib.getDocument({ data }).promise;
    
    console.log(`Total pages: ${pdf.numPages}`);
    console.log('\n=== First 3 pages ===\n');
    
    for (let i = 1; i <= Math.min(3, pdf.numPages); i++) {
      console.log(`\n--- Page ${i} ---`);
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      const text = textContent.items.map(item => item.str).join(' ');
      console.log(text.substring(0, 2000));
      console.log('\n...\n');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

inspectPDF();
