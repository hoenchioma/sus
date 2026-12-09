import { Button, Screen } from './ui';
import './RuleSlides.css';

export interface RuleSlide {
  eyebrow: string;
  title: string;
  description: string;
  steps: { icon: string; label: string; detail: string }[];
  takeaway: string;
}

export function RuleSlides({ game, slides, index, host, onNavigate }: {
  game: string; slides: RuleSlide[]; index: number; host: boolean;
  onNavigate?: (index: number | null) => void;
}) {
  const slide = slides[index];
  if (!slide) return null;
  return <Screen className="max-w-5xl justify-center">
    <div className="mb-5 flex items-center justify-between gap-3 text-sm font-bold text-mist">
      <span>{game} / How to play</span><span>{index + 1} / {slides.length}</span>
    </div>
    <div className="mb-7 flex gap-2" aria-label={`Slide ${index + 1} of ${slides.length}`}>
      {slides.map((_, i) => <div key={i} className={`h-2 flex-1 rounded-full transition-colors duration-500 ${i <= index ? 'bg-sky' : 'bg-night-700'}`} />)}
    </div>
    <section key={index} className="rule-slide rounded-3xl bg-night-800 p-6 ring-1 ring-white/10 sm:p-10" aria-live="polite">
      <p className="text-sm font-black uppercase tracking-widest text-sky">{slide.eyebrow}</p>
      <h1 className="mt-3 text-3xl font-black leading-tight sm:text-5xl">{slide.title}</h1>
      <p className="mt-5 max-w-3xl text-lg text-mist sm:text-2xl">{slide.description}</p>
      <div className="mt-8 grid gap-3 md:grid-cols-3">
        {slide.steps.map((step, i) => <div key={step.label} className="rule-step relative rounded-2xl bg-night-700 p-5"
          style={{ animationDelay: `${i * 140}ms` }}>
          <div className="rule-icon mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky/15 text-4xl" aria-hidden="true">{step.icon}</div>
          <h2 className="text-lg font-black">{step.label}</h2>
          <p className="mt-2 text-sm text-mist sm:text-base">{step.detail}</p>
          {i < slide.steps.length - 1 && <span className="rule-arrow absolute -right-4 top-1/2 z-10 hidden text-3xl text-sky md:block" aria-hidden="true">&rsaquo;</span>}
        </div>)}
      </div>
      <p className="mt-7 rounded-2xl bg-sky/10 p-4 font-semibold text-sky">{slide.takeaway}</p>
    </section>
    {host && onNavigate ? <nav className="mt-7 flex flex-wrap justify-between gap-3" aria-label="Rules slides">
      <Button tone="ghost" onClick={() => onNavigate(null)}>Close</Button>
      <div className="flex gap-3">
        <Button tone="ghost" disabled={index === 0} onClick={() => onNavigate(index - 1)}>Previous</Button>
        <Button onClick={() => onNavigate(index === slides.length - 1 ? null : index + 1)}>
          {index === slides.length - 1 ? 'Finish' : 'Next'}</Button>
      </div>
    </nav> : <p className="mt-7 text-center text-mist">The host controls these slides.</p>}
  </Screen>;
}

