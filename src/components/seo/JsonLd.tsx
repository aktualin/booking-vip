/**
 * Renders structured data as a JSON-LD script tag. Server component only —
 * the payload is serialised at render time, so it must be plain data.
 */
export default function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
