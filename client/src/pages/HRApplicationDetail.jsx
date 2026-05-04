/**
 * HR application detail page.
 * This page is opened from the HR Hiring Management list by clicking "View Application".
 * It shows the entire onboarding form in a read-only layout and lets HR approve/reject only when the application is still Pending.
 */
import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Form, Row, Table } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import AlertMessage from '../components/AlertMessage.jsx';
import DocumentLinks from '../components/DocumentLinks.jsx';
import { fetchApplicationById, reviewApplication } from '../store/slices/hrSlice.js';

// Shows a label/value pair in a Bootstrap column.
// This keeps the full application view readable and avoids repeating card markup for every field.
function DetailItem({ label, value }) {
  return (
    <Col md={4} className="mb-3">
      <div className="text-muted small">{label}</div>
      <div className="fw-semibold">{value || '-'}</div>
    </Col>
  );
}

// Shows one complete application section, such as Name, Address or Work Authorization.
function DetailSection({ title, children }) {
  return (
    <Card className="card-soft mb-4">
      <Card.Body>
        <h4 className="mb-3">{title}</h4>
        {children}
      </Card.Body>
    </Card>
  );
}

// Main page component for /hr/applications/:id.
export default function HRApplicationDetail() {
  // Read the application id from the URL and load it from the backend through Redux.
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedApplication: app, loading, error, success } = useSelector((state) => state.hr);
  const [feedback, setFeedback] = useState('');

  // Fetch the selected application whenever this page opens or the URL id changes.
  useEffect(() => {
    dispatch(fetchApplicationById(id));
  }, [dispatch, id]);

  // Approve/reject from the detail page, then re-fetch so the page immediately shows the new status.
  const review = async (status) => {
    await dispatch(reviewApplication({ id, status, feedback })).unwrap();
    dispatch(fetchApplicationById(id));
  };

  if (loading && !app) return <Alert variant="info">Loading application...</Alert>;
  if (!app) return <Alert variant="warning">Application not found.</Alert>;

  const personal = app.personalInfo || {};
  const address = app.address || {};
  const contact = app.contact || {};
  const work = app.workAuthorization || {};
  const reference = app.reference || {};
  const emergencyContacts = app.emergencyContacts || [];
  const permanentResidentDisplay = work.isPermanentResidentOrCitizen === true ? 'Yes' : work.isPermanentResidentOrCitizen === false ? 'No' : '-';

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 className="mb-1">View Onboarding Application</h2>
          <p className="text-muted mb-0">Full read-only application submitted by the employee.</p>
        </div>
        <Badge bg={app.status === 'Approved' ? 'success' : app.status === 'Rejected' ? 'danger' : 'warning'}>{app.status}</Badge>
      </div>

      <AlertMessage error={error} success={success} />

      {app.status === 'Rejected' && (
        <Alert variant="danger">
          <strong>HR Feedback:</strong> {app.feedback || 'No feedback provided.'}
        </Alert>
      )}

      <DetailSection title="Name and Identity">
        <Row>
          <DetailItem label="First Name" value={personal.firstName} />
          <DetailItem label="Middle Name" value={personal.middleName} />
          <DetailItem label="Last Name" value={personal.lastName} />
          <DetailItem label="Preferred Name" value={personal.preferredName} />
          <DetailItem label="Email" value={personal.email} />
          <DetailItem label="SSN" value={personal.ssn} />
          <DetailItem label="Date of Birth" value={personal.dateOfBirth} />
          <DetailItem label="Gender" value={personal.gender} />
        </Row>
      </DetailSection>

      <DetailSection title="Address">
        <Row>
          <DetailItem label="Building / Apt #" value={address.building} />
          <DetailItem label="Street" value={address.street} />
          <DetailItem label="City" value={address.city} />
          <DetailItem label="State" value={address.state} />
          <DetailItem label="Zip" value={address.zip} />
        </Row>
      </DetailSection>

      <DetailSection title="Contact Information">
        <Row>
          <DetailItem label="Cell Phone" value={contact.cellPhone} />
          <DetailItem label="Work Phone" value={contact.workPhone} />
        </Row>
      </DetailSection>

      <DetailSection title="Work Authorization">
        <Row>
          <DetailItem label="Permanent Resident / U.S. Citizen" value={permanentResidentDisplay} />
          <DetailItem label="Visa Title" value={work.visaTitle} />
          <DetailItem label="Other Visa Title" value={work.otherVisaTitle} />
          <DetailItem label="Start Date" value={work.startDate} />
          <DetailItem label="End Date" value={work.endDate} />
        </Row>
      </DetailSection>

      <DetailSection title="Reference">
        <Row>
          <DetailItem label="First Name" value={reference.firstName} />
          <DetailItem label="Middle Name" value={reference.middleName} />
          <DetailItem label="Last Name" value={reference.lastName} />
          <DetailItem label="Phone" value={reference.phone} />
          <DetailItem label="Email" value={reference.email} />
          <DetailItem label="Relationship" value={reference.relationship} />
        </Row>
      </DetailSection>

      <DetailSection title="Emergency Contacts">
        {emergencyContacts.length === 0 ? (
          <p className="text-muted mb-0">No emergency contacts submitted.</p>
        ) : (
          <Table responsive bordered size="sm">
            <thead>
              <tr><th>Name</th><th>Phone</th><th>Email</th><th>Relationship</th></tr>
            </thead>
            <tbody>
              {emergencyContacts.map((person, index) => (
                <tr key={`${person.email || person.phone || 'contact'}-${index}`}>
                  <td>{person.firstName} {person.middleName} {person.lastName}</td>
                  <td>{person.phone || '-'}</td>
                  <td>{person.email || '-'}</td>
                  <td>{person.relationship || '-'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </DetailSection>

      <DetailSection title="Uploaded Documents">
        <DocumentLinks documents={app.documents || []} />
      </DetailSection>

      {app.status === 'Pending' ? (
        <Card className="card-soft mb-4">
          <Card.Body>
            <h4>HR Review Action</h4>
            <p className="text-muted">Approve the full onboarding application, or reject it with feedback that the employee can see.</p>
            <Form.Group className="mb-3">
              <Form.Label>Feedback for rejection</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
                placeholder="Explain what the employee should fix before resubmitting."
              />
            </Form.Group>
            <div className="d-flex gap-2">
              <Button variant="success" onClick={() => review('Approved')}>Approve Application</Button>
              <Button variant="danger" onClick={() => review('Rejected')}>Reject Application</Button>
            </div>
          </Card.Body>
        </Card>
      ) : (
        <Alert variant="secondary">This application has already been reviewed. The form is available for viewing only.</Alert>
      )}
    </>
  );
}
