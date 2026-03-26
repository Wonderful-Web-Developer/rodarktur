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
    to: process.env.ADMIN_EMAIL,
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

// Новые функции
exports.sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
  const mailOptions = {
    from: process.env.MAIL_FROM,
    to: email,
    subject: 'Подтверждение email на сайте РОДАРКТУР',
    html: `
      <h2>Здравствуйте!</h2>
      <p>Для завершения регистрации на сайте <strong>РОДАРКТУР</strong> подтвердите ваш email, перейдя по ссылке:</p>
      <p><a href="${verificationUrl}">${verificationUrl}</a></p>
      <p>Ссылка действительна в течение 24 часов.</p>
      <p>Если вы не регистрировались на нашем сайте, проигнорируйте это письмо.</p>
    `,
  };
  await transporter.sendMail(mailOptions);
};

exports.sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  const mailOptions = {
    from: process.env.MAIL_FROM,
    to: email,
    subject: 'Восстановление пароля на сайте РОДАРКТУР',
    html: `
      <h2>Здравствуйте!</h2>
      <p>Вы запросили сброс пароля на сайте <strong>РОДАРКТУР</strong>.</p>
      <p>Для установки нового пароля перейдите по ссылке:</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>Ссылка действительна в течение 1 часа.</p>
      <p>Если вы не запрашивали сброс пароля, проигнорируйте это письмо.</p>
    `,
  };
  await transporter.sendMail(mailOptions);
};