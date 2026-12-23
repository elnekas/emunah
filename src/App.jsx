import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import StudyPortal from './pages/StudyPortal';
import TorahLexicon from './pages/TorahLexicon';
import Courses from './pages/Courses';
import Curriculum from './pages/Curriculum';
import Lesson from './pages/Lesson';
import EditorDashboard from './pages/editor/EditorDashboard';
import EditorLessons from './pages/editor/EditorLessons';
import EditorLessonWorkspace from './pages/editor/EditorLessonWorkspace';
import EditorReview from './pages/editor/EditorReview';
import EditorVersions from './pages/editor/EditorVersions';
import EditorImport from './pages/editor/EditorImport';
import EditorAgent from './pages/editor/EditorAgent';
import EditorLayout from './components/editor/EditorLayout';
import ProtectedRoute from '@/components/ProtectedRoute';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Mfa from '@/pages/Mfa';
import OlamKatanDialogue from '@/pages/OlamKatanDialogue';
// Add page imports here

function HomeEntry(){const {search}=useLocation();return new URLSearchParams(search).has('view')?<Home/>:<StudyPortal/>;}

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const location = useLocation();
  const authPage = ['/login', '/register', '/forgot-password', '/reset-password', '/mfa'].includes(location.pathname);

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError && !authPage) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<Mfa />} />
      <Route path="/" element={<HomeEntry />} />
      <Route path="/emunah" element={<Home />} />
      <Route path="/lexicon" element={<TorahLexicon />} />
      <Route path="/glossary" element={<TorahLexicon />} />
      <Route path="/curriculum" element={<Curriculum />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/courses/:courseId" element={<Courses />} />
      <Route path="/courses/:courseId/:lessonId" element={<Courses />} />
      <Route path="/lesson/:lessonKey" element={<Lesson />} />
      <Route path="/olam-katan-dialogue" element={<OlamKatanDialogue />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to={`/login?returnTo=${encodeURIComponent(location.pathname + location.search)}`} replace />} />}>
        <Route element={<EditorLayout />}>
          <Route path="/editor" element={<EditorDashboard />} />
          <Route path="/editor/lessons" element={<EditorLessons />} />
          <Route path="/editor/lessons/:lessonKey" element={<EditorLessonWorkspace />} />
          <Route path="/editor/review" element={<EditorReview />} />
          <Route path="/editor/versions" element={<EditorVersions />} />
          <Route path="/editor/import" element={<EditorImport />} />
          <Route path="/editor/agent" element={<EditorAgent />} />
          <Route path="/editor/agent/:conversationId" element={<EditorAgent />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App