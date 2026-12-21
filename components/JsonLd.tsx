import React from 'react';

/** Renders one or more schema.org objects as JSON-LD. Null entries are skipped. */
export default function JsonLd({ data }: { data: object | null | Array<object | null> }) {
  const items = (Array.isArray(data) ? data : [data]).filter(Boolean) as object[];
  if (items.length === 0) return null;
  return (
    <>
      {items.map((item, i) => (
        <script
          key={i}
          type="application/ld+json"
          // "<" is escaped so text from the database can never close the script tag
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, '\\u003c') }}
        />
      ))}
    </>
  );
}
