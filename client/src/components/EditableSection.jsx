/**
 * Reusable editable profile section.
 * Displays fields in read-only mode by default, then switches to editable inputs with Cancel/Save buttons.
 */
import { useState } from 'react';
import { Button, Card, Col, Form, Row } from 'react-bootstrap';

// Reusable section for personal info editing. Parent provides fields and save callback.
export default function EditableSection({ title, fields, initialValues = {}, onSave }) {
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState(initialValues || {});

  const handleChange = (name, value) => setValues((current) => ({ ...current, [name]: value }));

  const handleCancel = () => {
    if (window.confirm('Discard all changes?')) {
      setValues(initialValues || {});
      setEditing(false);
    }
  };

  const handleSave = async () => {
    await onSave(values);
    setEditing(false);
  };

  return (
    <Card className="card-soft mb-4">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="mb-0">{title}</h4>
          {!editing ? (
            <Button size="sm" onClick={() => setEditing(true)}>Edit</Button>
          ) : (
            <div className="d-flex gap-2">
              <Button size="sm" variant="secondary" onClick={handleCancel}>Cancel</Button>
              <Button size="sm" variant="success" onClick={handleSave}>Save</Button>
            </div>
          )}
        </div>
        <Row>
          {fields.map((field) => (
            <Col md={field.md || 6} key={field.name} className="mb-3">
              <Form.Label>{field.label}</Form.Label>
              {editing ? (
                <Form.Control
                  type={field.type || 'text'}
                  value={values?.[field.name] || ''}
                  onChange={(event) => handleChange(field.name, event.target.value)}
                />
              ) : (
                <div className="border rounded p-2 bg-light">{values?.[field.name] || '-'}</div>
              )}
            </Col>
          ))}
        </Row>
      </Card.Body>
    </Card>
  );
}
