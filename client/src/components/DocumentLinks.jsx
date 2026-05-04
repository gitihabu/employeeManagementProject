/**
 * Reusable uploaded document list.
 * Converts stored upload paths into preview/download links that point to the Express static /uploads route.
 */
import { API_BASE } from '../services/api.js';

// Displays every uploaded document with Preview and Download links.
export default function DocumentLinks({ documents = [] }) {
  if (!documents.length) return <p className="text-muted mb-0">No documents uploaded.</p>;

  return (
    <ul className="mb-0">
      {documents.map((doc, index) => {
        const url = doc.url || (doc.path ? `/uploads/${doc.path.split(/[\\/]/).pop()}` : '');
        const fullUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;
        return (
          <li key={`${doc.name}-${index}`} className="document-link">
            <strong>{doc.type || doc.label}:</strong> {doc.name || 'Document'}{' '}
            {url && (
              <>
                <a href={fullUrl} target="_blank" rel="noreferrer">Preview</a>{' | '}
                <a href={fullUrl} download>Download</a>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
