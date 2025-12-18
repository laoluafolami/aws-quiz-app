import * as pdfjsLib from 'pdfjs-dist';
import { Question, ParseResult, ParseError, QuestionOption } from '../types';

// Set up the worker - try local worker first, fallback to public
try {
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();
} catch {
  // Fallback to public worker
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

export class PDFParser {
  async parseQuestions(file: File): Promise<ParseResult> {
    const questions: Question[] = [];
    const errors: ParseError[] = [];

    try {
      console.log(`PDFParser: Reading file ${file.name} (${file.size} bytes)`);
      const arrayBuffer = await file.arrayBuffer();
      console.log('PDFParser: Loading PDF document...');
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      console.log(`PDFParser: PDF loaded, ${pdf.numPages} pages`);
      
      let fullText = '';
      
      // Extract text from all pages with better formatting
      for (let i = 1; i <= pdf.numPages; i++) {
        if (i % 10 === 0) {
          console.log(`PDFParser: Processing page ${i}/${pdf.numPages}...`);
        }
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        // Preserve line breaks and spacing
        let lastY = -1;
        const pageText = textContent.items
          .map((item: any) => {
            const currentY = item.transform[5];
            const text = item.str;
            
            // Add newline if Y position changed significantly
            if (lastY !== -1 && Math.abs(currentY - lastY) > 5) {
              lastY = currentY;
              return '\n' + text;
            }
            lastY = currentY;
            return text;
          })
          .join(' ');
        fullText += pageText + '\n\n';
      }

      // Parse questions from the extracted text
      console.log(`PDFParser: Extracted ${fullText.length} characters, parsing questions...`);
      
      // Debug: Show first 5000 characters
      console.log('PDFParser: First 5000 characters of extracted text:');
      console.log(fullText.substring(0, 5000));
      console.log('PDFParser: --- End of sample ---');
      
      const parsedQuestions = this.extractQuestions(fullText);
      console.log(`PDFParser: Found ${parsedQuestions.length} raw questions`);
      
      parsedQuestions.forEach((rawQuestion, index) => {
        try {
          const question = this.transformToQuestion(rawQuestion, index);
          if (this.validateQuestion(question)) {
            questions.push(question);
          } else {
            console.warn(`PDFParser: Question ${rawQuestion.questionNumber} failed validation`);
          }
        } catch (error) {
          errors.push({
            questionNumber: rawQuestion.questionNumber || index + 1,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      });

      console.log(`PDFParser: Successfully parsed ${questions.length} questions, ${errors.length} errors`);
      
      return {
        questions,
        errors,
        totalParsed: questions.length,
      };
    } catch (error) {
      console.error('PDFParser: Error during parsing:', error);
      throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private extractQuestions(text: string): any[] {
    const questions: any[] = [];
    
    // Split by question numbers - looking for patterns like "QUESTION 1", "Question #1", etc.
    const lines = text.split('\n');
    console.log(`PDFParser: Parsing ${lines.length} lines`);
    
    // Debug: Show first 20 lines
    console.log('PDFParser: First 20 lines:');
    lines.slice(0, 20).forEach((line, idx) => {
      console.log(`  ${idx}: "${line.trim()}"`);
    });
    
    let currentQuestion: any = null;
    let currentSection: 'question' | 'options' | 'answer' | 'explanation' = 'question';
    let optionLetter = '';
    let questionCount = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Check for question start - matches "Topic X Question #Y" or "QUESTION Y"
      const questionMatch = line.match(/(?:Topic\s+\d+\s+)?(?:QUESTION|Question)\s*#?\s*(\d+)/i);
      if (questionMatch) {
        questionCount++;
        if (questionCount <= 3) {
          console.log(`PDFParser: Found question ${questionCount} at line ${i}: "${line}"`);
        }
        // Save previous question
        if (currentQuestion && currentQuestion.questionText) {
          questions.push(currentQuestion);
        }
        
        // Start new question
        currentQuestion = {
          questionNumber: parseInt(questionMatch[1]),
          questionText: '',
          options: [],
          correctAnswer: '',
          explanation: '',
          topics: [],
        };
        currentSection = 'question';
        continue;
      }
      
      if (!currentQuestion) continue;
      
      // Check for answer options (A., B., C., D., E.) - handles multiple spaces
      const optionMatch = line.match(/^([A-E])\.\s+(.+)/);
      if (optionMatch) {
        currentSection = 'options';
        optionLetter = optionMatch[1];
        currentQuestion.options.push({
          letter: optionLetter,
          text: optionMatch[2].trim(),
        });
        continue;
      }
      
      // Check for correct answer - handles multiple spaces
      const answerMatch = line.match(/^(?:Correct Answer|Answer):\s+([A-E])/i);
      if (answerMatch) {
        currentQuestion.correctAnswer = answerMatch[1].toUpperCase();
        currentSection = 'answer';
        continue;
      }
      
      // Check for explanation
      if (line.match(/^(?:Explanation|Explanation:)/i)) {
        currentSection = 'explanation';
        continue;
      }
      
      // Check for reference
      if (line.match(/^(?:Reference|Reference:)/i)) {
        currentSection = 'explanation';
        if (line.length > 10) {
          currentQuestion.explanation += ' ' + line;
        }
        continue;
      }
      
      // Append to current section
      if (line.length > 0) {
        if (currentSection === 'question' && !currentQuestion.options.length) {
          currentQuestion.questionText += (currentQuestion.questionText ? ' ' : '') + line;
        } else if (currentSection === 'options' && optionLetter) {
          // Continue previous option
          const lastOption = currentQuestion.options[currentQuestion.options.length - 1];
          if (lastOption) {
            lastOption.text += ' ' + line;
          }
        } else if (currentSection === 'explanation') {
          currentQuestion.explanation += (currentQuestion.explanation ? ' ' : '') + line;
        }
      }
    }
    
    // Add last question
    if (currentQuestion && currentQuestion.questionText) {
      questions.push(currentQuestion);
    }

    return questions;
  }

  private parseQuestionBlock(block: string, questionNumber: number): any | null {
    // This method is kept for backward compatibility but not used with new parser
    return null;
  }

  private extractTopics(text: string): string[] {
    const awsServices = [
      'IAM', 'S3', 'EC2', 'VPC', 'RDS', 'Lambda', 'CloudFormation', 'CloudWatch',
      'EBS', 'ELB', 'Auto Scaling', 'Route 53', 'CloudFront', 'DynamoDB',
      'SNS', 'SQS', 'Kinesis', 'Redshift', 'ElastiCache', 'ECS', 'EKS',
      'Elastic Beanstalk', 'API Gateway', 'Step Functions', 'SageMaker',
      'Glacier', 'Storage Gateway', 'Direct Connect', 'VPN', 'WAF', 'Shield',
      'KMS', 'Secrets Manager', 'Systems Manager', 'CloudTrail', 'Config',
      'Trusted Advisor', 'Organizations', 'Control Tower', 'Service Catalog',
      'Cost Explorer', 'Budgets', 'Billing', 'Security', 'Compliance',
      'Well-Architected', 'Support Plans'
    ];

    const foundTopics = new Set<string>();
    const upperText = text.toUpperCase();

    awsServices.forEach(service => {
      if (upperText.includes(service.toUpperCase())) {
        foundTopics.add(service);
      }
    });

    // Add general topics
    if (upperText.includes('SECURITY') || upperText.includes('ENCRYPTION')) {
      foundTopics.add('Security');
    }
    if (upperText.includes('COST') || upperText.includes('PRICING') || upperText.includes('BILLING')) {
      foundTopics.add('Cost Management');
    }
    if (upperText.includes('NETWORK') || upperText.includes('VPC')) {
      foundTopics.add('Networking');
    }
    if (upperText.includes('STORAGE')) {
      foundTopics.add('Storage');
    }
    if (upperText.includes('DATABASE')) {
      foundTopics.add('Database');
    }
    if (upperText.includes('COMPUTE')) {
      foundTopics.add('Compute');
    }

    return Array.from(foundTopics);
  }

  private transformToQuestion(rawQuestion: any, index: number): Question {
    // Handle both old and new format
    let options: QuestionOption[];
    if (Array.isArray(rawQuestion.options) && rawQuestion.options.length > 0) {
      if (typeof rawQuestion.options[0] === 'string') {
        // Old format: array of strings
        options = rawQuestion.options.map((opt: string, i: number) => ({
          id: String.fromCharCode(65 + i),
          text: opt,
        }));
      } else {
        // New format: array of objects with letter and text
        options = rawQuestion.options.map((opt: any) => ({
          id: opt.letter || String.fromCharCode(65 + rawQuestion.options.indexOf(opt)),
          text: opt.text,
        }));
      }
    } else {
      options = [];
    }

    // Extract topics from question text and explanation
    const topics = this.extractTopics(rawQuestion.questionText + ' ' + rawQuestion.explanation);

    // Extract reference links from explanation
    const referenceLinks = this.extractLinks(rawQuestion.explanation);

    return {
      id: `q-${rawQuestion.questionNumber}-${Date.now()}-${index}`,
      questionNumber: rawQuestion.questionNumber,
      questionText: rawQuestion.questionText.trim(),
      options,
      correctAnswer: rawQuestion.correctAnswer || 'A',
      explanation: rawQuestion.explanation.trim(),
      referenceLinks,
      topics: topics.length > 0 ? topics : ['General'],
      categoryIds: [],
      metadata: {
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    };
  }

  private extractLinks(text: string): string[] {
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const matches = text.match(urlPattern);
    return matches || [];
  }

  validateQuestion(question: any): boolean {
    return !!(
      question.questionText &&
      question.options &&
      question.options.length >= 2 &&
      question.correctAnswer
    );
  }
}

export const pdfParser = new PDFParser();
