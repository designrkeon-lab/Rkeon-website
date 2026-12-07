import { useState } from 'react';
import { Eye } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F7F1F5] via-[#FAF8F9] to-[#FBF8F0] border border-[#E7DFE4] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#7A245E]/10 text-[#7A245E] mb-3">
          <Eye className="h-6 w-6" />
        </div>
        <p className="text-sm font-medium text-[#1D1B1E]">{fallbackLabel || alt}</p>
        <p className="mt-1 text-xs text-[#554F56]">R&apos;Keon Life Sciences</p>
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
