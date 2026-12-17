import { RenderableResume } from '@/features/resumes/utils/resumeHelpers';
import TraditionalBdTemplate from './TraditionalBdTemplate';
import ModernProTemplate from './ModernProTemplate';
import AtsFriendlyTemplate from './AtsFriendlyTemplate';

type Props = {
  resume: RenderableResume;
};

export default function ResumeTemplateRenderer({ resume }: Props) {
  const renderTemplate = () => {
    switch (resume.templateId) {
      case 'modern_pro':
        return <ModernProTemplate resume={resume} />;
      case 'ats_friendly':
        return <AtsFriendlyTemplate resume={resume} />;
      case 'traditional_bd':
      default:
        return <TraditionalBdTemplate resume={resume} />;
    }
  };

  return <div className="resume-sheet">{renderTemplate()}</div>;
}
