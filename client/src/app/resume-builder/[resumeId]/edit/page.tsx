import ProtectedRoute from '@/routes/ProtectedRoute';
import ResumeEditor from '@/features/resumes/pages/ResumeEditor';

export default function ResumeEditorPage() {
  return (
    <ProtectedRoute>
      <ResumeEditor />
    </ProtectedRoute>
  );
}
