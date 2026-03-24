export const ORDER_STATUSES = {
  pending: 'Ожидает',
  processing: 'В обработке',
  shipped: 'Отправлен',
  delivered: 'Доставлен',
  cancelled: 'Отменён',
};

export const PAYMENT_STATUSES = {
  pending: 'Ожидает оплаты',
  paid: 'Оплачен',
  failed: 'Ошибка оплаты',
  refunded: 'Возврат',
};

export const DELIVERY_METHODS = {
  pickup: 'Самовывоз',
  courier: 'Курьер',
  russian_post: 'Почта России / СДЭК',
};

export const PAYMENT_METHODS = {
  card: 'Банковская карта',
  sbp: 'СБП',
  cash: 'Наличными при получении',
};

export const STATUS_COLORS = {
  pending: 'text-yellow-600',
  processing: 'text-blue-600',
  shipped: 'text-purple-600',
  delivered: 'text-green-600',
  cancelled: 'text-red-600',
};