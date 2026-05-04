/**
 * Employee onboarding application page.
 * Uses React Hook Form for inputs, builds FormData for mixed JSON/files and handles Pending/Approved/Rejected application states.
 */
import { useEffect } from 'react';
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyApplication, submitOnboarding } from '../store/slices/onboardingSlice.js';
import AlertMessage from '../components/AlertMessage.jsx';
import DocumentLinks from '../components/DocumentLinks.jsx';

// Page component. The imports above provide UI controls, Redux actions, routing helpers and reusable components.
export default function OnboardingApplication() {
  // dispatch lets this component call Redux async actions such as fetchMyApplication and submitOnboarding.
  const dispatch = useDispatch();
  // user comes from authSlice and provides the read-only email field.
  const { user } = useSelector((state) => state.auth);
  // application state controls which screen to show: form, pending notice, rejected resubmission or approved notice.
  const { application, loading, error, success } = useSelector((state) => state.onboarding);
  // React Hook Form registers inputs, validates required fields, watches conditional fields, and resets rejected forms.
  const { register, handleSubmit, watch, reset } = useForm({
    defaultValues: {
      gender: 'I do not wish to answer',
      isPermanentResidentOrCitizen: 'false',
      visaTitle: 'F1(CPT/OPT)',
      emergencyFirstName: '',
    },
  });

  // Load current application immediately when this page opens.
  useEffect(() => {
    dispatch(fetchMyApplication());
  }, [dispatch]);

  // If HR rejected the application, prefill the form so the employee can fix and resubmit.
  useEffect(() => {
    if (application?.status === 'Rejected') {
      reset({
        ...application.personalInfo,
        ...application.address,
        ...application.contact,
        visaTitle: application.workAuthorization?.visaTitle,
        startDate: application.workAuthorization?.startDate,
        endDate: application.workAuthorization?.endDate,
      });
    }
  }, [application, reset]);

  // Pending applications are read-only; employees wait for HR review and can view uploaded documents.
  if (application?.status === 'Pending') {
    return (
      <Card className="card-soft">
        <Card.Body>
          <h2>Onboarding Application</h2>
          <Alert variant="info">Please wait for HR to review your application.</Alert>
          <h5>Submitted Documents</h5>
          <DocumentLinks documents={application.documents || []} />
        </Card.Body>
      </Card>
    );
  }

  // Approved applications are no longer editable here; profile editing moves to Personal Information.
  if (application?.status === 'Approved') {
    return (
      <Card className="card-soft">
        <Card.Body>
          <h2>Onboarding Application</h2>
          <Alert variant="success">Your onboarding application has been approved. Use Personal Information to view and edit your profile.</Alert>
        </Card.Body>
      </Card>
    );
  }

  // These watched values control conditional form fields without manually storing extra React state.
  const permanent = watch('isPermanentResidentOrCitizen') === 'true';
  const visaTitle = watch('visaTitle');

  // Convert flat form inputs into the nested object shape expected by the backend model.
  const onSubmit = (values) => {
    const data = {
      personalInfo: {
        firstName: values.firstName,
        lastName: values.lastName,
        middleName: values.middleName,
        preferredName: values.preferredName,
        ssn: values.ssn,
        dateOfBirth: values.dateOfBirth,
        gender: values.gender,
        email: user.email,
      },
      address: {
        building: values.building,
        street: values.street,
        city: values.city,
        state: values.state,
        zip: values.zip,
      },
      contact: {
        cellPhone: values.cellPhone,
        workPhone: values.workPhone,
      },
      workAuthorization: {
        isPermanentResidentOrCitizen: permanent,
        visaTitle: permanent ? values.residentType : values.visaTitle,
        otherVisaTitle: values.otherVisaTitle,
        startDate: values.startDate,
        endDate: values.endDate,
      },
      reference: {
        firstName: values.refFirstName,
        lastName: values.refLastName,
        middleName: values.refMiddleName,
        phone: values.refPhone,
        email: values.refEmail,
        relationship: values.refRelationship,
      },
      emergencyContacts: [
        {
          firstName: values.emergencyFirstName,
          lastName: values.emergencyLastName,
          middleName: values.emergencyMiddleName,
          phone: values.emergencyPhone,
          email: values.emergencyEmail,
          relationship: values.emergencyRelationship,
        },
      ].filter((contact) => contact.firstName || contact.lastName || contact.phone),
    };

    // FormData is required because this request contains both JSON text and file uploads.
    const formData = new FormData();
    formData.append('data', JSON.stringify(data));
    if (values.profilePicture?.[0]) formData.append('profilePicture', values.profilePicture[0]);
    if (values.driverLicense?.[0]) formData.append('driverLicense', values.driverLicense[0]);
    if (values.workAuthorizationFile?.[0]) formData.append('workAuthorization', values.workAuthorizationFile[0]);
    dispatch(submitOnboarding(formData));
  };

  return (
    <Card className="card-soft">
      <Card.Body>
        <h2 className="mb-3">Onboarding Application</h2>
        {application?.status === 'Rejected' && <Alert variant="warning">Rejected feedback: {application.feedback}</Alert>}
        <AlertMessage error={error} success={success} />
        <Form onSubmit={handleSubmit(onSubmit)}>
          {/* Personal Information section*/}
          <h4>Personal Information</h4>
          <Row>
            <Col md={3}><Form.Group className="mb-3"><Form.Label className="required">First name</Form.Label><Form.Control {...register('firstName', { required: true })} /></Form.Group></Col>
            <Col md={3}><Form.Group className="mb-3"><Form.Label className="required">Last name</Form.Label><Form.Control {...register('lastName', { required: true })} /></Form.Group></Col>
            <Col md={3}><Form.Group className="mb-3"><Form.Label>Middle name</Form.Label><Form.Control {...register('middleName')} /></Form.Group></Col>
            <Col md={3}><Form.Group className="mb-3"><Form.Label>Preferred name</Form.Label><Form.Control {...register('preferredName')} /></Form.Group></Col>
            <Col md={4}><Form.Group className="mb-3"><Form.Label>Email</Form.Label><Form.Control value={user?.email || ''} disabled /></Form.Group></Col>
            <Col md={4}><Form.Group className="mb-3"><Form.Label className="required">SSN</Form.Label><Form.Control {...register('ssn', { required: true })} /></Form.Group></Col>
            <Col md={4}><Form.Group className="mb-3"><Form.Label className="required">Date of birth</Form.Label><Form.Control type="date" {...register('dateOfBirth', { required: true })} /></Form.Group></Col>
            <Col md={4}><Form.Group className="mb-3"><Form.Label>Gender</Form.Label><Form.Select {...register('gender')}><option>Male</option><option>Female</option><option>I do not wish to answer</option></Form.Select></Form.Group></Col>
            <Col md={4}><Form.Group className="mb-3"><Form.Label>Profile picture</Form.Label><Form.Control type="file" accept="image/png,image/jpeg" {...register('profilePicture')} /></Form.Group></Col>
            <Col md={4}><Form.Group className="mb-3"><Form.Label>Driver license</Form.Label><Form.Control type="file" accept="application/pdf,image/png,image/jpeg" {...register('driverLicense')} /></Form.Group></Col>
          </Row>

          {/* Address and phone information saved into separate address/contact objects. */}
          <h4>Address & Contact</h4>
          <Row>
            <Col md={2}><Form.Group className="mb-3"><Form.Label>Building/Apt</Form.Label><Form.Control {...register('building')} /></Form.Group></Col>
            <Col md={4}><Form.Group className="mb-3"><Form.Label className="required">Street</Form.Label><Form.Control {...register('street', { required: true })} /></Form.Group></Col>
            <Col md={2}><Form.Group className="mb-3"><Form.Label className="required">City</Form.Label><Form.Control {...register('city', { required: true })} /></Form.Group></Col>
            <Col md={2}><Form.Group className="mb-3"><Form.Label className="required">State</Form.Label><Form.Control {...register('state', { required: true })} /></Form.Group></Col>
            <Col md={2}><Form.Group className="mb-3"><Form.Label className="required">Zip</Form.Label><Form.Control {...register('zip', { required: true })} /></Form.Group></Col>
            <Col md={6}><Form.Group className="mb-3"><Form.Label className="required">Cell phone</Form.Label><Form.Control {...register('cellPhone', { required: true })} /></Form.Group></Col>
            <Col md={6}><Form.Group className="mb-3"><Form.Label>Work phone</Form.Label><Form.Control {...register('workPhone')} /></Form.Group></Col>
          </Row>

          {/* Work Authorization section: conditionally shows resident/citizen choices or visa upload fields. */}
          <h4>Work Authorization</h4>
          <Row>
            <Col md={4}><Form.Group className="mb-3"><Form.Label>Permanent resident or citizen?</Form.Label><Form.Select {...register('isPermanentResidentOrCitizen')}><option value="false">No</option><option value="true">Yes</option></Form.Select></Form.Group></Col>
            {permanent ? (
              <Col md={4}><Form.Group className="mb-3"><Form.Label>Type</Form.Label><Form.Select {...register('residentType')}><option>Green Card</option><option>Citizen</option></Form.Select></Form.Group></Col>
            ) : (
              <>
                <Col md={4}><Form.Group className="mb-3"><Form.Label>Visa title</Form.Label><Form.Select {...register('visaTitle')}><option>H1-B</option><option>L2</option><option>F1(CPT/OPT)</option><option>H4</option><option>Other</option></Form.Select></Form.Group></Col>
                {visaTitle === 'Other' && <Col md={4}><Form.Group className="mb-3"><Form.Label>Other visa title</Form.Label><Form.Control {...register('otherVisaTitle')} /></Form.Group></Col>}
                <Col md={4}><Form.Group className="mb-3"><Form.Label>Work authorization file / OPT receipt</Form.Label><Form.Control type="file" accept="application/pdf,image/png,image/jpeg" {...register('workAuthorizationFile')} /></Form.Group></Col>
                <Col md={4}><Form.Group className="mb-3"><Form.Label>Start date</Form.Label><Form.Control type="date" {...register('startDate')} /></Form.Group></Col>
                <Col md={4}><Form.Group className="mb-3"><Form.Label>End date</Form.Label><Form.Control type="date" {...register('endDate')} /></Form.Group></Col>
              </>
            )}
          </Row>

          {/* Optional single reference section. */}
          <h4>Reference</h4>
          <Row>
            <Col md={4}><Form.Control className="mb-3" placeholder="Reference first name" {...register('refFirstName')} /></Col>
            <Col md={4}><Form.Control className="mb-3" placeholder="Reference last name" {...register('refLastName')} /></Col>
            <Col md={4}><Form.Control className="mb-3" placeholder="Reference email" {...register('refEmail')} /></Col>
          </Row>

          {/* At least one emergency contact can be extended later by mapping an array of rows. */}
          <h4>Emergency Contact</h4>
          <Row>
            <Col md={4}><Form.Control className="mb-3" placeholder="First name" {...register('emergencyFirstName')} /></Col>
            <Col md={4}><Form.Control className="mb-3" placeholder="Last name" {...register('emergencyLastName')} /></Col>
            <Col md={4}><Form.Control className="mb-3" placeholder="Phone" {...register('emergencyPhone')} /></Col>
          </Row>

          <Button type="submit" disabled={loading}>{loading ? <Spinner size="sm" /> : 'Submit Application'}</Button>
        </Form>
      </Card.Body>
    </Card>
  );
}
