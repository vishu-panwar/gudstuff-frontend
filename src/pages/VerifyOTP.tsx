import { useState } from 'react'
import Icon from '../components/common/Icon'
import { verifyEmailWithOTP, resendOTP } from '../services/auth.service'

export function VerifyOTPPage({ 
  email, 
  onHome, 
  onLogin,
  onDashboard,
  onBack,
  onVerifySuccess
}: { 
  email: string
  onHome: () => void
  onLogin: () => void
  onDashboard: () => void
  onBack: () => void
  onVerifySuccess: (email: string) => void
}) {
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [resending, setResending] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (otp.length !== 6) {
      setError('OTP must be 6 digits')
      return
    }

    try {
      setLoading(true)
      setError(null)
      const result = await verifyEmailWithOTP(email, otp)
      setSuccess(result.message)
      
      // Trigger auto-login after successful verification
      setTimeout(() => {
        onVerifySuccess(email)
      }, 500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    try {
      setResending(true)
      setError(null)
      const result = await resendOTP(email)
      setSuccess('New OTP sent to your email!')
      setOtp('')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend OTP')
    } finally {
      setResending(false)
    }
  }

  if (success && success.includes('verified successfully')) {
    return (
      <div className="auth-page">
        <button className="breadcrumb" onClick={onHome}>← मुखपृष्ठ पर लौटें</button>
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <p className="eyebrow">Account Verified!</p>
          <h1>स्वागत है! <em>Welcome!</em></h1>
          
          <div style={{ padding: '32px 0' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
            <p style={{ marginBottom: '8px', fontWeight: 'bold', color: '#3c3' }}>Email verified successfully!</p>
            <p style={{ marginTop: '16px' }}>Opening your dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <button className="breadcrumb" onClick={onBack}>← पीछे जाएं</button>
      <div className="auth-card">
        <p className="eyebrow">Email Verification</p>
        <h1>अपना OTP <em>दर्ज करें</em></h1>
        <p>हमने {email} पर 6-अंकों का OTP भेजा है।</p>
        
        {error && (
          <div style={{ 
            padding: '12px', 
            marginTop: '16px', 
            backgroundColor: '#fee', 
            border: '1px solid #fcc', 
            borderRadius: '8px', 
            color: '#c33' 
          }}>
            {error}
          </div>
        )}
        
        {success && !success.includes('verified') && (
          <div style={{ 
            padding: '12px', 
            marginTop: '16px', 
            backgroundColor: '#efe', 
            border: '1px solid #cfc', 
            borderRadius: '8px', 
            color: '#3c3' 
          }}>
            {success}
          </div>
        )}
        
        <form onSubmit={handleSubmit} style={{ marginTop: '24px' }}>
          <label>
            6-Digit OTP
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '')
                setOtp(value)
                setError(null)
              }}
              placeholder="123456"
              required
              autoFocus
              style={{
                fontSize: '24px',
                letterSpacing: '8px',
                textAlign: 'center',
                fontWeight: 'bold'
              }}
            />
          </label>
          
          <button 
            className="auth-submit" 
            type="submit" 
            disabled={loading || otp.length !== 6}
            style={{ marginTop: '16px' }}
          >
            {loading ? 'Verifying...' : 'Verify karein'} <Icon name="arrow" />
          </button>
        </form>
        
        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <p style={{ marginBottom: '8px', color: '#666' }}>OTP नहीं मिला?</p>
          <button 
            onClick={handleResend}
            disabled={resending}
            style={{
              background: 'none',
              border: 'none',
              color: '#6b3e26',
              textDecoration: 'underline',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
        </div>

        <p style={{ marginTop: '24px', fontSize: '14px', color: '#666', textAlign: 'center' }}>
          OTP 10 minutes में expire हो जाएगा।
        </p>
      </div>
    </div>
  )
}
