import Link from 'next/link';

export default function HomePage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      color: '#ffffff',
    }}>
      <div style={{ maxWidth: '800px', textAlign: 'center' }}>
        <h1 style={{
          fontSize: '3.5rem',
          fontWeight: '800',
          marginBottom: '1rem',
          background: 'linear-gradient(135deg, #d4af37 0%, #f4d58d 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          GoldCalc
        </h1>
        
        <p style={{
          fontSize: '1.25rem',
          color: '#a0a0a0',
          marginBottom: '3rem',
          lineHeight: '1.6',
        }}>
          Embeddable gold buying calculator for jewelers, refineries, and gold buyers.
          Professional widgets that work anywhere.
        </p>
        
        <div style={{
          display: 'flex',
          gap: '1rem',
          justifyContent: 'center',
          flexWrap: 'wrap',
        }}>
          <Link
            href="/signup"
            style={{
              padding: '1rem 2rem',
              background: '#d4af37',
              color: '#0a0a0a',
              textDecoration: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '1.125rem',
            }}
          >
            Get Started
          </Link>
          
          <Link
            href="/login"
            style={{
              padding: '1rem 2rem',
              background: 'transparent',
              color: '#ffffff',
              textDecoration: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '1.125rem',
              border: '2px solid #d4af37',
            }}
          >
            Login
          </Link>
        </div>
        
        <div style={{
          marginTop: '4rem',
          padding: '2rem',
          background: '#1a1a1a',
          borderRadius: '12px',
          textAlign: 'left',
        }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#d4af37' }}>
            Features
          </h3>
          <ul style={{ lineHeight: '2', color: '#a0a0a0', listStyle: 'none', padding: 0 }}>
            <li>✓ Real-time spot price integration</li>
            <li>✓ Multi-karat support (9k to 24k)</li>
            <li>✓ CAD and USD currencies</li>
            <li>✓ English and French languages</li>
            <li>✓ Customizable branding and themes</li>
            <li>✓ Domain protection</li>
            <li>✓ Comprehensive audit logs</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
