/**
 * Fallback page.
 * Displayed when a user visits an unknown route.
 */
import { Card } from 'react-bootstrap';

// Page component. The imports above provide UI controls, Redux actions, routing helpers, and reusable components.
export default function NotFound() {
  return (
    <Card className="card-soft">
      <Card.Body>
        <h2>404</h2>
        <p>The page you requested does not exist.</p>
      </Card.Body>
    </Card>
  );
}
