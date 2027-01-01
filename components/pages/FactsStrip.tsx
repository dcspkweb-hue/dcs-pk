export interface Fact {
  label: string;
  value: string;
}

/** Sand strip under the hero. Only facts that exist in the page's own content are passed in. */
export default function FactsStrip({ facts, className }: { facts: Fact[]; className?: string }) {
  if (!facts.length) return null;
  return (
    <div style={{ background: '#FFE9C7' }}>
      <dl className={`w gl${className ? ` ${className}` : ''}`}>
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
