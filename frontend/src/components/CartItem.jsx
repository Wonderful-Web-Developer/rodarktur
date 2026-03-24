import React from 'react';
import { FaTrash } from 'react-icons/fa';

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const image = item.images && item.images.length > 0 ? item.images[0] : '/placeholder.jpg';

  const handleQuantityChange = (e) => {
    const newQuantity = parseInt(e.target.value);
    if (newQuantity > 0 && newQuantity <= item.stock) {
      onUpdateQuantity(newQuantity);
    }
  };

  return (
    <div className="flex items-center border-b py-4">
      <img src={image} alt={item.name} className="w-20 h-20 object-cover rounded" />
      <div className="flex-1 ml-4">
        <h3 className="font-semibold">{item.name}</h3>
        <div className="text-gray-600">{item.price} ₽</div>
      </div>
      <div className="flex items-center space-x-2">
        <input
          type="number"
          min="1"
          max={item.stock}
          value={item.quantity}
          onChange={handleQuantityChange}
          className="w-16 border rounded px-2 py-1 text-center"
        />
        <button onClick={onRemove} className="text-red-600 hover:text-red-800">
          <FaTrash />
        </button>
      </div>
      <div className="ml-4 font-semibold w-24 text-right">
        {item.price * item.quantity} ₽
      </div>
    </div>
  );
};

export default CartItem;