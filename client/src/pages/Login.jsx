/**
 * Shared login page for employee and HR.
 * After login, redirects HR to Hiring Management and employees to Onboarding, matching the project requirement that one login page detects role.
 */
import { useEffect } from 'react';
import { Button, Card, Form, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../store/slices/authSlice.js';
import AlertMessage from '../components/AlertMessage.jsx';

// Page component. The imports above provide UI controls, Redux actions, routing helpers and reusable components.
export default function Login() {
  const { register, handleSubmit } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user?.role === 'hr') navigate('/hr/hiring');
    if (user?.role === 'employee') navigate('/onboarding');
  }, [user, navigate]);

  const onSubmit = (values) => dispatch(loginUser(values));

  return (
    <div className="auth-page">
      <Card className="card-soft auth-card">
        <Card.Body className="p-4">
          <h2 className="mb-3 text-nowrap">Login</h2>
          <AlertMessage error={error} />
          <Form onSubmit={handleSubmit(onSubmit)}>
            <Form.Group className="mb-3">
              <Form.Label>Username</Form.Label>
              <Form.Control {...register('username', { required: true })} placeholder=" " />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" {...register('password', { required: true })} placeholder="" />
            </Form.Group>
            <Button type="submit" disabled={loading} className="w-100 text-nowrap">
              {loading ? <Spinner size="sm" /> : 'Login'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}
