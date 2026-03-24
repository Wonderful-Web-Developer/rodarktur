const axios = require('axios');

module.exports = async (req, res, next) => {
  const { captchaToken } = req.body;
  if (!captchaToken) {
    return res.status(400).json({ message: 'Captcha token required' });
  }

  try {
    const response = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify`,
      null,
      {
        params: {
          secret: process.env.RECAPTCHA_SECRET_KEY,
          response: captchaToken,
        },
      }
    );
    if (!response.data.success) {
      return res.status(400).json({ message: 'Captcha verification failed' });
    }
    next();
  } catch (err) {
    console.error('Captcha error:', err);
    res.status(500).json({ message: 'Captcha verification error' });
  }
};