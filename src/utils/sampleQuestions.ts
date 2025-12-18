import { Question } from '../types';

// Sample questions for testing/demo purposes
export const sampleQuestions: Question[] = [
  {
    id: 'q-sample-1',
    questionNumber: 1,
    questionText: 'Which AWS service provides object storage through a web service interface?',
    options: [
      { id: 'A', text: 'Amazon EBS' },
      { id: 'B', text: 'Amazon S3' },
      { id: 'C', text: 'Amazon EFS' },
      { id: 'D', text: 'Amazon Glacier' },
    ],
    correctAnswer: 'B',
    explanation: 'Amazon S3 (Simple Storage Service) is an object storage service that offers industry-leading scalability, data availability, security, and performance.',
    referenceLinks: ['https://aws.amazon.com/s3/'],
    topics: ['S3', 'Storage'],
    categoryIds: [],
    metadata: {
      difficulty: 'easy',
      awsService: 'S3',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  {
    id: 'q-sample-2',
    questionNumber: 2,
    questionText: 'What is the AWS service that enables you to manage access to AWS services and resources securely?',
    options: [
      { id: 'A', text: 'Amazon VPC' },
      { id: 'B', text: 'AWS IAM' },
      { id: 'C', text: 'AWS CloudTrail' },
      { id: 'D', text: 'Amazon CloudWatch' },
    ],
    correctAnswer: 'B',
    explanation: 'AWS Identity and Access Management (IAM) enables you to manage access to AWS services and resources securely. Using IAM, you can create and manage AWS users and groups, and use permissions to allow and deny their access to AWS resources.',
    referenceLinks: ['https://aws.amazon.com/iam/'],
    topics: ['IAM', 'Security'],
    categoryIds: [],
    metadata: {
      difficulty: 'easy',
      awsService: 'IAM',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
];
