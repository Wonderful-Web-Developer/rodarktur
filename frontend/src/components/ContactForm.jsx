import React, { useState, useEffect, useContext } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Alert,
  CircularProgress,
} from '@mui/material';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import PhoneInput from './PhoneInput';

const schema = yup.object().shape({
  name: yup.string()
    .required('Имя обязательно')
    .min(2, 'Минимум 2 символа')
    .max(100, 'Максимум 100 символов'),
  phone: yup.string()
    .required('Телефон обязателен')
    .test('phone', 'Введите корректный номер', (value) => {
      const digits = value.replace(/\D/g, '');
      return digits.length === 11;
    }),
  email: yup.string()
    .email('Введите корректный email')
    .optional(),
  message: yup.string()
    .required('Сообщение не может быть пустым')
    .min(10, 'Минимум 10 символов')
    .max(1000, 'Максимум 1000 символов'),
});

const ContactForm = ({ productId, productName }) => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      message: '',
    },
  });

  useEffect(() => {
    if (user && user.role === 'customer') {
      const fetchProfile = async () => {
        try {
          const { data } = await api.get('/profile');
          setValue('name', `${data.firstName || ''} ${data.lastName || ''}`.trim());
          setValue('phone', data.phone || '');
          setValue('email', data.email || '');
        } catch (err) {
          console.error('Ошибка загрузки профиля', err);
        }
      };
      fetchProfile();
    }
  }, [user, setValue]);

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      await api.post('/contacts', {
        ...data,
        productId: productId || null,
      });
      setSuccess(true);
      reset({ name: '', phone: '', email: '', message: '' });
    } catch (err) {
      setError('Ошибка при отправке обращения. Пожалуйста, попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, mt: 4 }} id="contact">
      <Typography variant="h5" sx={{ mb: 3, color: '#1976d2' }}>
        {productName ? `Задать вопрос о товаре: ${productName}` : 'Напишите нам'}
      </Typography>

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Обращение успешно отправлено! Мы свяжемся с вами в ближайшее время.
        </Alert>
      )}

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Ваше имя"
              required
              margin="normal"
              error={!!errors.name}
              helperText={errors.name?.message}
            />
          )}
        />
        <Controller
          name="phone"
          control={control}
          render={({ field }) => (
            <PhoneInput
              {...field}
              fullWidth
              label="Телефон"
              required
              margin="normal"
              error={!!errors.phone}
              helperText={errors.phone?.message}
            />
          )}
        />
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Email (необязательно)"
              type="email"
              margin="normal"
              error={!!errors.email}
              helperText={errors.email?.message}
            />
          )}
        />
        <Controller
          name="message"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Сообщение"
              multiline
              rows={4}
              required
              margin="normal"
              error={!!errors.message}
              helperText={errors.message?.message}
            />
          )}
        />
        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={loading}
          sx={{
            mt: 3,
            bgcolor: '#1976d2',
            '&:hover': { bgcolor: '#1565c0' },
          }}
        >
          {loading ? <CircularProgress size={24} /> : 'Отправить'}
        </Button>
      </Box>
    </Paper>
  );
};

export default ContactForm;