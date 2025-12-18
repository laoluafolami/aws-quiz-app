import { useState, useEffect } from 'react';
import { QuizProvider } from './contexts/QuizContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { Question } from './types';
import { questionRepository } from './services/QuestionRepository';
import { pdfParser } from './services/PDFParser';
import { parseAWSPDF } from './utils/parseAWSPDF';
import PDFUploader from './components/PDFUploader';
import QuizInterface from './components/QuizInterface';
import ThemeToggle from './components/ThemeToggle';

function App() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showUploader, setShowUploader] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      console.log('Starting to load questions...');
      // First try to load from storage
      let allQuestions = await questionRepository.getAllQuestions();
      console.log(`Found ${allQuestions.length} questions in storage`);
      
      // If no questions in storage, try to load from public PDF
      if (allQuestions.length === 0) {
        console.log('No questions in storage, loading from PDF...');
        setError('Parsing PDF, this may take a minute...');
        
        allQuestions = await parseAWSPDF('/questions.pdf');
        console.log(`Parsed ${allQuestions.length} questions from PDF`);
        
        if (allQuestions.length > 0) {
          console.log('Saving questions to storage...');
          await questionRepository.saveQuestions(allQuestions);
          console.log('Questions saved successfully');
          setError(null);
        } else {
          setError('No questions found in PDF. Please upload a PDF manually.');
        }
      }
      
      setQuestions(allQuestions);
      console.log('Questions loaded successfully');
    } catch (err) {
      console.error('Failed to load questions:', err);
      setError(`Failed to load questions: ${err instanceof Error ? err.message : 'Unknown error'}. You can upload a PDF manually.`);
    } finally {
      setLoading(false);
    }
  };

  const handlePDFUpload = async (file: File) => {
    console.log('Starting PDF upload...', file.name, file.size);
    setLoading(true);
    setError(null);
    try {
      console.log('Parsing uploaded PDF...');
      const result = await pdfParser.parseQuestions(file);
      console.log(`Parsed ${result.questions.length} questions, ${result.errors.length} errors`);
      
      if (result.questions.length === 0) {
        setError('No questions found in the PDF. Please check the file format.');
        setLoading(false);
        return;
      }
      
      console.log('Saving questions to storage...');
      await questionRepository.saveQuestions(result.questions);
      console.log('Questions saved successfully');
      
      setQuestions(result.questions);
      setShowUploader(false);
      
      if (result.errors.length > 0) {
        console.warn(`Parsed with ${result.errors.length} errors:`, result.errors);
        setError(`Successfully loaded ${result.questions.length} questions (${result.errors.length} questions had errors)`);
      }
    } catch (err) {
      console.error('Failed to parse PDF:', err);
      setError(err instanceof Error ? err.message : 'Failed to parse PDF');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <div className="text-xl text-gray-700 dark:text-gray-300">Loading AWS Quiz Questions...</div>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <QuizProvider>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 dark:from-gray-950 dark:via-blue-950/20 dark:to-indigo-950/20 transition-colors">
          {/* Background decoration */}
          <div className="fixed inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400/10 dark:bg-blue-600/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-400/10 dark:bg-indigo-600/10 rounded-full blur-3xl"></div>
          </div>
          
          <div className="relative z-10">
            <ThemeToggle />
            
            {error && (
              <div className="max-w-4xl mx-auto mt-4 px-4">
                <div className="glass rounded-xl p-4 border-l-4 border-yellow-500">
                  <p className="text-gray-800 dark:text-gray-200">{error}</p>
                  <button
                    onClick={() => setShowUploader(true)}
                    className="mt-2 text-blue-600 dark:text-blue-400 hover:underline font-medium"
                  >
                    Upload PDF manually
                  </button>
                </div>
              </div>
            )}

            {(questions.length === 0 || showUploader) ? (
              <PDFUploader onUpload={handlePDFUpload} />
            ) : (
              <QuizInterface questions={questions} />
            )}
          </div>
        </div>
      </QuizProvider>
    </ThemeProvider>
  );
}

export default App;
