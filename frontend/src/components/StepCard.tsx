import { cardClassName } from "@/components/styles";

interface StepCardProps {
  step: number;
  title: string;
  children: React.ReactNode;
}

export function StepCard({ step, title, children }: StepCardProps) {
  return (
    <section className={`${cardClassName} p-5 sm:p-8`}>
      <h2 className="flex items-center gap-3 font-display text-xl font-semibold text-ink sm:text-2xl">
        <span
          aria-hidden="true"
          className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-forest font-sans text-[15px] font-bold text-cream"
        >
          {step}
        </span>
        {title}
      </h2>

      <div className="mt-6">{children}</div>
    </section>
  );
}
