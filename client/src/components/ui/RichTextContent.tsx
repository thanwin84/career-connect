import DOMPurify from 'dompurify';

const ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'h2',
  'h3',
  'ul',
  'ol',
  'li',
  'blockquote',
  'code',
  'pre',
];

export const htmlToPlainText = (html?: string): string => {
  if (!html) return '';
  return DOMPurify.sanitize(html, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
    .replace(/\s+/g, ' ')
    .trim();
};

type Props = {
  html?: string;
  fallback?: string;
  className?: string;
};

export default function RichTextContent({
  html,
  fallback = 'No description provided.',
  className = '',
}: Props) {
  const plain = htmlToPlainText(html);
  if (!plain) {
    return <p className={`text-sm text-muted italic ${className}`}>{fallback}</p>;
  }

  const cleanHtml = DOMPurify.sanitize(html || '', {
    ALLOWED_TAGS,
    ALLOWED_ATTR: [],
  });

  return (
    <div
      className={`rich-text-content text-sm text-ink/90 leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  );
}
