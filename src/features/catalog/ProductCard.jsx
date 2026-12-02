import React, { useState, useEffect } from 'react';
import { Star, ShoppingBag, Eye, Heart } from 'lucide-react';
import { getSavedFavorites, toggleFavorite } from './favoritesStorage';
import LazyImage from '../../components/LazyImage';
import { useTilt } from '../../hooks/useTilt';

export default function ProductCard({ product, onAddToCart, onQuickView, onNavigate, onToast }) {
  const tilt = useTilt({ maxTilt: 6, scale: 1.015 });
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const [isFav, setIsFav] = useState(() => getSavedFavorites().includes(product.id));
  const [isReflecting, setIsReflecting] = useState(false);

  useEffect(() => {
    let timeoutId;
    let cancelActive = false;

    const scheduleReflection = () => {
      // Random delay between 4s and 9s for an organic, unsynchronized cadence per card
      const delay = Math.floor(Math.random() * 5000) + 4000;
      timeoutId = setTimeout(() => {
        if (cancelActive) return;
        setIsReflecting(true);
        // Sweep duration is 1.5s
        setTimeout(() => {
          if (!cancelActive) {
            setIsReflecting(false);
            scheduleReflection();
          }
        }, 1500);
      }, delay);
    };

    // Stagger initial launch using a wide random offset between 0.3s and 6s
    const initialDelay = Math.floor(Math.random() * 5700) + 300;
    timeoutId = setTimeout(() => {
      if (!cancelActive) scheduleReflection();
    }, initialDelay);

    return () => {
      cancelActive = true;
      clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    const handleFavChange = () => {
      setIsFav(getSavedFavorites().includes(product.id));
    };
    window.addEventListener('item13_favorites_changed', handleFavChange);
    return () => window.removeEventListener('item13_favorites_changed', handleFavChange);
  }, [product.id]);

  const handleToggleFav = (e) => {
    e.stopPropagation();
    const { isFavorite } = toggleFavorite(product.id);
    setIsFav(isFavorite);
    if (onToast) {
      onToast(isFavorite ? `Added "${product.name}" to Customer Favorites!` : `Removed "${product.name}" from favorites`);
    }
  };

  const handleOpenDetail = () => {
    if (onNavigate) {
      onNavigate(`product-${product.id}`);
    } else if (onQuickView) {
      onQuickView(product);
    }
  };

  return (
    <div
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className={`catalog-card ${isReflecting ? 'has-reflection' : ''}`}
    >
      {/* Thumbnail + Badges */}
      <div className="catalog-card-image-wrapper">
        <LazyImage
          src={product.image}
          alt={product.name}
          className="catalog-card-img"
          fallbackSrc={
            product.fallbackImage ||
            'https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=600&auto=format&fit=crop&q=80'
          }
        />

        {product.badge && (
          <span className="catalog-card-badge">{product.badge}</span>
        )}

        {hasDiscount && (
          <span className="catalog-card-discount">
            -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
          </span>
        )}

        {/* Action Controls in Bottom Right: Favorite button directly above Quick View / Detail button */}
        <div className="catalog-card-actions-stack">
          <button
            type="button"
            className={`catalog-fav-btn ${isFav ? 'is-favorited' : ''}`}
            onClick={handleToggleFav}
            aria-label={isFav ? 'Remove from favorites' : 'Add to Customer Favorites'}
            title={isFav ? 'Saved in Customer Favorites' : 'Add to Customer Favorites'}
          >
            <Heart size={15} fill={isFav ? 'currentColor' : 'none'} />
          </button>

          <a
            href={`/products/${product.id}`}
            className="catalog-quickview-btn"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate(`product-${product.id}`);
              } else if (onQuickView) {
                e.preventDefault();
                onQuickView(product);
              }
            }}
            aria-label="View product details"
            title="View details & customize"
            style={{ display: 'grid', placeItems: 'center', textDecoration: 'none', color: 'inherit' }}
          >
            <Eye size={16} />
          </a>
        </div>
      </div>

      {/* Body Details */}
      <div className="catalog-card-body">
        <div className="catalog-card-meta">
          <div className="catalog-card-rating">
            <Star size={13} fill="#f4b627" color="#f4b627" />
            <span>{product.rating}</span>
            <span className="rating-count">({product.reviewsCount})</span>
          </div>

          {product.tags && product.tags[0] && (
            <span className="catalog-card-tag">{product.tags[0]}</span>
          )}
        </div>

        <h3 className="catalog-card-title">
          <a
            href={`/products/${product.id}`}
            onClick={(e) => {
              e.preventDefault();
              handleOpenDetail();
            }}
            style={{ color: 'inherit', textDecoration: 'none' }}
          >
            {product.name}
          </a>
        </h3>

        <p className="catalog-card-desc">{product.description}</p>

        {/* Pricing + Add to Bag */}
        <div className="catalog-card-footer">
          <div className="catalog-price-group">
            <span className="catalog-currency">GH₵</span>
            <span className="catalog-price-val">{product.price.toFixed(2)}</span>
            {hasDiscount && (
              <span className="catalog-price-original">
                GH₵{product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <button
            className="catalog-add-btn"
            onClick={() => onAddToCart && onAddToCart(product)}
            aria-label={`Add ${product.name} to Bag`}
          >
            <ShoppingBag size={15} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}

