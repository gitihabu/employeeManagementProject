/**
 * Employee registration page.
 *
 * - HR generates a registration token/link.
 * - A new employee opens /register/:token.
 * - The employee creates username/password.
 * - The backend uses the email stored inside the token, so the employee does not type email here.
 */
import { useEffect } from 'react';
import { Button, Card, Form, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { logout, registerUser } from '../store/slices/authSlice.js';
import AlertMessage from '../components/AlertMessage.jsx';

export default function Register() {
  const { token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, token: existingToken } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ mode: 'onTouched' });

  // Registration should behave like a public new-employee page.
  useEffect(() => {
    if (existingToken) dispatch(logout());
  }, [dispatch, existingToken]);

  const onSubmit = async (values) => {
    try {
      await dispatch(
        registerUser({
          token,
          username: values.username.trim(),
          password: values.password,
        })
      ).unwrap();

      // After successful registration, the backend returns a new employee JWT.
      // Send the employee directly to the onboarding application page.
      navigate('/onboarding');
    } catch {
      // The Redux slice already stores the readable error message in state.auth.error.
      // AlertMessage displays it above the form.
    }
  };

  return (
    <div className="auth-page">
      <Card className="card-soft auth-card">
        <Card.Body className="p-4">
          <h2 className="mb-3">Employee Registration</h2>
          <p className="text-muted">
            This page only works with a valid HR-generated token. The email address is taken from
            the registration token and cannot be changed here.
          </p>

          {!token && <AlertMessage error="Missing registration token in the URL." />}
          <AlertMessage error={error} />

          <Form noValidate onSubmit={handleSubmit(onSubmit)}>
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control
                isInvalid={Boolean(errors.username)}
                {...register('username', {
                  required: 'Username is required.',
                  minLength: { value: 3, message: 'Username must be at least 3 characters.' },
                })}
              />
              <Form.Control.Feedback type="invalid">
                {errors.username?.message}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                isInvalid={Boolean(errors.password)}
                {...register('password', {
                  required: 'Password is required.',
                  minLength: { value: 6, message: 'Password must be at least 6 characters.' },
                })}
              />
              <Form.Control.Feedback type="invalid">
                {errors.password?.message}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Confirm Password</Form.Label>
              <Form.Control
                type="password"
                isInvalid={Boolean(errors.confirmPassword)}
                {...register('confirmPassword', {
                  required: 'Please confirm your password.',
                  validate: (value) => value === watch('password') || 'Passwords do not match.',
                })}
              />
              <Form.Control.Feedback type="invalid">
                {errors.confirmPassword?.message}
              </Form.Control.Feedback>
            </Form.Group>

            <Button type="submit" disabled={loading || !token} className="w-100 text-nowrap">
              {loading ? <Spinner size="sm" /> : 'Create Account'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}
