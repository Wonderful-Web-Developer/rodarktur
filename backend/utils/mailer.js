const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

exports.sendOrderConfirmation = async (order, userEmail) => {
  const mailOptions = {
    from: process.env.MAIL_FROM,
    to: userEmail,
    subject: `Заказ №${order.id} оформлен`,
    html: `
      <h2>Здравствуйте, ${order.first_name || 'пользователь'}!</h2>
      <p>Ваш заказ №${order.id} оформлен.</p>
      <p>Сумма заказа: ${order.total} ₽</p>
      <p>Статус: ${order.status}</p>
      <p>Состав заказа:</p>
      <ul>
        ${order.items.map(item => `<li>${item.name} - ${item.quantity} шт. x ${item.price} ₽</li>`).join('')}
      </ul>
      <p>Мы свяжемся с вами для уточнения деталей.</p>
    `,
  };
  try {
    await transporter.sendMail(mailOptions);
    console.log(`Письмо клиенту ${userEmail} отправлено`);
  } catch (err) {
    console.error('Ошибка отправки письма клиенту:', err);
  }
};

exports.sendOrderNotificationToAdmin = async (order, userEmail) => {
  const mailOptions = {
    from: process.env.MAIL_FROM,
    to: process.env.SMTP_USER, // все письма для администратора идут на тот же ящик
    subject: `Новый заказ №${order.id}`,
    html: `
      <h2>Новый заказ!</h2>
      <p>Заказ №${order.id} от пользователя ${userEmail}</p>
      <p>Сумма: ${order.total} ₽</p>
      <p>Способ доставки: ${order.delivery_method}</p>
      <p>Адрес доставки: ${order.delivery_address || 'самовывоз'}</p>
      <p>Способ оплаты: ${order.payment_method}</p>
      <p>Статус оплаты: ${order.payment_status}</p>
      <p>Комментарий: ${order.comment || 'нет'}</p>
      <p>Состав заказа:</p>
      <ul>
        ${order.items.map(item => `<li>${item.name} - ${item.quantity} шт. x ${item.price} ₽</li>`).join('')}
      </ul>
    `,
  };
  try {
    await transporter.sendMail(mailOptions);
    console.log(`Письмо администратору отправлено`);
  } catch (err) {
    console.error('Ошибка отправки письма администратору:', err);
  }
};