import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from 'react-router-dom';

import DashboardRoutes from './routes/DashbooardRoutes';
import HomeRoutes from './routes/HomeRoutes';
import AuthBroadcast from './auth/AuthBroadCast';
import Test from './components/Test';
import PostJobsRoutes from './routes/PostJobsRoutes';
import ResumeBuilderRoutes from './routes/ResumeBuilderRoutes';
import NotFound from './pages/NotFound';
import VerifyEmail from './pages/VerifyEmail';
import { useNotification } from './app/notifications/hooks/useNotification';

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {HomeRoutes}
      {DashboardRoutes}
      {PostJobsRoutes}
      {ResumeBuilderRoutes}
      <Route path='/email-verify' element={<VerifyEmail />} />
      <Route path='/test' element={<Test />} />
      <Route path='*' element={<NotFound />} />
    </>
  )
);

function App() {
  useNotification();

  return (
    <>
      <RouterProvider router={router} />
      <AuthBroadcast />
    </>
  );
}

export default App;
