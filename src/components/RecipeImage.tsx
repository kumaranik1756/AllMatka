import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface RecipeImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  priority?: boolean;
}

export function RecipeImage({
  src,
  alt,
  className = '',
  aspectClassName = 'aspect-[4/3]',
  priority = false,
}: RecipeImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-[#EFEAE0] ${aspectClassName} ${className}`}
    >
      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EFEAE0] to-[#E5DFD3] text-[#5C615C] p-4 text-center">
          <UtensilsCrossed className="w-7 h-7 text-[#1F5E3B]/55 mb-2" strokeWidth={1.6} />
          <span className="text-xs font-medium line-clamp-2 text-[#1E211E]/75">{alt}</span>
        </div>
      )}
    </div>
  );
}
