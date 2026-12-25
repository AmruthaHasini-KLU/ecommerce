import { Star } from 'lucide-react';

export function StarRating({ rating = 0, reviewCount, showValue = true, size = 14 }) {
  const rounded = Math.round(rating * 2) / 2;
  return (
    <span className="star-rating" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((index) => {
        const filled = index <= Math.floor(rounded);
        const partial = !filled && index - 0.5 === rounded;
        return (
          <Star
            key={index}
            size={size}
            fill={filled || partial ? '#F59E0B' : 'none'}
            color={filled || partial ? '#F59E0B' : '#CBD5E1'}
          />
        );
      })}
      {showValue && <span className="star-rating-value">{Number(rating).toFixed(1)}</span>}
      {typeof reviewCount === 'number' && (
        <span className="star-rating-count">({reviewCount})</span>
      )}
    </span>
  );
}
