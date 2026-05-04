/**
 * Shared footer displayed at the bottom of every page.
 */
import { Container } from 'react-bootstrap';

export default function Footer() {
  return (
    <footer className="site-footer">
      <Container className="footer-content">
        {/* Left side copyright/reserved text*/}
        <div className="footer-left">2026 All Right Reserved</div>

        {/* Right side footer links*/}
        <nav className="footer-links" aria-label="Footer links">
          <a href="mailto:support@example.com">contact us</a>
          <a href="#privacy-notice">privacy notice</a>
          <a href="#get-help">get help</a>
        </nav>
      </Container>
    </footer>
  );
}
