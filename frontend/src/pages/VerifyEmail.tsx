import { useState, useEffect } from 'react'
import Icon from '../components/common/Icon'
import { verifyEmail } from '../services/auth.service'

export function VerifyEmailPage({ onHome, onLogin }: { onHome: () => void; onLogin: () => void }) {
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying')
  const [message, setMessage] = useState('Verifying your email...')

  useEffect(() => {
    const verify = async () => {
      try {
        // Extract token from URL
        const pathParts = window.location.pathname.split('/')
        const token = pathParts[pathParts.length - 1]
        
        if (!token || token === 'verify-email') {
          setStatus('error')
          setMessage('Invalid verification link.')
          return
        }

        // Call verification API
        const result = await verifyEmail(token)
        setStatus('success')
        setMessage(result.message)
      } catch (error) {
        setStatus('error')
        setMessage(error instanceof Error ? error.message : 'Verification failed.')
      }
    }

    verify()
  }, [])

  return (
    <div className="auth-page">
      <button className="breadcrumb" onClick={onHome}>← मुखपृष्ठ पर लौटें</button>
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <p className="eyebrow">Email Verification</p>
        <h1>
          {status === 'verifying' && <>Verifying <em>your email...</em></>}
          {status === 'success' && <>Email <em>Verified!</em></>}
          {status === 'error' && <>Verification <em>Failed</em></>}
        </h1>
        
        {status === 'verifying' && (
          <div style={{ padding: '32px 0' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
            <p>{message}</p>
          </div>
        )}
        
        {status === 'success' && (
          <div style={{ padding: '32px 0' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
            <p style={{ marginBottom: '8px', fontWeight: 'bold', color: '#3c3' }}>{message}</p>
            <p style={{ marginTop: '16px' }}>Your account is now active. You can login to start shopping!</p>
            <button 
              className="auth-submit" 
              onClick={onLogin}
              style={{ marginTop: '24px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              Login karein <Icon name="arrow" />
            </button>
          </div>
        )}
        
        {status === 'error' && (
          <div style={{ padding: '32px 0' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>❌</div>
            <p style={{ color: '#c33', marginBottom: '8px', fontWeight: 'bold' }}>{message}</p>
            <p style={{ marginTop: '16px' }}>Please try registering again or contact support if the problem persists.</p>
            <button 
              className="auth-submit" 
              onClick={onHome}
              style={{ marginTop: '24px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              Go to Home <Icon name="arrow" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
