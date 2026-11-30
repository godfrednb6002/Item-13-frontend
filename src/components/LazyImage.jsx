import { useState, useEffect } from 'react';
import '../styles/components/lazy-image.css';

/**
 * LazyImage component with intersection observer lazy loading and an animated skeleton shimmer placeholder.
 * Shows the shimmer skeleton until the image is fully downloaded and rendered, with a smooth fade-in.
 */
export default function LazyImage({
  src,
  alt = '',
  className = '',
  wrapperClassName = '',
  fallbackSrc = '/bistro-popcorn.jpg',
  aspectRatio,
  onClick,
  style = {},
  ...props
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
    setIsLoaded(false);
    setError(false);
  }, [src]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    if (!error && fallbackSrc && currentSrc !== fallbackSrc) {
      setError(true);
      setCurrentSrc(fallbackSrc);
    } else {
      setIsLoaded(true);
    }
  };

  return (
    <div
      className={`lazy-image-container ${wrapperClassName} ${isLoaded ? 'is-loaded' : 'is-loading'}`}
      style={{
        ...(aspectRatio ? { aspectRatio } : {}),
        ...style
      }}
      onClick={onClick}
    >
      {/* Skeleton Shimmer Loading Placeholder */}
      {!isLoaded && (
        <div className="lazy-image-skeleton skeleton-shimmer" aria-hidden="true" />
      )}

      {/* Target Image */}
      <img
        src={currentSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
        className={`lazy-image-img ${className} ${isLoaded ? 'is-loaded' : 'is-hidden'}`}
        {...props}
      />
    </div>
  );
}
