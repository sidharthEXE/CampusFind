import { Link } from 'react-router-dom';
import { Compass, Mail, MapPin, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="grid grid-3" style={{ gap: '2rem' }}>
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                marginBottom: '0.75rem',
                color: '#ffffff',
                fontFamily: 'Manrope, sans-serif',
                fontWeight: 600,
                fontSize: '1rem',
              }}
            >
              <Compass size={18} color="#8CC2BC" />
              Campus Lost &amp; Found
            </div>
            <p style={{ fontSize: '0.88rem', color: '#94A8C0', lineHeight: 1.65 }}>
              University item recovery service for students and faculty. Report lost belongings,
              log found items, and complete verified handovers at the Student Affairs Desk.
            </p>
          </div>

          <div>
            <h4>Portal Links</h4>
            <ul style={{ listStyle: 'none', display: 'grid', gap: '0.45rem', fontSize: '0.88rem' }}>
              <li>
                <Link to="/browse">Browse Items</Link>
              </li>
              <li>
                <Link to="/report?type=lost">Report a Lost Item</Link>
              </li>
              <li>
                <Link to="/report?type=found">Report a Found Item</Link>
              </li>
              <li>
                <Link to="/dashboard">Student Dashboard</Link>
              </li>
              <li>
                <Link to="/admin/login">Staff / Admin Sign In</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Student Affairs Desk</h4>
            <div style={{ display: 'grid', gap: '0.55rem', fontSize: '0.88rem', color: '#CBD5E1' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <MapPin size={15} color="#8CC2BC" />
                <span>Ground Floor, Administrative Block</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Mail size={15} color="#8CC2BC" />
                <span>lostandfound@brainwareuniversity.ac.in</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Clock size={15} color="#8CC2BC" />
                <span>Monday – Friday, 9:00 AM – 5:30 PM</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Brainware University — Campus Lost &amp; Found</span>
          <span>Student Services Portal</span>
        </div>
      </div>
    </footer>
  );
}
