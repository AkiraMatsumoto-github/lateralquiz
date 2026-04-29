import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { EngineProvider } from './contexts/EngineContext';
import GlobalLoadingBar from './components/GlobalLoadingBar';
import LoginPage from './pages/LoginPage';
import ProloguePage from './pages/ProloguePage';
import HomePage from './pages/HomePage';
import QuizPage from './pages/QuizPage';
import ResultPage from './pages/ResultPage';
import SettingsPage from './pages/SettingsPage';

const router = createBrowserRouter([
  { path: '/',              element: <LoginPage /> },
  { path: '/prologue',      element: <ProloguePage /> },
  { path: '/home',          element: <HomePage /> },
  { path: '/quiz/:quizId',  element: <QuizPage /> },
  { path: '/result/:quizId',element: <ResultPage /> },
  { path: '/settings',      element: <SettingsPage /> },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <EngineProvider>
      <RouterProvider router={router} />
      <GlobalLoadingBar />
    </EngineProvider>
  </StrictMode>,
);
