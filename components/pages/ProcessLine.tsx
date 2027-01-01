import type React from 'react';

export interface Step {
  title: string;
  text: string;
}

export const DELIVERY_STEPS: Step[] = [
  { title: 'Discover', text: 'We audit your goals, systems and risks to define a clear scope.' },
  { title: 'Design', text: 'Architecture, UX and security blueprints approved before a line of code.' },
  { title: 'Build & Secure', text: 'Agile sprints with zero-trust practices and continuous testing.' },
  { title: 'Launch & Support', text: 'Deployment, monitoring and ongoing support as you scale.' },
];

/** Dark band with a gold line joining numbered steps */
export default function ProcessLine({
  title = 'A proven 4-step delivery process',
  steps = DELIVERY_STEPS,
  style,
  className = '',
}: {
  title?: string;
  steps?: Step[];
  style?: React.CSSProperties;
  className?: string;
}) {
  return (
    <section className={`proc ${className}`.trim()} style={style}>
      <div className="w">
        <h2 className="h2">{title}</h2>
        <ol className="steps">
          {steps.map((s) => (
            <li key={s.title}>
              <b>{s.title}</b>
              {s.text}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
