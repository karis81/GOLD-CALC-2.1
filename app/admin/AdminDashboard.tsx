'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const KARATS = ['9k', '10k', '14k', '18k', '21k', '22k', '24k'];

export default function AdminDashboard({ customer, settings }: any) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'settings' | 'embed' | 'audit'>('settings');
  const [formData, setFormData] = useState({
    allowedDomain: settings.allowedDomain,
    logoUrl: settings.logoUrl || '',
    contactUrl: settings.contactUrl,
    bgColor: settings.bgColor,
    cardBgColor: settings.cardBgColor,
    accentColor: settings.accentColor,
    textPrimaryColor: settings.textPrimaryColor,
    textSecondaryColor: settings.textSecondaryColor,
    defaultCurrency: settings.defaultCurrency,
    defaultLanguage: settings.defaultLanguage,
    defaultDiscountPercent: settings.defaultDiscountPercent,
    karatOverrides: settings.karatOverrides as Record<string, number>,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async () => {
    setSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to save settings');
      }

      setMessage('Settings saved successfully!');
      setTimeout(() => router.refresh(), 1000);
    } catch (error) {
      setMessage('Error saving settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const embedCode = `<div id="goldcalc-widget"></div>
<script src="${typeof window !== 'undefined' ? window.location.origin : ''}/widget.js" data-client="${customer.clientId}"></script>`;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--color-bg)',
      color: 'var(--color-text-primary)',
    }}>
      <div style={{
        background: 'var(--color-bg-card)',
        borderBottom: '1px solid var(--color-border)',
        padding: '1rem 2rem',
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <h1 style={{
            fontSize: '1.5rem',
            fontWeight: '700',
            color: 'var(--color-accent)',
          }}>
            GoldCalc
          </h1>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
              {customer.businessName}
            </span>
            <span style={{
              padding: '0.25rem 0.75rem',
              background: 'var(--color-accent)',
              color: 'var(--color-bg)',
              borderRadius: '4px',
              fontSize: '0.75rem',
              fontWeight: '600',
              textTransform: 'uppercase',
            }}>
              {customer.tier}
            </span>
            <button
              onClick={handleLogout}
              style={{
                padding: '0.5rem 1rem',
                background: 'transparent',
                color: 'var(--color-text-secondary)',
                border: '1px solid var(--color-border)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.875rem',
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div style={{
        background: 'var(--color-bg-card)',
        borderBottom: '1px solid var(--color-border)',
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 2rem',
          display: 'flex',
          gap: '2rem',
        }}>
          {(['settings', 'embed', 'audit'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '1rem 0',
                background: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${activeTab === tab ? 'var(--color-accent)' : 'transparent'}`,
                color: activeTab === tab ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '600',
                textTransform: 'capitalize',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem',
      }}>
        {!customer.subscriptionActive && (
          <div style={{
            padding: '1rem',
            background: '#ff444420',
            border: '1px solid #ff4444',
            borderRadius: '8px',
            marginBottom: '2rem',
            color: '#ff4444',
          }}>
            Your subscription is not active. Widget will not load until subscription is activated.
          </div>
        )}

        {message && (
          <div style={{
            padding: '1rem',
            background: message.includes('Error') ? '#ff444420' : '#44ff4420',
            border: `1px solid ${message.includes('Error') ? '#ff4444' : '#44ff44'}`,
            borderRadius: '8px',
            marginBottom: '2rem',
            color: message.includes('Error') ? '#ff4444' : '#44ff44',
          }}>
            {message}
          </div>
        )}

        {activeTab === 'settings' && (
          <div style={{
            background: 'var(--color-bg-card)',
            padding: '2rem',
            borderRadius: '12px',
            border: '1px solid var(--color-border)',
          }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '2rem', fontWeight: '700' }}>
              Settings
            </h2>

            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', color: 'var(--color-accent)' }}>
                Domain Protection
              </h3>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.875rem',
                color: 'var(--color-text-secondary)',
              }}>
                Allowed Domain (without https://)
              </label>
              <input
                type="text"
                value={formData.allowedDomain}
                onChange={(e) => setFormData({ ...formData, allowedDomain: e.target.value })}
                placeholder="example.com"
                style={{
                  width: '100%',
                  maxWidth: '400px',
                  padding: '0.75rem',
                  background: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '6px',
                  color: 'var(--color-text-primary)',
                }}
              />
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', color: 'var(--color-accent)' }}>
                Branding
              </h3>
              <div style={{ display: 'grid', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem',
                    color: 'var(--color-text-secondary)',
                  }}>
                    Logo URL
                  </label>
                  <input
                    type="text"
                    value={formData.logoUrl}
                    onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                    placeholder="https://example.com/logo.png"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      background: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '6px',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem',
                    color: 'var(--color-text-secondary)',
                  }}>
                    Contact URL
                  </label>
                  <input
                    type="text"
                    value={formData.contactUrl}
                    onChange={(e) => setFormData({ ...formData, contactUrl: e.target.value })}
                    placeholder="https://example.com/contact"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      background: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '6px',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', color: 'var(--color-accent)' }}>
                Theme Colors
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                {[
                  { key: 'bgColor', label: 'Background' },
                  { key: 'cardBgColor', label: 'Card Background' },
                  { key: 'accentColor', label: 'Accent' },
                  { key: 'textPrimaryColor', label: 'Primary Text' },
                  { key: 'textSecondaryColor', label: 'Secondary Text' },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label style={{
                      display: 'block',
                      marginBottom: '0.5rem',
                      fontSize: '0.875rem',
                      color: 'var(--color-text-secondary)',
                    }}>
                      {label}
                    </label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        type="color"
                        value={formData[key as keyof typeof formData] as string}
                        onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                        style={{
                          width: '50px',
                          height: '40px',
                          border: '1px solid var(--color-border)',
                          borderRadius: '6px',
                          cursor: 'pointer',
                        }}
                      />
                      <input
                        type="text"
                        value={formData[key as keyof typeof formData] as string}
                        onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                        style={{
                          flex: 1,
                          padding: '0.5rem',
                          background: 'var(--color-bg)',
                          border: '1px solid var(--color-border)',
                          borderRadius: '6px',
                          color: 'var(--color-text-primary)',
                          fontSize: '0.875rem',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', color: 'var(--color-accent)' }}>
                Defaults
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem',
                    color: 'var(--color-text-secondary)',
                  }}>
                    Default Currency
                  </label>
                  <select
                    value={formData.defaultCurrency}
                    onChange={(e) => setFormData({ ...formData, defaultCurrency: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      background: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '6px',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <option value="USD">USD</option>
                    <option value="CAD">CAD</option>
                  </select>
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem',
                    color: 'var(--color-text-secondary)',
                  }}>
                    Default Language
                  </label>
                  <select
                    value={formData.defaultLanguage}
                    onChange={(e) => setFormData({ ...formData, defaultLanguage: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      background: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '6px',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    <option value="en">English</option>
                    <option value="fr">French</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', color: 'var(--color-accent)' }}>
                Pricing
              </h3>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontSize: '0.875rem',
                  color: 'var(--color-text-secondary)',
                }}>
                  Default Discount Percent (applies to all karats unless overridden)
                </label>
                <input
                  type="number"
                  value={formData.defaultDiscountPercent}
                  onChange={(e) => setFormData({ ...formData, defaultDiscountPercent: parseFloat(e.target.value) })}
                  min="0"
                  max="100"
                  step="0.1"
                  style={{
                    width: '200px',
                    padding: '0.75rem',
                    background: 'var(--color-bg)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '6px',
                    color: 'var(--color-text-primary)',
                  }}
                />
                <span style={{ marginLeft: '0.5rem', color: 'var(--color-text-secondary)' }}>%</span>
              </div>

              <h4 style={{ fontSize: '1rem', marginTop: '1.5rem', marginBottom: '1rem', color: 'var(--color-text-primary)' }}>
                Per-Karat Overrides (optional)
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                {KARATS.map(karat => (
                  <div key={karat}>
                    <label style={{
                      display: 'block',
                      marginBottom: '0.5rem',
                      fontSize: '0.875rem',
                      color: 'var(--color-text-secondary)',
                    }}>
                      {karat}
                    </label>
                    <input
                      type="number"
                      value={formData.karatOverrides[karat] ?? ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        const newOverrides = { ...formData.karatOverrides };
                        if (value === '') {
                          delete newOverrides[karat];
                        } else {
                          newOverrides[karat] = parseFloat(value);
                        }
                        setFormData({ ...formData, karatOverrides: newOverrides });
                      }}
                      placeholder="Default"
                      min="0"
                      max="100"
                      step="0.1"
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        background: 'var(--color-bg)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '6px',
                        color: 'var(--color-text-primary)',
                        fontSize: '0.875rem',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                padding: '0.875rem 2rem',
                background: 'var(--color-accent)',
                color: 'var(--color-bg)',
                border: 'none',
                borderRadius: '6px',
                fontSize: '1rem',
                fontWeight: '600',
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.6 : 1,
              }}
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        )}

        {activeTab === 'embed' && (
          <div style={{
            background: 'var(--color-bg-card)',
            padding: '2rem',
            borderRadius: '12px',
            border: '1px solid var(--color-border)',
          }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontWeight: '700' }}>
              Embed Code
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
              Copy and paste this code into your website where you want the calculator to appear.
            </p>

            <div style={{
              background: 'var(--color-bg)',
              padding: '1.5rem',
              borderRadius: '8px',
              border: '1px solid var(--color-border)',
              fontFamily: 'monospace',
              fontSize: '0.875rem',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
            }}>
              {embedCode}
            </div>

            <button
              onClick={() => {
                navigator.clipboard.writeText(embedCode);
                setMessage('Embed code copied to clipboard!');
                setTimeout(() => setMessage(''), 3000);
              }}
              style={{
                marginTop: '1rem',
                padding: '0.75rem 1.5rem',
                background: 'var(--color-accent)',
                color: 'var(--color-bg)',
                border: 'none',
                borderRadius: '6px',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              Copy to Clipboard
            </button>

            <div style={{ marginTop: '2rem' }}>
              <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>
                Client ID
              </h3>
              <code style={{
                display: 'inline-block',
                padding: '0.5rem 1rem',
                background: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                borderRadius: '6px',
                color: 'var(--color-accent)',
              }}>
                {customer.clientId}
              </code>
            </div>

            <div style={{ marginTop: '2rem' }}>
              <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>
                Authorized Domain
              </h3>
              <code style={{
                display: 'inline-block',
                padding: '0.5rem 1rem',
                background: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                borderRadius: '6px',
                color: 'var(--color-accent)',
              }}>
                {settings.allowedDomain}
              </code>
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div style={{
            background: 'var(--color-bg-card)',
            padding: '2rem',
            borderRadius: '12px',
            border: '1px solid var(--color-border)',
          }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', fontWeight: '700' }}>
              Audit Log
            </h2>
            <AuditLogTable customerId={customer.id} />
          </div>
        )}
      </div>
    </div>
  );
}

function AuditLogTable({ customerId }: { customerId: string }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/audit')
      .then(res => res.json())
      .then(data => {
        setLogs(data.logs || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div style={{ color: 'var(--color-text-secondary)' }}>Loading audit logs...</div>;
  }

  if (logs.length === 0) {
    return <div style={{ color: 'var(--color-text-secondary)' }}>No audit logs yet.</div>;
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
      }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
            <th style={{ padding: '0.75rem', textAlign: 'left', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Date</th>
            <th style={{ padding: '0.75rem', textAlign: 'left', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Action</th>
            <th style={{ padding: '0.75rem', textAlign: 'left', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Details</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(log => (
            <tr key={log.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
              <td style={{ padding: '0.75rem', fontSize: '0.875rem' }}>
                {new Date(log.createdAt).toLocaleString()}
              </td>
              <td style={{ padding: '0.75rem', fontSize: '0.875rem' }}>
                {log.action.replace(/_/g, ' ')}
              </td>
              <td style={{ padding: '0.75rem', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                {log.afterData && (
                  <pre style={{ fontSize: '0.75rem', margin: 0 }}>
                    {JSON.stringify(log.afterData, null, 2)}
                  </pre>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
