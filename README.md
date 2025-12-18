# AWS Quiz Application

A comprehensive quiz application for AWS Cloud Practitioner certification exam preparation. Built with React, TypeScript, and Tailwind CSS.

## Features

- 📚 **811 AWS Exam Questions** - Automatically loaded from PDF
- 🎯 **Multiple Quiz Modes**
  - Practice Mode: Immediate feedback after each question
  - Exam Mode: Simulated exam with feedback at the end
  - Review Mode: Focus on incorrect answers and bookmarked questions
- 🔍 **Advanced Filtering**
  - Filter by AWS topics/services
  - Search questions by keywords
  - Bookmark questions for later review
- 📊 **Analytics Dashboard**
  - Track overall performance
  - Topic-wise statistics
  - Identify weak areas
- 🎨 **Modern UI**
  - Light and dark themes
  - Responsive design
  - Smooth animations
- 💾 **Persistent Storage**
  - Progress saved automatically
  - Resume sessions anytime
  - IndexedDB for questions
  - LocalStorage for preferences

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Place your AWS questions PDF in the `public` folder as `questions.pdf`

### Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## Deployment

### Netlify

The application is configured for Netlify deployment:

1. Connect your repository to Netlify
2. Build command: `npm run build`
3. Publish directory: `dist`
4. The `netlify.toml` file is already configured

Or deploy manually:
```bash
npm run build
netlify deploy --prod --dir=dist
```

## Usage

### Starting a Quiz

1. Select a quiz mode (Practice, Exam, or Review)
2. Apply filters if desired (topics, search, bookmarks)
3. Click "Start Quiz" or "All Questions" for the full set

### During the Quiz

- Select an answer and click "Submit Answer"
- Navigate using Previous/Next buttons
- Bookmark questions for later review
- View your score and progress in real-time

### After Completion

- View detailed summary with accuracy and time spent
- Start a new quiz or review incorrect answers

## Project Structure

```
aws-quiz-app/
├── public/
│   └── questions.pdf          # AWS questions PDF
├── src/
│   ├── components/            # React components
│   │   ├── QuizInterface.tsx
│   │   ├── QuestionDisplay.tsx
│   │   ├── FilterPanel.tsx
│   │   ├── QuizModeSelector.tsx
│   │   ├── CompletionSummary.tsx
│   │   ├── PDFUploader.tsx
│   │   └── ThemeToggle.tsx
│   ├── contexts/              # React contexts
│   │   ├── QuizContext.tsx
│   │   └── ThemeContext.tsx
│   ├── services/              # Business logic
│   │   ├── PDFParser.ts
│   │   ├── QuestionRepository.ts
│   │   ├── QuizEngine.ts
│   │   ├── FilterManager.ts
│   │   ├── BookmarkManager.ts
│   │   ├── CategoryManager.ts
│   │   ├── SessionManager.ts
│   │   ├── AnalyticsEngine.ts
│   │   ├── ThemeManager.ts
│   │   └── StorageManager.ts
│   ├── types/                 # TypeScript types
│   │   └── index.ts
│   ├── utils/                 # Utility functions
│   │   └── parseAWSPDF.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── netlify.toml               # Netlify configuration
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Technologies Used

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **IndexedDB** - Client-side database
- **PDF.js** - PDF parsing
- **Vitest** - Testing framework
- **fast-check** - Property-based testing

## Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Run tests with UI:
```bash
npm run test:ui
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

This project is for educational purposes.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
