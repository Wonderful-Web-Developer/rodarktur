import React from 'react';
import { FaStar } from 'react-icons/fa';

const ReviewItem = ({ review }) => {
  const date = new Date(review.created_at).toLocaleDateString();
  return (
    <div className="border-b py-4">
      <div className="flex items-center justify-between mb-2">
        <div className="font-semibold">
          {review.first_name} {review.last_name}
        </div>
        <div className="text-sm text-gray-500">{date}</div>
      </div>
      <div className="flex items-center mb-2">
        {[...Array(5)].map((_, i) => (
          <FaStar key={i} className={i < review.rating ? 'text-yellow-400' : 'text-gray-300'} />
        ))}
      </div>
      <p className="text-gray-700">{review.comment}</p>
    </div>
  );
};

export default ReviewItem;