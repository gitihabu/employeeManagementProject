/**
 * Employee visa status management page.
 * Shows OPT document steps in order and only allows uploading the next eligible document after previous approval.
 */
import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form, Table } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyVisaCase, uploadVisaDocument } from '../store/slices/visaSlice.js';
import AlertMessage from '../components/AlertMessage.jsx';
import DocumentLinks from '../components/DocumentLinks.jsx';

const messages = {
  OPT_RECEIPT: {
    Pending: 'Waiting for HR to approve your OPT Receipt.',
    Approved: 'Please upload a copy of your OPT EAD.',
  },
  OPT_EAD: {
    Pending: 'Waiting for HR to approve your OPT EAD.',
    Approved: 'Please download and fill out the I-983 form.',
  },
  I_983: {
    Pending: 'Waiting for HR to approve and sign your I-983.',
    Approved: 'Please send the I-983 to your school and upload the new I-20.',
  },
  I_20: {
    Pending: 'Waiting for HR to approve your I-20.',
    Approved: 'All documents have been approved.',
  },
};

// Page component. The imports above provide UI controls, Redux actions, routing helpers and reusable components.
export default function EmployeeVisaStatus() {
  // dispatch loads the visa case and uploads selected files.
  const dispatch = useDispatch();
  const { visaCase, error, success, loading } = useSelector((state) => state.visa);
  const [selectedFiles, setSelectedFiles] = useState({});

  // Load the employee's current OPT case as soon as the page opens.
  useEffect(() => {
    dispatch(fetchMyVisaCase());
  }, [dispatch]);

  if (!visaCase) {
    return <Alert variant="info">No OPT visa case is required for your current onboarding application.</Alert>;
  }

  const next = visaCase.steps?.find((step) => step.status !== 'Approved');

  // Build a FormData request for one uploaded visa document.
  const handleUpload = (docType) => {
    const file = selectedFiles[docType];
    if (!file) return alert('Choose a file first.');
    dispatch(uploadVisaDocument({ docType, file }));
  };

  return (
    <Card className="card-soft">
      <Card.Body>
        <h2>Visa Status Management</h2>
        <p className="text-muted">Work Authorization: {visaCase.workAuthorization?.title}</p>
        <AlertMessage error={error} success={success} />
        {next && next.status === 'Rejected' && <Alert variant="warning">Rejected feedback: {next.feedback}</Alert>}
        {!next && <Alert variant="success">All documents have been approved.</Alert>}
        {next?.docType === 'I_983' && (
          <Alert variant="secondary">
            I-983 templates for demo: <a href="#" onClick={(e) => e.preventDefault()}>Empty Template</a> | <a href="#" onClick={(e) => e.preventDefault()}>Sample Template</a>
          </Alert>
        )}
        <Table responsive bordered hover>
          <thead>
            <tr><th>Document</th><th>Status</th><th>Message</th><th>Uploaded File</th><th>Action</th></tr>
          </thead>
          <tbody>
            {visaCase.steps.map((step) => {
              // User can upload only the first non-approved step and not if that step is already pending.
  const canUpload = next?.docType === step.docType && ['Not Uploaded', 'Rejected'].includes(step.status);
              return (
                <tr key={step.docType}>
                  <td>{step.label}</td>
                  <td>{step.status}</td>
                  <td>{messages[step.docType]?.[step.status] || (step.status === 'Rejected' ? step.feedback : '-')}</td>
                  <td>{step.file?.name ? <DocumentLinks documents={[{ ...step.file, type: step.label }]} /> : '-'}</td>
                  <td>
                    {canUpload ? (
                      <div className="d-flex gap-2">
                        <Form.Control type="file" size="sm" onChange={(event) => setSelectedFiles((current) => ({ ...current, [step.docType]: event.target.files[0] }))} />
                        <Button size="sm" disabled={loading} onClick={() => handleUpload(step.docType)}>Upload</Button>
                      </div>
                    ) : '-'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}
