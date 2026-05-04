/**
 * Simple home/dashboard page.
 * Changes its message based on whether the user is logged in as employee, HR, or not logged in.
 */
import { Button, Card, Col, Row } from 'react-bootstrap';
import { Link, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Page component. The imports above provide UI controls, Redux actions, routing helpers, and reusable components.
export default function Dashboard() {
  const { user } = useSelector((state) => state.auth);

  if (user?.role === 'hr') return <Navigate to="/hr/hiring" replace />;
  if (user?.role === 'employee') return <Navigate to="/onboarding" replace />;

  return (
    <Row className="justify-content-center">
      <Col lg={8}>
        <Card className="card-soft">
          <Card.Body className="p-5 text-center">
            <h1>Employee Management Portal</h1>
            <p className="lead text-muted">For employee onboarding, HR review, profile updates and visa document management.</p>
            <Button as={Link} to="/login" size="lg">Login</Button>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}
