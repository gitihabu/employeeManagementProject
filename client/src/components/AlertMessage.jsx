/**
 * Reusable alert display component.
 * Shows Bootstrap success/error messages in a consistent format.
 */
import { Alert } from 'react-bootstrap';

// Small component to avoid repeating Bootstrap Alert markup on every page.
export default function AlertMessage({ error, success }) {
  return (
    <>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
    </>
  );
}
