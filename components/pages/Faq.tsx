import type React from 'react';

export interface FaqEntry {
  question: string;
  answer: string;
}

/** Questions as <details>; the first is open. Answers stay in the HTML. */
export default function Faq({
  items,
  title = 'Frequently asked questions',
  style,
}: {
  items: FaqEntry[];
  title?: string;
  style?: React.CSSProperties;
}) {
  if (!items.length) return null;
  return (
    <section className="w faq fq" style={style}>
      <h2 className="h2">{title}</h2>
      <div>
        {items.map((f, i) => (
          <details key={i} open={i === 0}>
            <summary>
              <h3>{f.question}</h3>
            </summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
