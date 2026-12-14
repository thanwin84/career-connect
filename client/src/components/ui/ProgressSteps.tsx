import { FiCheck } from 'react-icons/fi';

type Props = {
  totalSteps: number;
  currentStep: number;
  stepTitles: string[];
  className?: string;
};

export default function ProgressSteps({
  totalSteps,
  currentStep,
  stepTitles,
  className = '',
}: Props) {
  const safeTotal = Math.max(totalSteps, stepTitles.length, 1);
  const clampedStep = Math.min(Math.max(currentStep, 0), safeTotal - 1);
  const progressRatio = safeTotal > 1 ? clampedStep / (safeTotal - 1) : 1;

  return (
    <div
      className={`w-full space-y-5 ${className}`}
      aria-label="Registration progress"
    >
      {/* Top Counter + Active Step Label */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-muted">
          {clampedStep + 1 === safeTotal
            ? `Final step (${safeTotal} of ${safeTotal})`
            : `Step ${clampedStep + 1} of ${safeTotal}`}
        </span>
        <span className="font-display font-semibold text-primary">
          {stepTitles[clampedStep]}
        </span>
      </div>

      {/* Connected Gradient Nodes */}
      <div className="relative">
        {/* Track Background */}
        <div
          aria-hidden="true"
          className="absolute top-4 left-7 right-7 h-0.5 rounded-full bg-border"
        />

        {/* Animated Gradient Fill Track */}
        <div
          aria-hidden="true"
          className="absolute top-4 left-7 h-0.5 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 transition-all duration-300 ease-out"
          style={{ width: `calc((100% - 3.5rem) * ${progressRatio})` }}
        />

        {/* Step Nodes */}
        <ol className="relative flex items-start justify-between">
          {stepTitles.map((stepTitle, index) => {
            const isCompleted = index < clampedStep;
            const isActive = index === clampedStep;

            return (
              <li
                key={stepTitle}
                aria-current={isActive ? 'step' : undefined}
                className="flex flex-col items-center gap-2 text-center w-24 sm:w-28"
              >
                {isCompleted ? (
                  <span className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/25 transition-all duration-300">
                    <FiCheck className="w-4 h-4 stroke-[2.75]" />
                  </span>
                ) : isActive ? (
                  <span className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 text-white text-xs font-bold flex items-center justify-center shadow-md shadow-blue-600/30 ring-4 ring-blue-500/20 transition-all duration-300">
                    {index + 1}
                  </span>
                ) : (
                  <span className="w-8 h-8 rounded-full bg-surface border-2 border-border text-muted text-xs font-semibold flex items-center justify-center transition-all duration-300">
                    {index + 1}
                  </span>
                )}

                <span
                  className={`text-xs leading-tight transition-colors duration-200 ${
                    isActive
                      ? 'font-display font-bold text-ink'
                      : isCompleted
                        ? 'font-semibold text-primary-ink'
                        : 'font-medium text-muted'
                  }`}
                >
                  {stepTitle}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
