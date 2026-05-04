/**
 * HR employee profile page.
 * Lists all employees, sorts/searches by name, and shows profile summary details.
 */
import { useEffect, useMemo, useState } from 'react';
import { Card, Form, Table } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEmployees } from '../store/slices/hrSlice.js';
import DocumentLinks from '../components/DocumentLinks.jsx';

// Page component. The imports above provide UI controls, Redux actions, routing helpers and reusable components.
export default function HREmployeeProfiles() {
  // dispatch fetches employee data from the HR API.
  const dispatch = useDispatch();
  const { employees } = useSelector((state) => state.hr);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  // Live search checks employee legal name, preferred name, username and email.
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return employees.filter((employee) => {
      const p = employee.profile || {};
      return [p.firstName, p.lastName, p.preferredName, employee.email].some((value) => String(value || '').toLowerCase().includes(q));
    });
  }, [employees, search]);

  return (
    <Card className="card-soft">
      <Card.Body>
        <h2>Employee Profiles</h2>
        <p>Total employees: {employees.length}</p>
        <Form.Control className="mb-3" placeholder="Search by first, last, preferred name, or email" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Table responsive bordered hover>
          <thead><tr><th>Name</th><th>SSN</th><th>Work Authorization</th><th>Phone</th><th>Email</th><th>Documents</th></tr></thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan="6" className="text-center text-muted">No records found.</td></tr>}
            {filtered.map((employee) => {
              const p = employee.profile || {};
              return (
                <tr key={employee._id}>
                  <td><a href={`/hr/employees#${employee._id}`} target="_blank" rel="noreferrer">{p.firstName} {p.middleName} {p.lastName}</a></td>
                  <td>{p.ssn || '-'}</td>
                  <td>{p.employment?.visaTitle || '-'}</td>
                  <td>{p.contact?.cellPhone || '-'}</td>
                  <td>{employee.email}</td>
                  <td><DocumentLinks documents={p.documents || []} /></td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
}
