/**
 * Employee personal information page.
 * Uses reusable EditableSection components for name, address, contact, employment, emergency contact and documents.
 */
import { useEffect } from 'react';
import { Alert, Card } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyProfile, updateMyProfile } from '../store/slices/profileSlice.js';
import AlertMessage from '../components/AlertMessage.jsx';
import DocumentLinks from '../components/DocumentLinks.jsx';
import EditableSection from '../components/EditableSection.jsx';

// Page component. The imports above provide UI controls, Redux actions, routing helpers and reusable components.
export default function PersonalInformation() {
  // dispatch runs Redux actions for loading and saving profile data.
  const dispatch = useDispatch();
  const { profileUser, error, success } = useSelector((state) => state.profile);

  // Load the employee's profile after the page mounts.
  useEffect(() => {
    dispatch(fetchMyProfile());
  }, [dispatch]);

  const profile = profileUser?.profile || {};
  if (profileUser?.onboardingStatus !== 'Approved') {
    return <Alert variant="warning">Your profile is available after HR approves your onboarding application.</Alert>;
  }

  // Each EditableSection sends only its own section; the backend merges it into req.user.profile.
  const save = (payload) => dispatch(updateMyProfile(payload));

  return (
    <>
      <h2 className="mb-3">Personal Information</h2>
      <AlertMessage error={error} success={success} />
      {/* Reusable section for legal/preferred name and sensitive identity fields. */}
      <EditableSection
        title="Name"
        initialValues={{
          firstName: profile.firstName,
          lastName: profile.lastName,
          middleName: profile.middleName,
          preferredName: profile.preferredName,
          ssn: profile.ssn,
          dateOfBirth: profile.dateOfBirth,
          gender: profile.gender,
        }}
        fields={[
          { name: 'firstName', label: 'First name' },
          { name: 'lastName', label: 'Last name' },
          { name: 'middleName', label: 'Middle name' },
          { name: 'preferredName', label: 'Preferred name' },
          { name: 'ssn', label: 'SSN' },
          { name: 'dateOfBirth', label: 'Date of birth', type: 'date' },
          { name: 'gender', label: 'Gender' },
        ]}
        onSave={(values) => save(values)}
      />
      {/* Reusable section for current address. */}
      <EditableSection
        title="Address"
        initialValues={profile.address || {}}
        fields={[
          { name: 'building', label: 'Building/Apt' },
          { name: 'street', label: 'Street' },
          { name: 'city', label: 'City' },
          { name: 'state', label: 'State' },
          { name: 'zip', label: 'Zip' },
        ]}
        onSave={(values) => save({ address: values })}
      />
      {/* Reusable section for phone numbers. */}
      <EditableSection
        title="Contact Info"
        initialValues={profile.contact || {}}
        fields={[
          { name: 'cellPhone', label: 'Cell phone' },
          { name: 'workPhone', label: 'Work phone' },
        ]}
        onSave={(values) => save({ contact: values })}
      />
      {/* Reusable section for visa/employment dates. */}
      <EditableSection
        title="Employment"
        initialValues={profile.employment || {}}
        fields={[
          { name: 'visaTitle', label: 'Visa title' },
          { name: 'visaStartDate', label: 'Start date', type: 'date' },
          { name: 'visaEndDate', label: 'End date', type: 'date' },
        ]}
        onSave={(values) => save({ employment: values })}
      />
      {/* Reusable section for the first emergency contact. */}
      <EditableSection
        title="Emergency Contact"
        initialValues={profile.emergencyContacts?.[0] || {}}
        fields={[
          { name: 'firstName', label: 'First name' },
          { name: 'lastName', label: 'Last name' },
          { name: 'middleName', label: 'Middle name' },
          { name: 'phone', label: 'Phone' },
          { name: 'email', label: 'Email' },
          { name: 'relationship', label: 'Relationship' },
        ]}
        onSave={(values) => save({ emergencyContacts: [values] })}
      />
      <Card className="card-soft mb-4">
        <Card.Body>
          <h4>Documents</h4>
          <DocumentLinks documents={profile.documents || []} />
        </Card.Body>
      </Card>
    </>
  );
}
