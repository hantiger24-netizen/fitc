import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number; // 1-5
  label: string;
}

export const StarRating: React.FC<StarRatingProps> = ({ rating, label }) => {
  return (
    <div className="flex flex-col space-y-1">
      <span className="text-sm font-medium text-gray-600">{label}</span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star} 
            size={18} 
            className={`${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-100 text-gray-200'}`} 
          />
        ))}
      </div>
    </div>
  );
};