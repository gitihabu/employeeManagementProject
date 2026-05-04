/**
 * HR hiring management page.
 * Lets HR generate registration links, open full onboarding applications in a new tab and approve/reject applications with optional feedback.
 */
import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Card, Col, Form, Row, Table } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchApplications,
  fetchRegistrationTokens,
  generateRegistrationToken,
  reviewApplication,
} from '../store/slices/hrSlice.js';
import AlertMessage from '../components/AlertMessage.jsx';
import DocumentLinks from '../components/DocumentLinks.jsx';

// Page component. The imports above provide UI controls, Redux actions, routing helpers and reusable components.
export default function HRHiringManagement() {
  // dispatch calls HR Redux actions for tokens and onboarding review.
  const dispatch = useDispatch();
  const { tokens, applications, error, success } = useSelector((state) => state.hr);
  const [email, setEmail] = useState('new.employee@example.com');
  const [fullName, setFullName] = useState('New Employee');
  const [feedback, setFeedback] = useState({});

  // Load token history and all application status groups when HR opens the page.
  useEffect(() => {
    dispatch(fetchRegistrationTokens());
    dispatch(fetchApplications());
  }, [dispatch]);

  // Group applications into the three required HR review sections.
  const grouped = useMemo(() => ({
    Pending: applications.filter((app) => app.status === 'Pending'),
    Rejected: applications.filter((app) => app.status === 'Rejected'),
    Approved: applications.filter((app) => app.status === 'Approved'),
  }), [applications]);

  // Create a token/link for a new employee and refresh the history table.
  const createToken = (event) => {
    event.preventDefault();
    dispatch(generateRegistrationToken({ email, fullName }));
  };

  // Send HR approval/rejection and optional feedback to the backend.
  const review = async (id, status) => {
    await dispatch(reviewApplication({ id, status, feedback: feedback[id] })).unwrap();
    dispatch(fetchApplications());
  };

  // Reusable renderer for Pending, Rejected and Approved application cards.
  const renderApps = (status) => (
    <Table responsive bordered hover size="sm">
      <thead><tr><th>Name</th><th>Email</th><th>Documents</th><th>Feedback</th><th>Action</th></tr></thead>
      <tbody>
        {grouped[status].length === 0 && <tr><td colSpan="5" className="text-center text-muted">No {status.toLowerCase()} applications.</td></tr>}
        {grouped[status].map((app) => (
          <tr key={app._id}>
            <td>{app.personalInfo?.firstName} {app.personalInfo?.lastName}</td>
            <td>{app.personalInfo?.email}</td>
            <td><DocumentLinks documents={app.documents || []} /></td>
            <td>{status === 'Pending' ? <Form.Control as="textarea" rows={2} placeholder="Feedback when rejecting" value={feedback[app._id] || ''} onChange={(e) => setFeedback((current) => ({ ...current, [app._id]: e.target.value }))} /> : app.feedback || '-'}</td>
            <td>
              {status === 'Pending' ? (
                <div className="d-flex flex-wrap gap-2">
                  <Button size="sm" variant="outline-primary" as="a" href={`/hr/applications/${app._id}`} target="_blank" rel="noreferrer">View Application</Button>
                  <Button size="sm" variant="success" onClick={() => review(app._id, 'Approved')}>Approve</Button>
                  <Button size="sm" variant="danger" onClick={() => review(app._id, 'Rejected')}>Reject</Button>
                </div>
              ) : (
                <div className="d-flex flex-wrap gap-2 align-items-center">
                  <Button size="sm" variant="outline-primary" as="a" href={`/hr/applications/${app._id}`} target="_blank" rel="noreferrer">View Application</Button>
                  <Badge bg={status === 'Approved' ? 'success' : 'danger'}>{status}</Badge>
                </div>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );

  return (
    <>
      <h2 className="mb-3">HR Hiring Management</h2>
      <AlertMessage error={error} success={success} />
      <Card className="card-soft mb-4">
        <Card.Body>
          <h4>Generate Registration Token</h4>
          <Form onSubmit={createToken}>
            <Row>
              <Col md={4}><Form.Control className="mb-2" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Employee name" /></Col>
              <Col md={5}><Form.Control className="mb-2" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="employee@email.com" /></Col>
              <Col md={3}><Button type="submit" className="w-100">Generate token and send email</Button></Col>
            </Row>
          </Form>
          <h5 className="mt-4">Token History</h5>
          <Table responsive bordered size="sm">
            <thead><tr><th>Name</th><th>Email</th><th>Link</th><th>Status</th><th>Expires</th></tr></thead>
            <tbody>
              {tokens.map((token) => (
                <tr key={token._id}>
                  <td>{token.fullName}</td>
                  <td>{token.email}</td>
                  <td><a href={token.registrationLink} target="_blank" rel="noreferrer">Open registration link</a></td>
                  <td>{token.status}</td>
                  <td>{new Date(token.expiresAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
      <Card className="card-soft mb-4"><Card.Body><h4>Pending Applications</h4>{renderApps('Pending')}</Card.Body></Card>
      <Card className="card-soft mb-4"><Card.Body><h4>Rejected Applications</h4>{renderApps('Rejected')}</Card.Body></Card>
      <Card className="card-soft mb-4"><Card.Body><h4>Approved Applications</h4>{renderApps('Approved')}</Card.Body></Card>
    </>
  );
}
