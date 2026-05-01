import { useParams, Navigate } from 'react-router-dom';
import QuizApp from '../components/App';
import { mockQuizzes } from '../lib/mockData';

export default function QuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  if (!quizId || !mockQuizzes.find(q => q.id === quizId)) {
    return <Navigate to="/home" replace />;
  }
  return <QuizApp quizId={quizId} />;
}
