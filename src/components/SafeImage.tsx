import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Clinic Image',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-white to-teal-50 border border-sky-100 text-slate-600 p-6 text-center ${className}`}
      >
        <ImageOff className="w-8 h-8 text-teal-700/70 mb-2" aria-hidden="true" />
        <p className="text-sm font-medium text-slate-800">{fallbackTitle}</p>
        <p className="text-xs text-slate-500 mt-1">
          Clinic photograph pending administrator upload
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
