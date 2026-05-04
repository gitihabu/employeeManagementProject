/**
 * Reusable navigation bar.
 * Shows employee links or HR links depending on user.role and provides logout behavior.
 */
import { Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice.js';

// Shared navbar. It reads the logged-in user from Redux to decide which links to show.
export default function AppNavbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Clear Redux/localStorage auth data and send the user back to the login page.
  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/">
          Employee Portal
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navbar" />
        <Navbar.Collapse id="main-navbar">
          <Nav className="me-auto">
            {/* Employee-only navigation links. */}
            {user?.role === 'employee' && (
              <>
                <Nav.Link as={NavLink} to="/onboarding">Onboarding</Nav.Link>
                <Nav.Link as={NavLink} to="/personal-info">Personal Information</Nav.Link>
                <Nav.Link as={NavLink} to="/visa-status">Visa Status</Nav.Link>
              </>
            )}

            {/* HR-only navigation links. */}
            {user?.role === 'hr' && (
              <>
                <Nav.Link as={NavLink} to="/hr/hiring">Hiring Management</Nav.Link>
                <Nav.Link as={NavLink} to="/hr/employees">Employee Profiles</Nav.Link>
                <Nav.Link as={NavLink} to="/hr/visa">Visa Management</Nav.Link>
              </>
            )}
          </Nav>

          <Nav>
            {user ? (
              /*
               * Only show Logout when authenticated.
               */
              <Nav.Link onClick={handleLogout}>Logout</Nav.Link>
            ) : (
              <Nav.Link as={NavLink} to="/login">Login</Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
