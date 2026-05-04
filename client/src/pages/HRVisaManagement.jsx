/**
 * HR visa management page.
 * Shows OPT cases, previews/downloads uploaded documents, approves/rejects visa steps and sends reminders.
 */
import { useEffect, useMemo, useState } from 'react';
import { Button, Card, Form, Table, Tab, Tabs } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { fetchVisaCases, notifyVisaEmployee, reviewVisaStep } from '../store/slices/hrSlice.js';
import AlertMessage from '../components/AlertMessage.jsx';
import DocumentLinks from '../components/DocumentLinks.jsx';

// Helper used by HR to see how many days are left before work authorization expires.
const daysRemaining = (endDate) => {
  if (!endDate) return '-';
  const diff = new Date(endDate).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

// Page component. The imports above provide UI controls, Redux actions, routing helpers and reusable components.
export default function HRVisaManagement() {
  // dispatch loads all visa cases and sends HR review/notification actions.
  const dispatch = useDispatch();
  const { visaCases, error, success } = useSelector((state) => state.hr);
  const [feedback, setFeedback] = useState({});
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchVisaCases());
  }, [dispatch]);

  // Search all visa cases by employee name, username or email.
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return visaCases.filter((visaCase) => {
      const p = visaCase.user?.profile || {};
      return [p.firstName, p.lastName, p.preferredName, visaCase.user?.email].some((value) => String(value || '').toLowerCase().includes(q));
    });
  }, [visaCases, search]);

  // In Progress tab: cases that still have unapproved documents.
  const inProgress = filtered.filter((visaCase) => visaCase.status !== 'Complete');

  // Approve/reject one visa document step, then refresh the HR visa list.
  const review = async (visaCase, step, status) => {
    await dispatch(reviewVisaStep({ caseId: visaCase._id, docType: step.docType, status, feedback: feedback[`${visaCase._id}-${step.docType}`] })).unwrap();
    dispatch(fetchVisaCases());
  };

  // Render either the In Progress table with actions or the All table with document history.
  const renderTable = (rows, showActions) => (
    <Table responsive bordered hover>
      <thead><tr><th>Name</th><th>Work Authorization</th><th>Days Remaining</th><th>Next Steps / Documents</th><th>Action</th></tr></thead>
      <tbody>
        {rows.length === 0 && <tr><td colSpan="5" className="text-center text-muted">No records found.</td></tr>}
        {rows.map((visaCase) => {
          const profile = visaCase.user?.profile || {};
          const next = visaCase.steps?.find((step) => step.status !== 'Approved');
          return (
            <tr key={visaCase._id}>
              <td>{profile.firstName} {profile.lastName}<br /><small>{visaCase.user?.email}</small></td>
              <td>{visaCase.workAuthorization?.title}<br />{visaCase.workAuthorization?.startDate} - {visaCase.workAuthorization?.endDate}</td>
              <td>{daysRemaining(visaCase.workAuthorization?.endDate)}</td>
              <td>
                {showActions ? (
                  <>
                    <strong>{next ? `${next.label}: ${next.status}` : 'Complete'}</strong>
                    {next?.file?.name && <DocumentLinks documents={[{ ...next.file, type: next.label }]} />}
                  </>
                ) : (
                  <DocumentLinks documents={(visaCase.steps || []).filter((step) => step.status === 'Approved' && step.file).map((step) => ({ ...step.file, type: step.label }))} />
                )}
              </td>
              <td>
                {showActions && next?.status === 'Pending' ? (
                  <div className="d-grid gap-2">
                    <Form.Control as="textarea" rows={2} placeholder="Feedback when rejecting" value={feedback[`${visaCase._id}-${next.docType}`] || ''} onChange={(e) => setFeedback((current) => ({ ...current, [`${visaCase._id}-${next.docType}`]: e.target.value }))} />
                    <div className="d-flex gap-2">
                      <Button size="sm" variant="success" onClick={() => review(visaCase, next, 'Approved')}>Approve</Button>
                      <Button size="sm" variant="danger" onClick={() => review(visaCase, next, 'Rejected')}>Reject</Button>
                    </div>
                  </div>
                ) : showActions && next ? (
                  <Button size="sm" onClick={() => dispatch(notifyVisaEmployee(visaCase._id))}>Send Notification</Button>
                ) : '-'}
              </td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );

  return (
    <Card className="card-soft">
      <Card.Body>
        <h2>HR Visa Status Management</h2>
        <AlertMessage error={error} success={success} />
        <Form.Control className="mb-3" placeholder="Search employee" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Tabs defaultActiveKey="progress" className="mb-3">
          <Tab eventKey="progress" title="In Progress">{renderTable(inProgress, true)}</Tab>
          <Tab eventKey="all" title="All">{renderTable(filtered, false)}</Tab>
        </Tabs>
      </Card.Body>
    </Card>
  );
}
