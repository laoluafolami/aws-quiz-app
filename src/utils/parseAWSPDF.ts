import * as pdfjsLib from 'pdfjs-dist';
import { Question, QuestionOption } from '../types';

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

interface RawQuestion {
  questionNumber: number;
  questionText: string;
  options: Array<{ letter: string; text: string }>;
  correctAnswer: string;
  explanation: string;
}

export async function parseAWSPDF(pdfPath: string): Promise<Question[]> {
  try {
    console.log(`Fetching PDF from: ${pdfPath}`);
    const response = await fetch(pdfPath);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch PDF: ${response.status} ${response.statusText}`);
    }
    
    console.log('PDF fetched, converting to array buffer...');
    const arrayBuffer = await response.arrayBuffer();
    console.log(`Array buffer size: ${arrayBuffer.byteLength} bytes`);
    
    console.log('Loading PDF document...');
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    console.log(`PDF loaded, ${pdf.numPages} pages`);
    
    let fullText = '';
    
    // Extract text from all pages
    for (let i = 1; i <= pdf.numPages; i++) {
      if (i % 10 === 0) {
        console.log(`Processing page ${i}/${pdf.numPages}...`);
      }
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      // Preserve line breaks
      let lastY = -1;
      const pageText = textContent.items
        .map((item: any) => {
          const currentY = item.transform[5];
          const text = item.str;
          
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

    console.log(`Extracted ${fullText.length} characters of text`);
    console.log('Parsing questions from text...');
    const rawQuestions = extractQuestions(fullText);
    console.log(`Found ${rawQuestions.length} raw questions`);
    
    const questions = rawQuestions.map((raw, index) => transformToQuestion(raw, index));
    console.log(`Transformed ${questions.length} questions`);
    
    return questions;
  } catch (error) {
    console.error('Failed to parse PDF:', error);
    throw error;
  }
}

function extractQuestions(text: string): RawQuestion[] {
  const questions: RawQuestion[] = [];
  const lines = text.split('\n');
  
  console.log(`Parsing ${lines.length} lines of text...`);
  
  let currentQuestion: Partial<RawQuestion> | null = null;
  let currentSection: 'question' | 'options' | 'answer' | 'explanation' = 'question';
  let optionLetter = '';
  let questionCount = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Check for question start - matches "Topic X Question #Y" or "QUESTION Y"
    const questionMatch = line.match(/(?:Topic\s+\d+\s+)?(?:QUESTION|Question)\s*#?\s*(\d+)/i);
    if (questionMatch) {
      if (currentQuestion && currentQuestion.questionText) {
        questions.push(currentQuestion as RawQuestion);
      }
      
      questionCount++;
      if (questionCount <= 5 || questionCount % 100 === 0) {
        console.log(`Found question ${questionCount}: ${questionMatch[0]}`);
      }
      
      currentQuestion = {
        questionNumber: parseInt(questionMatch[1]),
        questionText: '',
        options: [],
        correctAnswer: '',
        explanation: '',
      };
      currentSection = 'question';
      continue;
    }
    
    if (!currentQuestion) continue;
    
    // Check for answer options - handles multiple spaces
    const optionMatch = line.match(/^([A-E])\.\s+(.+)/);
    if (optionMatch) {
      currentSection = 'options';
      optionLetter = optionMatch[1];
      currentQuestion.options!.push({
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
      if (currentSection === 'question' && !currentQuestion.options!.length) {
        currentQuestion.questionText += (currentQuestion.questionText ? ' ' : '') + line;
      } else if (currentSection === 'options' && optionLetter && currentQuestion.options!.length > 0) {
        const lastOption = currentQuestion.options![currentQuestion.options!.length - 1];
        lastOption.text += ' ' + line;
      } else if (currentSection === 'explanation') {
        currentQuestion.explanation += (currentQuestion.explanation ? ' ' : '') + line;
      }
    }
  }
  
  if (currentQuestion && currentQuestion.questionText) {
    questions.push(currentQuestion as RawQuestion);
  }

  console.log(`Extraction complete: ${questions.length} questions found`);
  
  // Log first question for debugging
  if (questions.length > 0) {
    console.log('Sample question:', {
      number: questions[0].questionNumber,
      text: questions[0].questionText.substring(0, 100) + '...',
      optionsCount: questions[0].options.length,
      hasAnswer: !!questions[0].correctAnswer,
    });
  }

  return questions;
}

function transformToQuestion(raw: RawQuestion, index: number): Question {
  const options: QuestionOption[] = raw.options.map((opt) => ({
    id: opt.letter,
    text: opt.text,
  }));

  const topics = extractTopics(raw.questionText + ' ' + raw.explanation);
  const referenceLinks = extractLinks(raw.explanation);

  return {
    id: `q-${raw.questionNumber}-${Date.now()}-${index}`,
    questionNumber: raw.questionNumber,
    questionText: raw.questionText.trim(),
    options,
    correctAnswer: raw.correctAnswer || 'A',
    explanation: raw.explanation.trim(),
    referenceLinks,
    topics: topics.length > 0 ? topics : ['General'],
    categoryIds: [],
    metadata: {
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  };
}

function extractTopics(text: string): string[] {
  const awsServices = [
    'IAM', 'S3', 'EC2', 'VPC', 'RDS', 'Lambda', 'CloudFormation', 'CloudWatch',
    'EBS', 'ELB', 'Auto Scaling', 'Route 53', 'CloudFront', 'DynamoDB',
    'SNS', 'SQS', 'Kinesis', 'Redshift', 'ElastiCache', 'ECS', 'EKS',
    'Elastic Beanstalk', 'API Gateway', 'Step Functions', 'SageMaker',
    'Glacier', 'Storage Gateway', 'Direct Connect', 'VPN', 'WAF', 'Shield',
    'KMS', 'Secrets Manager', 'Systems Manager', 'CloudTrail', 'Config',
    'Trusted Advisor', 'Organizations', 'Control Tower', 'Service Catalog',
    'Cost Explorer', 'Budgets', 'Billing', 'Security', 'Compliance',
    'Well-Architected', 'Support Plans', 'Aurora', 'Athena', 'Glue',
    'EMR', 'Data Pipeline', 'QuickSight', 'Cognito', 'Directory Service',
    'WorkSpaces', 'AppStream', 'Lightsail', 'Batch', 'Fargate'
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

function extractLinks(text: string): string[] {
  const urlPattern = /(https?:\/\/[^\s]+)/g;
  const matches = text.match(urlPattern);
  return matches || [];
}
