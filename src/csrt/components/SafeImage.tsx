import { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

export function SafeImage({ src, alt, className = '', loading = 'lazy' }: {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  if (failed) {
    return (
      <span className={`safe-image-fallback ${className}`} role="img" aria-label={`${alt} — illustration indisponible`}>
        <ImageIcon aria-hidden="true" />
      </span>
    );
  }

  return <img src={src} alt={alt} className={className} loading={loading} decoding="async" onError={() => setFailed(true)} />;
}
