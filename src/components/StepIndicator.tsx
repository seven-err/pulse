interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-0 w-full">
      {steps.map((step, i) => {
        const done = i < currentStep;
        const active = i === currentStep;
        return (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-all duration-300 ${
                  done
                    ? "bg-rose-500 text-white"
                    : active
                    ? "bg-rose-50 border-2 border-rose-400 text-rose-500"
                    : "bg-stone-100 text-stone-400"
                }`}
              >
                {done ? "✓" : i + 1}
              </div>
              <span
                className={`text-[10px] whitespace-nowrap ${
                  active ? "text-rose-500" : done ? "text-stone-500" : "text-stone-300"
                }`}
              >
                {step}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 mb-4 mx-1 transition-all duration-300 ${
                  i < currentStep ? "bg-rose-300" : "bg-stone-100"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
