import { useState, useEffect } from 'react'
import heroImage from './assets/jaggery-hero.png'
import artisanImage from './assets/jaggery-artisan.png'
import signupImage from './assets/signup image.png'
import shopHeroImage from './assets/shop-hero.png'
import Icon from "./components/common/Icon"
import { useAuth } from './context/AuthContext'
import * as dashboardService from './services/dashboard.service'
import { VerifyEmailPage } from './pages/VerifyEmail'
import { AdminDashboard } from './components/AdminDashboard'

const products = [
  { name: 'Classic Jaggery Cubes', hindi: 'देसी गुड़ के टुकड़े', note: 'Rich, earthy & melt-in-mouth', price: 249, size: '500g', tone: 'gold', inStock: true, category: 'Everyday Gud' },
  { name: 'Jaggery Powder', hindi: 'बारीक गुड़ शक्कर', note: 'Your everyday sugar swap', price: 229, size: '500g', tone: 'green', inStock: true, category: 'Everyday Gud' },
  { name: 'Soft Kolhapuri Gud', hindi: 'नरम कोल्हापुरी गुड़', note: 'Deep caramel, soft texture', price: 279, size: '500g', tone: 'orange', inStock: true, category: 'Everyday Gud' },
  { name: 'Organic Cane Blocks', hindi: 'जैविक गन्ना गुड़', note: 'Bold, rustic & traditionally made', price: 319, size: '750g', tone: 'rose', inStock: true, category: 'Everyday Gud' },
  { name: 'Ginger Jaggery Bites', hindi: 'सोंठ गुड़ बाइट्स', note: 'Warm spice, clean energy', price: 199, size: '250g', tone: 'orange', inStock: true, category: 'Functional Bites' },
  { name: 'Turmeric Pepper Gud', hindi: 'हल्दी काली मिर्च गुड़', note: 'Golden comfort for every season', price: 219, size: '250g', tone: 'gold', inStock: true, category: 'Functional Bites' },
  { name: 'Ajwain Digestive Bites', hindi: 'अजवाइन पाचक बाइट्स', note: 'A comforting post-meal ritual', price: 189, size: '200g', tone: 'green', inStock: true, category: 'Functional Bites' },
  { name: 'Sesame Gud Chikki', hindi: 'तिल गुड़ चिक्की', note: 'Nutty, crisp & nostalgic', price: 179, size: '200g', tone: 'rose', inStock: true, category: 'Wholesome Treats' },
  { name: 'Peanut Gud Chikki', hindi: 'मूंगफली गुड़ पट्टी', note: 'Protein-rich desi crunch', price: 169, size: '200g', tone: 'gold', inStock: true, category: 'Wholesome Treats' },
  { name: 'Coconut Jaggery Laddoo', hindi: 'नारियल गुड़ लड्डू', note: 'Soft, tropical & naturally sweet', price: 299, size: '240g', tone: 'green', inStock: true, category: 'Wholesome Treats' },
  { name: 'Morning Gud Gift Box', hindi: 'सुप्रभात उपहार पेटी', note: 'Everyday wellness, beautifully packed', price: 799, size: '4 products', tone: 'orange', inStock: false, category: 'Gift Boxes' },
  { name: 'Parampara Celebration Box', hindi: 'परंपरा उत्सव पेटी', note: 'A grand assortment of Indian sweetness', price: 1199, size: '7 products', tone: 'rose', inStock: false, category: 'Gift Boxes' },
]

const benefits = [
  ['leaf', 'खेत से सीधा'],
  ['drop', 'No chemicals'],
  ['sun', 'धीमी आँच पर'],
  ['heart', 'Pyaar se bana'],
  ['cube', 'खरा • Unrefined'],
  ['smile', 'Seriously tasty'],
]

function BrandIcon({ name }: { name: 'amazon' | 'flipkart' | 'instagram' | 'facebook' | 'youtube' | 'whatsapp' }) {
  if (name === 'amazon') return <svg className="brand-icon amazon-icon" viewBox="0 0 52 52" aria-hidden="true"><path d="M8 31c10 7 23 9 36 2" /><path d="m38 30 7 3-4 6" /></svg>
  if (name === 'flipkart') return <svg className="brand-icon flipkart-icon" viewBox="0 0 52 52" aria-hidden="true"><path className="bag-fill" d="M12 13h28l-3 32H15L12 13Z" /><path d="M19 15c0-6 14-6 14 0" /><path className="f-mark" d="M23 22h11m-12 6h9m-10 0-2 10" /></svg>
  if (name === 'instagram') return <svg className="brand-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle className="fill-dot" cx="17.5" cy="6.5" r="1" /></svg>
  if (name === 'facebook') return <svg className="brand-icon facebook-icon" viewBox="0 0 24 24" aria-hidden="true"><path className="fill-brand" d="M14 22v-8h3l.5-4H14V8c0-1.2.4-2 2-2h2V2.4c-.7-.1-1.8-.4-3.2-.4C11.5 2 9 4 9 7.7V10H6v4h3v8h5Z" /></svg>
  if (name === 'youtube') return <svg className="brand-icon youtube-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" /><path className="play-fill" d="m10 9 6 3-6 3V9Z" /></svg>
  return <svg className="brand-icon whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.4-4A8 8 0 1 1 20 11.5Z" /><path d="M9 8c.5 3 2 4.5 5 5l1-1.2 2 1c-.2 2-1.4 3-3.2 2.6-3.7-.8-6.3-3.5-7-7.1C6.5 6.5 7.5 5.2 9 5l1 2-1 1Z" /></svg>
}

function Pack({ tone, title, small = false }: { tone: string; title: string; small?: boolean }) {
  return (
    <div className={`pack pack-${tone} ${small ? 'pack-small' : ''}`}>
      <div className="pack-seal">100% NATURAL</div>
      <div className="pack-brand">GUD<br />STUFF</div>
      <div className="pack-title">{title}</div>
      <div className="pack-art">◆</div>
      <div className="pack-weight">GOODNESS FROM THE FARM</div>
    </div>
  )
}

function ShopPage({ addToCart, goHome, goContact }: { addToCart: (name: string) => void; goHome: () => void; goContact: () => void }) {
  const categories = ['All Products', 'Everyday Gud', 'Functional Bites', 'Wholesome Treats', 'Gift Boxes']
  const categoryLabels: Record<string, string> = { 'All Products': 'सभी / All', 'Everyday Gud': 'रोज़ का गुड़', 'Functional Bites': 'Sehat Bites', 'Wholesome Treats': 'देसी Treats', 'Gift Boxes': 'उपहार / Gifts' }
  const [activeCategory, setActiveCategory] = useState('All Products')
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const visibleProducts = activeCategory === 'All Products' ? products : products.filter((product) => product.category === activeCategory)

  const toggleFavorite = (productName: string) => {
    setFavorites((prev) => {
      const newFavorites = new Set(prev)
      if (newFavorites.has(productName)) {
        newFavorites.delete(productName)
      } else {
        newFavorites.add(productName)
      }
      return newFavorites
    })
  }

  return (
    <div className="shop-page">
      <section className="shop-hero">
        <div>
          <button className="breadcrumb" onClick={goHome}>मुखपृष्ठ <span>/</span> हमारी दुकान</button>
          <p className="eyebrow">THE GUD SHOP • खेत से आपके घर तक</p>
          <h1>अच्छी सेहत की<br /><em>मीठी शुरुआत।</em></h1>
          <p>Farm-fresh gud, clean ingredients aur India ki purani samajh—beautifully packed for today.</p>
          <div className="shop-hero-chips"><span><Icon name="leaf" />100% traceable</span><span><Icon name="truck" />Pan-India delivery</span></div>
        </div>
        <div className="shop-hero-art">
          <img src={shopHeroImage} alt="Golden jaggery cubes, jaggery powder, sugarcane and chai in warm morning light" />
          <div className="shop-photo-label"><span>खेत से सीधा</span><strong>Pure by nature.</strong></div>
        </div>
      </section>

      <section className="shop-trust">
        <div><strong>01</strong><span><b>खेत से सीधा</b>Traceable sugarcane</span></div>
        <div><strong>02</strong><span><b>रसायन मुक्त</b>No sulphur added</span></div>
        <div><strong>03</strong><span><b>धीमी आँच</b>Small-batch cooked</span></div>
        <div><strong>04</strong><span><b>साफ़ पैकिंग</b>Safe & thoughtful</span></div>
      </section>

      <section className="catalogue section">
        <div className="catalogue-heading">
          <div><p className="eyebrow">पूरा संग्रह • The complete collection</p><h2>अपनी मिठास <em>चुनिए।</em></h2><p>{visibleProducts.length} products, thoughtfully crafted for you</p></div>
          <div className="catalogue-note"><span>✦</span><p><strong>Choose karne mein help?</strong>Hamare Gud Guide ko WhatsApp karein</p></div>
        </div>
        <div className="shop-controls">
          <div className="category-tabs" role="tablist">
            {categories.map((category) => <button role="tab" aria-selected={activeCategory === category} className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)} key={category}>{categoryLabels[category]}<span>{category === 'All Products' ? products.length : products.filter((p) => p.category === category).length}</span></button>)}
          </div>
          <label>Sort by <select><option>Featured</option><option>Price: Low to High</option><option>Price: High to Low</option><option>Most loved</option></select></label>
        </div>
        <div className="shop-product-grid">
          {visibleProducts.map((product, index) => (
            <article className="shop-product-card" key={product.name}>
              <div className={`shop-product-visual visual-${product.tone}`}>
                <span className={product.inStock ? 'stock-label in-stock' : 'stock-label out-of-stock'}>
                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
                <button 
                  className="favorite-btn" 
                  onClick={() => toggleFavorite(product.name)}
                  aria-label={favorites.has(product.name) ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
                >
                  {favorites.has(product.name) ? (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  ) : (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  )}
                </button>
                <span className="product-number">{String(index + 1).padStart(2, '0')}</span>
                <div className="product-halo" /><Pack tone={product.tone} title={product.name.replace('Jaggery', '').replace('Gud', '').trim()} />
                <button className="quick-add" onClick={() => addToCart(product.name)} aria-label={`Add ${product.name}`}>+</button>
              </div>
              <div className="shop-product-info">
                <div className="shop-card-meta"><small>{product.category}</small><span>★ 4.{9 - (index % 2)}</span></div>
                <h3>{product.name}</h3><h4>{product.hindi}</h4>
                <p>{product.note}</p>
                <div>
                  <strong>₹{product.price}<small>{product.size}</small></strong>
                  <div className="shop-card-actions">
                    <button className="details-btn" onClick={() => alert(`Details for ${product.name} coming soon!`)}>Details</button>
                    <button onClick={() => addToCart(product.name)}>Bag mein daalein <Icon name="bag" /></button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="use-guide section">
        <div className="use-guide-title"><p className="eyebrow">DAILY RITUALS • कौन-सा गुड़, कब?</p><h2>हर दिन का<br /><em>Gud Guide.</em></h2><p>One ancient ingredient. Bahut saare wholesome rituals.</p></div>
        <div className="ritual-grid">
          <article><span>07:00</span><div className="ritual-icon">☀</div><h3>सुबह की शुरुआत</h3><p>Warm water + ginger gud bite</p><b>ऊर्जा • warmth</b></article>
          <article><span>10:30</span><div className="ritual-icon">☕</div><h3>चाय का समय</h3><p>Gud shakkar in chai or coffee</p><b>easy swap • daily</b></article>
          <article><span>14:00</span><div className="ritual-icon">◒</div><h3>भोजन के बाद</h3><p>Ajwain bite for a happy tummy</p><b>पाचन • comfort</b></article>
          <article><span>17:30</span><div className="ritual-icon">✦</div><h3>शाम की भूख</h3><p>Til chikki for a clean crunch</p><b>protein • minerals</b></article>
        </div>
      </section>

      <section className="ingredient-map section">
        <div className="ingredient-visual"><div className="cane-lines" /><span className="map-origin">महाराष्ट्र<br /><b>18.5204° N</b></span><div className="ingredient-bowl">गुड़</div></div>
        <div className="ingredient-copy"><p className="eyebrow">जानिए, क्या आपको पोषण देता है</p><h2>सामग्री इतनी साफ़,<br /><em>कि गिन सकें।</em></h2><p>Our classic gud has just one hero ingredient: fresh sugarcane juice. Functional variants mein wahi familiar kitchen spices jo generations se Indian homes trust karte aaye hain.</p>
          <div className="ingredient-stats"><div><strong>1</strong><span>base ingredient</span></div><div><strong>0</strong><span>added chemicals</span></div><div><strong>48h</strong><span>farm to batch</span></div></div>
        </div>
      </section>

      <section className="shop-help">
        <div><p className="eyebrow">अभी भी सोच रहे हैं? • We can help</p><h2>हम साथ हैं। <em>Let's find your gud.</em></h2></div>
        <button onClick={goContact}>Humse baat karein <Icon name="arrow" /></button>
      </section>
    </div>
  )
}

type Product = (typeof products)[number]
type CartItem = { product: Product; quantity: number }

function AuthPage({ 
  mode, 
  onSwitch, 
  onLogin, 
  onRegister, 
  onHome,
  onDashboard,
  loading,
  error,
  successMessage
}: { 
  mode: 'login' | 'signup'
  onSwitch: () => void
  onLogin: (email: string, password: string) => Promise<void>
  onRegister: (name: string, email: string, password: string) => Promise<void>
  onHome: () => void
  onDashboard: () => void
  loading?: boolean
  error?: string | null
  successMessage?: string | null
}) {
  const signup = mode === 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showOTP, setShowOTP] = useState(false)
  const [otp, setOtp] = useState('')
  const [otpLoading, setOtpLoading] = useState(false)
  const [otpError, setOtpError] = useState<string | null>(null)
  const [resendingOTP, setResendingOTP] = useState(false)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (signup) {
      await onRegister(name, email, password)
      // After successful registration, show OTP input
      setShowOTP(true)
    } else {
      await onLogin(email, password)
    }
  }

  const handleOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (otp.length !== 6) {
      setOtpError('OTP must be 6 digits')
      return
    }

    try {
      setOtpLoading(true)
      setOtpError(null)
      
      // Call OTP verification API
      const response = await fetch('http://localhost:5000/api/auth/verify-email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, otp })
      })

      const data = await response.json()

      if (response.ok) {
        // OTP verified successfully - auto login
        await onLogin(email, password)
        onDashboard()
      } else {
        setOtpError(data.message || 'Invalid OTP')
      }
    } catch (err) {
      setOtpError(err instanceof Error ? err.message : 'Verification failed')
    } finally {
      setOtpLoading(false)
    }
  }

  const handleResendOTP = async () => {
    try {
      setResendingOTP(true)
      setOtpError(null)
      
      const response = await fetch('http://localhost:5000/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email })
      })

      const data = await response.json()

      if (response.ok) {
        setOtpError('New OTP sent to your email!')
        setOtp('')
        setTimeout(() => setOtpError(null), 3000)
      } else {
        setOtpError(data.message || 'Failed to resend OTP')
      }
    } catch (err) {
      setOtpError(err instanceof Error ? err.message : 'Failed to resend OTP')
    } finally {
      setResendingOTP(false)
    }
  }

  // If showing OTP verification after signup
  if (showOTP && signup) {
    return <section className="auth-page">
      <div className="auth-art"><img src={signupImage} alt="Traditional jaggery making" /><div><p>"अपनी जड़ों से जुड़ना,<br />सबसे मीठी शुरुआत है।"</p><span>— GUD STUFF FAMILY</span></div></div>
      <div className="auth-panel">
        <button className="breadcrumb back-button-top" onClick={() => setShowOTP(false)}>← Back</button>
        <div className="auth-card">
          <p className="eyebrow">Email Verification</p>
          <h1>अपना OTP <em>दर्ज करें</em></h1>
          <p>हमने {email} पर 6-अंकों का OTP भेजा है।</p>
          
          {otpError && (
            <div style={{ 
              padding: '12px', 
              marginTop: '16px', 
              backgroundColor: otpError.includes('sent') ? '#efe' : '#fee', 
              border: otpError.includes('sent') ? '1px solid #cfc' : '1px solid #fcc', 
              borderRadius: '8px', 
              color: otpError.includes('sent') ? '#363' : '#c33'
            }}>
              {otpError}
            </div>
          )}
          
          <form onSubmit={handleOTPSubmit} style={{ marginTop: '24px' }}>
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
                  setOtpError(null)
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
              disabled={otpLoading || otp.length !== 6}
            >
              {otpLoading ? 'Verifying...' : 'Verify karein'} <Icon name="arrow" />
            </button>
          </form>
          
          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <p style={{ marginBottom: '8px', color: '#666' }}>OTP नहीं मिला?</p>
            <button 
              onClick={handleResendOTP}
              disabled={resendingOTP}
              style={{
                background: 'none',
                border: 'none',
                color: '#6b3e26',
                textDecoration: 'underline',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '14px'
              }}
            >
              {resendingOTP ? 'Sending...' : 'Resend OTP'}
            </button>
          </div>

          <p style={{ marginTop: '24px', fontSize: '14px', color: '#666', textAlign: 'center' }}>
            OTP 10 minutes में expire हो जाएगा।
          </p>
        </div>
      </div>
    </section>
  }
  
  return <section className="auth-page">
    <div className="auth-art"><img src={signupImage} alt="Traditional jaggery making" /><div><p>"अपनी जड़ों से जुड़ना,<br />सबसे मीठी शुरुआत है।"</p><span>— GUD STUFF FAMILY</span></div></div>
    <div className="auth-panel">
      <button className="breadcrumb back-button-top" onClick={onHome}>← Back to Home</button>
      <div className="auth-card">
        <p className="eyebrow">{signup ? 'Join the Gud family' : 'Welcome back'}</p>
        <h1>{signup ? <>अपना खाता <em>बनाइए।</em></> : <>फिर से <em>मिलकर अच्छा लगा।</em></>}</h1>
        <p>{signup ? 'Orders, rewards aur wholesome choices—sab ek jagah.' : 'Apne orders, rewards aur favourites ko manage karein.'}</p>
        
        {error && <div className="auth-error" style={{ padding: '12px', marginBottom: '16px', backgroundColor: '#fee', border: '1px solid #fcc', borderRadius: '8px', color: '#c33' }}>{error}</div>}
        {successMessage && <div className="auth-success" style={{ padding: '12px', marginBottom: '16px', backgroundColor: '#efe', border: '1px solid #cfc', borderRadius: '8px', color: '#363' }}>{successMessage}</div>}
        
        <form onSubmit={handleSubmit}>
          {signup && <label>पूरा नाम<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" /></label>}
          <label>Email address<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" /></label>
          <label>Password<input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" /></label>
          {signup && <label className="auth-check"><input type="checkbox" required /> <span>I agree to the Terms and Privacy Policy</span></label>}
          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Processing...' : signup ? 'Mera account banayein' : 'Account mein login karein'} <Icon name="arrow" />
          </button>
        </form>
        <div className="auth-divider"><span>or continue with</span></div>
        <button className="google-button" type="button" onClick={() => alert('Google sign-in coming soon')}>
          <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
            <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
            <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
            <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
            <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
          </svg>
          Continue with Google
        </button>
        <p className="auth-switch">{signup ? 'Pehle se family ka hissa hain?' : 'Gud Stuff par naye hain?'} <button onClick={onSwitch}>{signup ? 'Yahan login karein' : 'Naya account banayein'}</button></p>
      </div>
    </div>
  </section>
}

function Dashboard({ userName, userEmail, onShop, onLogout, onTrack, onAdd }: { userName: string; userEmail: string; onShop: () => void; onLogout: () => void; onTrack: () => void; onAdd: (name: string) => void }) {
  console.log('📊 Dashboard rendered with userName:', userName, 'userEmail:', userEmail)
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'favourites' | 'addresses' | 'profile' | 'support'>('overview')
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)
  const tabNames = { overview: 'मेरी झलक', orders: 'Mere orders', favourites: 'Pasandida', addresses: 'मेरे पते', profile: 'Profile settings', support: 'मदद चाहिए?' }
  
  // Real data from backend
  const [stats, setStats] = useState({ totalOrders: 0, totalSpent: 0, savedFavorites: 0 })
  const [orders, setOrders] = useState<dashboardService.Order[]>([])
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoadingData(true)
        const [statsData, ordersData] = await Promise.all([
          dashboardService.fetchDashboardStats(),
          dashboardService.fetchUserOrders()
        ])
        setStats(statsData)
        setOrders(ordersData)
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
      } finally {
        setLoadingData(false)
      }
    }

    fetchDashboardData()
  }, [])

  return <section className="dashboard-page">
    <aside className="dashboard-nav">
      <button className="dashboard-logo" onClick={onShop}>GUD<span>STUFF</span></button>
      <nav>
        <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}><Icon name="user" />Overview</button>
        <button className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}><Icon name="bag" />Orders {orders.length > 0 && <b>{orders.length}</b>}</button>
        <button className={activeTab === 'favourites' ? 'active' : ''} onClick={() => setActiveTab('favourites')}><Icon name="heart" />Favourites {stats.savedFavorites > 0 && <b>{stats.savedFavorites}</b>}</button>
        <button className={activeTab === 'addresses' ? 'active' : ''} onClick={() => setActiveTab('addresses')}><Icon name="pin" />Addresses</button>
        <button className={activeTab === 'profile' ? 'active' : ''} onClick={() => setActiveTab('profile')}><Icon name="user" />Profile Settings</button>
        <button className={activeTab === 'support' ? 'active' : ''} onClick={() => setActiveTab('support')}><Icon name="phone" />Help & Support</button>
      </nav>
      <div className="dashboard-nav-bottom">
        <button className="back-to-store" onClick={onShop}>← Back to store</button>
        <div className="dashboard-person"><div className="dashboard-avatar">{userName[0]}</div><div><h3>{userName}</h3><p>{userEmail}</p></div></div>
        <button className="logout" onClick={onLogout}><span>↪</span> Log out</button>
      </div>
    </aside>
    <div className="dashboard-main">
      <div className="dashboard-mobile-head"><button className="dashboard-logo" onClick={onShop}>GUD<span>STUFF</span></button><select value={activeTab} onChange={(e) => setActiveTab(e.target.value as typeof activeTab)}>{Object.entries(tabNames).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></div>

      {activeTab === 'overview' && <>
        <div className="dashboard-heading"><div><p className="eyebrow">मेरा GUD SPACE</p><h1>नमस्ते, <em>{userName}!</em></h1><p>Aapki sweetness journey, ek nazar mein.</p></div><button onClick={onShop}>Phir se shop karein <Icon name="arrow" /></button></div>
        <div className="dashboard-stats"><article><span>{stats.totalOrders.toString().padStart(2, '0')}</span><p>Total orders<small>Since joining</small></p></article><article><span>₹{(stats.totalSpent / 1000).toFixed(1)}k</span><p>Total spent<small>Across all orders</small></p></article><article><span>{stats.savedFavorites.toString().padStart(2, '0')}</span><p>Saved favourites<small>Your quick picks</small></p></article></div>
        <div className="dashboard-grid">
          <section className="recent-order">
            <div className="dashboard-section-head"><div><p className="eyebrow">LIVE ORDER • GS2027</p><h2>आपका order रास्ते में है।</h2></div><span className="in-transit">IN TRANSIT</span></div>
            <div className="delivery-callout"><Icon name="truck" /><div><small>EXPECTED DELIVERY</small><strong>18 June, Tuesday</strong><span>Shipment left Pune hub at 8:30 AM</span></div></div>
            <div className="premium-track"><div className="complete"><i><Icon name="check" /></i><span><strong>Order confirmed</strong><small>14 Jun • 10:42 AM</small></span></div><div className="complete"><i><Icon name="check" /></i><span><strong>Packed with care</strong><small>15 Jun • 04:15 PM</small></span></div><div className="current"><i><Icon name="truck" /></i><span><strong>On the way</strong><small>16 Jun • 08:30 AM</small></span></div><div><i /><span><strong>Delivered</strong><small>Expected 18 Jun</small></span></div></div>
            <div className="tracking-actions"><button onClick={onTrack}>Full tracking dekhein <Icon name="arrow" /></button><span>Everyday Gud Duo • 2 items • ₹478</span></div>
          </section>
          <section className="demand-card"><div className="demand-head"><div><p className="eyebrow">HIGH IN DEMAND</p><h2>सबसे ज़्यादा पसंद किए गए</h2></div><span>LIVE</span></div>
            {[products[0], products[4], products[7]].map((product, index) => <article key={product.name}><div className={`demand-pack visual-${product.tone}`}><Pack tone={product.tone} title={product.name.split(' ')[0]} small /></div><div><small>#{index + 1} BESTSELLER</small><h3>{product.name}</h3><p>{['1,280', '940', '810'][index]} sold this month</p></div><button onClick={() => onAdd(product.name)}>+</button></article>)}
            <button className="all-bestsellers" onClick={onShop}>View all bestsellers <Icon name="arrow" /></button>
          </section>
        </div>
        <section className="dashboard-help"><div><Icon name="phone" /><span><strong>कुछ पूछना है?</strong>Our care team is happy to help.</span></div><button onClick={() => setActiveTab('support')}>Humse baat karein</button></section>
      </>}

      {activeTab === 'orders' && <div className="dashboard-tab">
        <div className="dashboard-tab-head"><div><p className="eyebrow">ORDER HISTORY</p><h1>आपके <em>orders.</em></h1><p>Past purchases, invoices aur live tracking ek jagah.</p></div><button onClick={onShop}>Naya order karein <Icon name="arrow" /></button></div>
        {loadingData ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>Loading orders...</div>
        ) : orders.length > 0 ? (
          <div className="order-list">{orders.map((order) => {
            const orderDate = new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
            const itemsSummary = order.items.map(item => `${item.productName} × ${item.quantity}`).join(', ')
            return <article key={order._id}><div className="order-list-pack visual-gold"><Pack tone="gold" title="GUD" small /></div><div className="order-list-info"><div><span>{order.orderNumber}</span><small>{orderDate}</small></div><h3>{order.items[0]?.productName || 'Order'}</h3><p>{itemsSummary}</p></div><div className="order-list-status"><span className={order.status === 'delivered' ? 'delivered' : ''}>{order.status}</span><strong>₹{order.total}</strong><button onClick={order.status === 'delivered' ? onShop : onTrack}>{order.status === 'delivered' ? 'Phir se mangayein' : 'Track karein'}</button></div></article>
          })}</div>
        ) : (
          <div style={{ padding: '60px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📦</div>
            <h3 style={{ marginBottom: '8px' }}>Abhi tak koi order nahi</h3>
            <p style={{ color: '#666', marginBottom: '24px' }}>Apna pehla order place karein aur wholesome goodness ghar par mangayein.</p>
            <button onClick={onShop} style={{ padding: '12px 24px', background: 'var(--orange)', color: 'white', border: 'none', borderRadius: '24px', cursor: 'pointer', fontWeight: 600 }}>Shopping shuru karein</button>
          </div>
        )}
      </div>}

      {activeTab === 'favourites' && <div className="dashboard-tab">
        <div className="dashboard-tab-head"><div><p className="eyebrow">SAVED WITH LOVE</p><h1>आपकी <em>pasand.</em></h1><p>Jo dil ko bhaaye, woh yahan mil jaaye.</p></div><button onClick={onShop}>Aur dekhein <Icon name="arrow" /></button></div>
        <div className="favourite-grid">{[products[0], products[4]].map((product) => <article key={product.name}><div className={`favourite-visual visual-${product.tone}`}><button aria-label="Remove favourite">♥</button><Pack tone={product.tone} title={product.name.split(' ')[0]} small /></div><small>{product.category}</small><h3>{product.name}</h3><p>{product.hindi}</p><div><strong>₹{product.price}</strong><button onClick={() => onAdd(product.name)}>Bag mein daalein</button></div></article>)}</div>
      </div>}

      {activeTab === 'addresses' && <div className="dashboard-tab">
        <div className="dashboard-tab-head"><div><p className="eyebrow">SAVED ADDRESSES</p><h1>आपके <em>पते।</em></h1><p>Delivery ko fast aur easy banayein.</p></div><button onClick={() => setShowAddressForm(!showAddressForm)}>{showAddressForm ? 'Form band karein' : '+ Naya pata jodein'}</button></div>
        {showAddressForm && <form className="address-form" onSubmit={(e) => { e.preventDefault(); setShowAddressForm(false) }}><label>Naam<input required placeholder="Full name" /></label><label>Phone<input required placeholder="+91" /></label><label className="wide">पूरा पता<input required placeholder="House, street, area" /></label><label>City<input required placeholder="City" /></label><label>PIN code<input required placeholder="000000" /></label><button type="submit">Pata save karein</button></form>}
        <div className="address-grid"><article className="default"><span>DEFAULT</span><Icon name="pin" /><h3>घर</h3><p>{userName}<br />402, Gulmohar Residency<br />Baner, Pune — 411045<br />+91 98765 43210</p><div><button>Edit karein</button><button>Hata dein</button></div></article><article><Icon name="pin" /><h3>Office</h3><p>{userName}<br />A-12, Green Business Park<br />Hinjewadi, Pune — 411057<br />+91 98765 43210</p><div><button>Edit karein</button><button>Hata dein</button></div></article></div>
      </div>}

      {activeTab === 'profile' && <div className="dashboard-tab">
        <div className="dashboard-tab-head"><div><p className="eyebrow">ACCOUNT DETAILS</p><h1>आपकी <em>profile.</em></h1><p>Personal details aur preferences update karein.</p></div></div>
        <form className="profile-form" onSubmit={(e) => { e.preventDefault(); setProfileSaved(true); window.setTimeout(() => setProfileSaved(false), 2500) }}>
          <div className="profile-avatar">{userName[0]}<button type="button">Photo badlein</button></div>
          <label>पूरा नाम<input defaultValue={userName} /></label><label>Email address<input type="email" defaultValue={userEmail} /></label><label>Phone number<input defaultValue="+91 98765 43210" /></label><label>Birthday<input type="date" defaultValue="1995-08-15" /></label>
          <fieldset><legend>Language preference</legend><label><input type="radio" name="language" defaultChecked /> Hindi + English</label><label><input type="radio" name="language" /> English</label></fieldset>
          <label className="profile-check"><input type="checkbox" defaultChecked /> Offers aur new launches WhatsApp par bhejein</label>
          <button type="submit">{profileSaved ? '✓ Changes save ho gaye' : 'Changes save karein'}</button>
        </form>
      </div>}

      {activeTab === 'support' && <div className="dashboard-tab">
        <div className="dashboard-tab-head"><div><p className="eyebrow">GUD CARE</p><h1>हम हैं <em>आपके साथ।</em></h1><p>Order, product ya kuch aur—bina jhijhak poochhein.</p></div></div>
        <div className="support-options"><a href="https://wa.me/919876543210" target="_blank" rel="noreferrer"><BrandIcon name="whatsapp" /><h3>WhatsApp karein</h3><p>Usually replies in 10 minutes</p><span>Chat shuru karein →</span></a><a href="tel:+919876543210"><Icon name="phone" /><h3>Call karein</h3><p>Mon–Sat, 9 AM to 7 PM</p><span>+91 98765 43210</span></a><a href="mailto:hello@gudstuff.in"><Icon name="mail" /><h3>Email bhejein</h3><p>We reply within 24 hours</p><span>hello@gudstuff.in</span></a></div>
        <form className="support-ticket" onSubmit={(e) => e.preventDefault()}><div><p className="eyebrow">RAISE A REQUEST</p><h2>हमें बताइए।</h2></div><label>Topic<select><option>Order issue</option><option>Product question</option><option>Return / refund</option><option>Feedback</option></select></label><label>Message<textarea rows={4} placeholder="Apni query yahan likhein..." /></label><button type="submit">Request bhejein</button></form>
      </div>}
    </div>
  </section>
}

function SearchOverlay({ onClose, onAdd }: { onClose: () => void; onAdd: (name: string) => void }) {
  const [query, setQuery] = useState('')
  const results = query.trim() ? products.filter((product) => `${product.name} ${product.hindi} ${product.category} ${product.note}`.toLowerCase().includes(query.toLowerCase())) : products.slice(0, 4)
  return <div className="search-overlay">
    <div className="search-top"><div className="search-input"><Icon name="search" /><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Gud, chikki ya gift box खोजें..." /><button onClick={() => setQuery('')}>{query && 'Saaf karein'}</button></div><button className="search-close" onClick={onClose}><Icon name="close" /></button></div>
    <div className="search-body"><p className="eyebrow">{query ? `"${query}" के लिए ${results.length} नतीजे` : 'अभी पसंदीदा • Popular right now'}</p>
      {results.length ? <div className="search-results">{results.map((product) => <article key={product.name}><div className={`search-pack visual-${product.tone}`}><Pack tone={product.tone} title={product.name.split(' ')[0]} small /></div><div><small>{product.category}</small><h3>{product.name}</h3><p>{product.hindi}</p><strong>₹{product.price}</strong></div><button onClick={() => onAdd(product.name)}>Bag mein daalein +</button></article>)}</div> : <div className="no-results"><span>✦</span><h2>कुछ नहीं मिला</h2><p>"powder", "ginger" ya "gift" try karein.</p></div>}
    </div>
  </div>
}

function CartDrawer({ items, onClose, updateQuantity, removeItem, onCheckout, onShop }: { items: CartItem[]; onClose: () => void; updateQuantity: (name: string, change: number) => void; removeItem: (name: string) => void; onCheckout: () => void; onShop: () => void }) {
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  return <div className="drawer-backdrop" onMouseDown={onClose}><aside className="cart-drawer" onMouseDown={(e) => e.stopPropagation()}>
    <div className="cart-head"><div><p className="eyebrow">Your bag / आपका थैला</p><h2>{items.length ? 'अच्छी पसंद!' : 'थैला खाली है।'}</h2></div><button onClick={onClose}><Icon name="close" /></button></div>
    {items.length ? <><div className="shipping-meter"><p>{subtotal >= 499 ? 'आपका delivery free है!' : `Free delivery के लिए ₹${499 - subtotal} और`}</p><div><span style={{ width: `${Math.min(100, subtotal / 4.99)}%` }} /></div></div>
      <div className="cart-items">{items.map(({ product, quantity }) => <article key={product.name}><div className={`cart-pack visual-${product.tone}`}><Pack tone={product.tone} title={product.name.split(' ')[0]} small /></div><div className="cart-item-info"><small>{product.size}</small><h3>{product.name}</h3><p>{product.hindi}</p><button className="remove-item" onClick={() => removeItem(product.name)}>Hata dein</button></div><div className="cart-item-end"><strong>₹{product.price * quantity}</strong><div className="quantity"><button onClick={() => updateQuantity(product.name, -1)}>−</button><span>{quantity}</span><button onClick={() => updateQuantity(product.name, 1)}>+</button></div></div></article>)}</div>
      <div className="cart-summary"><div><span>कुल राशि / Subtotal</span><strong>₹{subtotal}</strong></div><p>Delivery aur discount checkout par calculate honge</p><button onClick={onCheckout}>Secure checkout karein <span>₹{subtotal}</span></button><small><Icon name="check" /> Safe payment • आसान सहायता • Farm fresh</small></div>
    </> : <div className="empty-cart"><div className="empty-bag"><Icon name="bag" /></div><p>Abhi yahan kuch nahi hai.<br />Apni daily sweetness chuniye.</p><button onClick={onShop}>Saare products dekhein <Icon name="arrow" /></button></div>}
  </aside></div>
}

export default function App() {
  const { user, loading: authLoading, error: authError, login, register, logout } = useAuth()
  
  // Debug: Log user state whenever it changes
  useEffect(() => {
    console.log('🔍 App component - Current user:', user)
    if (user) {
      console.log('👤 User name:', user.name)
      console.log('📧 User email:', user.email)
    }
  }, [user])
  
  const [page, setPage] = useState<'home' | 'shop' | 'login' | 'signup' | 'dashboard' | 'admin' | 'verify-email'>('home')
  
  // Detect verify-email URL on mount
  useEffect(() => {
    const path = window.location.pathname
    if (path.includes('/verify-email/')) {
      setPage('verify-email')
    }
  }, [])
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [trackerOpen, setTrackerOpen] = useState(false)
  const [trackingId, setTrackingId] = useState('')
  const [trackingResult, setTrackingResult] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [favorites, setFavorites] = useState<Set<string>>(new Set())

  const toggleFavorite = (productName: string) => {
    setFavorites((prev) => {
      const newFavorites = new Set(prev)
      if (newFavorites.has(productName)) {
        newFavorites.delete(productName)
      } else {
        newFavorites.add(productName)
      }
      return newFavorites
    })
  }

  const addToCart = (name: string) => {
    const product = products.find((item) => item.name === name)
    if (!product) return
    setCart((current) => {
      const existing = current.find((item) => item.product.name === name)
      return existing ? current.map((item) => item.product.name === name ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { product, quantity: 1 }]
    })
    setToast(`${name} added to your bag`)
    window.setTimeout(() => setToast(''), 2200)
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const updateQuantity = (name: string, change: number) => setCart((current) => current.map((item) => item.product.name === name ? { ...item, quantity: item.quantity + change } : item).filter((item) => item.quantity > 0))
  const removeItem = (name: string) => setCart((current) => current.filter((item) => item.product.name !== name))
  const showPage = (nextPage: typeof page) => { setPage(nextPage); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  const scrollTo = (id: string) => {
    if (page !== 'home') {
      setPage('home')
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 50)
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }
    setMenuOpen(false)
  }

  const openShop = () => {
    showPage('shop')
  }

  const handleLogin = async (email: string, password: string) => {
    try {
      setSuccessMessage(null)
      const loggedInUser = await login(email, password)
      setToast('Welcome back!')
      
      // Check if user is admin
      if (loggedInUser.role === 'admin') {
        showPage('admin')
      } else {
        showPage('dashboard')
      }
    } catch (error) {
      // Error is already set in AuthContext
    }
  }

  const handleRegister = async (name: string, email: string, password: string) => {
    try {
      setSuccessMessage(null)
      const result = await register(name, email, password)
      setSuccessMessage(result.message)
      setToast('Account created! Check your email for OTP.')
      // AuthPage will handle OTP verification internally
    } catch (error) {
      // Error is already set in AuthContext
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      showPage('home')
      setToast('You have been logged out')
    } catch (error) {
      // Error is already set in AuthContext
    }
  }

  // Show loading screen while restoring session
  if (authLoading) {
    return (
      <main style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>GUD<span style={{ fontWeight: 300 }}>STUFF</span></div>
          <div>Loading...</div>
        </div>
      </main>
    )
  }

  return (
    <main>
      {page !== 'dashboard' && page !== 'admin' && page !== 'login' && page !== 'signup' && page !== 'verify-email' && <>
      <div className="announcement"><span className="promo-pill">2027 स्वागत OFFER</span> <b>SHUDDH20</b> lagayein, 20% bachayein <span>•</span> ₹499 se upar free delivery</div>
      <header className="nav">
        <button className="logo" onClick={() => scrollTo('home')} aria-label="Gud Stuff home">
          GUD<span>STUFF</span><sup>®</sup>
        </button>
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'} aria-label="Main navigation">
          <button onClick={openShop}>दुकान / Shop</button>
          <button onClick={() => scrollTo('story')}>हमारी कहानी</button>
          <button onClick={() => scrollTo('why')}>Why Gud?</button>
          <button onClick={() => scrollTo('journal')}>मीठी बातें</button>
          <button onClick={() => scrollTo('contact')}>बात करें</button>
          <button className="mobile-account-link" onClick={() => showPage(user ? (user.role === 'admin' ? 'admin' : 'dashboard') : 'login')}>{user ? (user.role === 'admin' ? 'Admin Panel' : 'Mera dashboard') : 'Login / खाता'}</button>
        </nav>
        <div className="nav-actions">
          <button className="track-nav" onClick={() => setTrackerOpen(true)}>
            <Icon name="truck" />
            <span>Order track karein</span>
          </button>
          <button className="search-button" aria-label="Search" onClick={() => setSearchOpen(true)}>
            <Icon name="search" />
          </button>
          {user ? (
            <button className="desktop-icon" aria-label="Account" onClick={() => showPage(user.role === 'admin' ? 'admin' : 'dashboard')}>
              <Icon name="user" />
            </button>
          ) : (
            <div className="auth-buttons">
              <button className="login-btn" onClick={() => showPage('login')}>Login</button>
              <button className="signup-btn" onClick={() => showPage('signup')}>Sign Up</button>
            </div>
          )}
          <button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`Shopping bag with ${cartCount} items`}>
            <Icon name="bag" />
            <span>{cartCount}</span>
          </button>
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </header>
      </>}

      {page === 'shop' ? <ShopPage addToCart={addToCart} goHome={() => showPage('home')} goContact={() => scrollTo('contact')} /> :
      page === 'login' || page === 'signup' ? <AuthPage mode={page} onHome={() => showPage('home')} onSwitch={() => showPage(page === 'login' ? 'signup' : 'login')} onLogin={handleLogin} onRegister={handleRegister} onDashboard={() => showPage(user?.role === 'admin' ? 'admin' : 'dashboard')} loading={authLoading} error={authError} successMessage={successMessage} /> :
      page === 'verify-email' ? <VerifyEmailPage onHome={() => showPage('home')} onLogin={() => showPage('login')} /> :
      page === 'admin' ? <AdminDashboard userName={user?.name || 'Admin'} onLogout={handleLogout} onShop={() => showPage('home')} /> :
      page === 'dashboard' ? <Dashboard userName={user?.name || 'User'} userEmail={user?.email || ''} onShop={openShop} onLogout={handleLogout} onTrack={() => setTrackerOpen(true)} onAdd={addToCart} /> : <>
      <section className="hero" id="home">
        <img src={heroImage} alt="Golden jaggery cubes, powder and sugarcane on a sunlit table" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="eyebrow">Purani samajh. Nayi pehchaan.</p>
          <h1>Kal ki sehat.<br /><em>Aaj ka swaad.</em></h1>
          <p>Dadi maa ki samajh, 2027 ki purity. Farm-fresh sugarcane se bana chemical-free gud—modern life ke liye India ka original superfood.</p>
          <button className="primary" onClick={openShop}>Abhi shop karein <Icon name="arrow" /></button>
        </div>
        <div className="hero-stamp"><span>FROM</span><strong>FARM</strong><span>TO YOU</span></div>
      </section>

      <section className="marquee" aria-label="Brand promises">
        <div>शुद्ध भी • स्वादिष्ट भी • SULPHUR FREE • किसान से सीधा • PLASTIC CONSCIOUS • शुद्ध भी • स्वादिष्ट भी • SULPHUR FREE • किसान से सीधा</div>
      </section>

      <section className="benefit-strip" aria-label="Our promises">
        {benefits.map(([icon, text]) => (
          <div key={text}><span><Icon name={icon} /></span><p>{text}</p></div>
        ))}
      </section>

      <section className="promo-grid section" aria-label="Promotional offers">
        <article className="promo-card promo-combo">
          <div><span>परिवार COMBO</span><h3>घर की मिठास,<br />ab aur wholesome.</h3><p>3 रोज़ के favourites, सिर्फ़ ₹599</p><button onClick={openShop}>Combo abhi lein <Icon name="arrow" /></button></div>
          <div className="mini-packs"><Pack tone="gold" title="CUBES" small /><Pack tone="green" title="POWDER" small /></div>
        </article>
        <article className="promo-card promo-subscribe">
          <div className="promo-round">#1<br /><strong>LOVED</strong></div>
          <span>HIGH IN DEMAND • 1,280 SOLD</span><h3>Sabka favourite,<br /><em>Classic Gud Cubes.</em></h3><p>Rich, clean aur har kitchen ka everyday hero.</p>
          <div className="promo-bestseller-pack"><Pack tone="gold" title="CLASSIC CUBES" small /></div>
          <button onClick={() => addToCart('Classic Jaggery Cubes')}>Bestseller bag mein daalein <Icon name="arrow" /></button>
        </article>
      </section>

      <section className="products section" id="shop">
        <div className="section-heading">
          <div><p className="eyebrow">अपनी मिठास चुनिए • Pick your ritual</p><h2>घर का भरोसा,<br /><em>har pack mein.</em></h2></div>
          <button className="text-link" onClick={openShop}>Saara collection dekhein <Icon name="arrow" /></button>
        </div>
        <div className="product-grid">
          {products.slice(0, 4).map((product) => (
            <article className="product-card" key={product.name}>
              <div className={`product-visual visual-${product.tone}`}>
                <span className={product.inStock ? 'stock-label in-stock' : 'stock-label out-of-stock'}>
                  {product.inStock ? 'In Stock' : 'Out of Stock'}
                </span>
                <button 
                  className="favorite-btn" 
                  onClick={() => toggleFavorite(product.name)}
                  aria-label={favorites.has(product.name) ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
                >
                  {favorites.has(product.name) ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  )}
                </button>
                <div className="grain grain-one" /><div className="grain grain-two" />
                <Pack tone={product.tone} title={product.name.replace('Jaggery', '').trim()} />
              </div>
              <div className="product-info">
                <div><h3>{product.name}</h3><p>{product.note}</p><span>{product.size}</span></div>
                <div className="product-buy">
                  <strong>₹{product.price}</strong>
                  <div className="product-actions">
                    <button className="details-btn" onClick={() => alert(`Details for ${product.name} coming soon!`)}>Details</button>
                    <button onClick={() => addToCart(product.name)}>Bag mein +</button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="why section" id="why">
        <div className="why-title">
          <p className="eyebrow">हर मिठास एक जैसी नहीं • Know the difference</p>
          <h2>असली मिठास।<br /><em>Zero shortcuts.</em></h2>
          <p>Wahi sweetness jis par dadi ko bharosa tha—धीरे पका, साफ़ रखा और प्राकृतिक अच्छाई से भरपूर।</p>
          <button className="dark-button">Gud kyun choose karein? <Icon name="arrow" /></button>
        </div>
        <div className="why-points">
          <article><span>01</span><div><Icon name="leaf" /><h3>Single origin cane</h3><p>Fresh sugarcane sourced directly from partner farms in Maharashtra.</p></div></article>
          <article><span>02</span><div><Icon name="sun" /><h3>Slow cooked goodness</h3><p>Made in small batches over a gentle fire to keep the minerals intact.</p></div></article>
          <article><span>03</span><div><Icon name="check" /><h3>Nothing to hide</h3><p>No sulphur, no refined sugar, no preservatives. The way gud should be.</p></div></article>
        </div>
      </section>

      <section className="story" id="story">
        <div className="story-image">
          <img src={artisanImage} alt="Traditional artisan pouring fresh jaggery into wooden moulds" />
          <div className="story-card"><small>OUR PROMISE</small><strong>Honest food.<br />Happy people.</strong></div>
        </div>
        <div className="story-copy">
          <p className="eyebrow">मिट्टी से जुड़ी • Modern goodness</p>
          <h2>परंपरा जो आज भी<br /><em>outperform kare.</em></h2>
          <p>Modernisation ne convenience di, par kai asli cheezein peeche chhoot gayin. Hum centuries-old kolhu craft ko food-safety checks, cleaner packaging aur direct sourcing ke saath future-ready bana rahe hain.</p>
          <div className="story-stats">
            <div><strong>100%</strong><span>natural</span></div>
            <div><strong>12+</strong><span>farm partners</span></div>
            <div><strong>4.9</strong><span>happy rating</span></div>
          </div>
          <button className="primary story-button">Hamari kahani padhein <Icon name="arrow" /></button>
        </div>
      </section>

      <section className="comparison section">
        <div className="comparison-copy"><p className="eyebrow">हर दिन बेहतर चुनें • Choose better</p><h2>सफ़ेद चीनी से<br /><em>rishta thoda kam.</em></h2><p>Gud Stuff भोजन है, factory formula नहीं। Naturally occurring minerals, fuller taste aur zero chemical refining.</p></div>
        <div className="compare-table">
          <div className="compare-head"><span></span><strong>GUD STUFF</strong><b>REFINED SUGAR</b></div>
          {[
            ['Processing', 'Slow cooked', 'Chemically refined'],
            ['Sulphur', 'Zero added', 'Often processed'],
            ['Source', 'Traceable farms', 'Industrial'],
            ['Packaging', 'Lower plastic', 'Conventional'],
          ].map((row) => <div className="compare-row" key={row[0]}><span>{row[0]}</span><strong><Icon name="check" />{row[1]}</strong><b>{row[2]}</b></div>)}
        </div>
      </section>

      <section className="marketplaces section">
        <div><p className="eyebrow">जहाँ आप चाहें, वहीं से खरीदें</p><h2>Hum yahan bhi <em>mil jayenge.</em></h2></div>
        <div className="market-grid">
          <a href="https://www.amazon.in/" target="_blank" rel="noreferrer"><small>यहाँ भी उपलब्ध</small><div className="market-brand"><BrandIcon name="amazon" /><strong>amazon<span>.in</span></strong></div><Icon name="arrow" /></a>
          <a href="https://www.flipkart.com/" target="_blank" rel="noreferrer"><small>SHOP KAREIN</small><div className="market-brand"><BrandIcon name="flipkart" /><strong className="flipkart">Flipkart</strong></div><Icon name="arrow" /></a>
          <button className="market-direct" onClick={openShop}><small>सबसे अच्छा अनुभव</small><div className="market-brand"><span className="mini-brand">G</span><strong>GUD STUFF</strong></div><Icon name="arrow" /></button>
        </div>
      </section>

      <section className="reviews section">
        <div className="reviews-head"><p className="eyebrow">2,400+ परिवारों से 4.9 ★</p><h2>भारत कहता है, <em>"bilkul ghar jaisa."</em></h2></div>
        <div className="review-grid">
          {[
            ['"Tea mein sugar replace kiya and honestly taste aur better ho gaya. Packaging bhi top class!"', 'Ritika S.', 'Mumbai'],
            ['"Maa ko purity sabse important hai. Unhone ek bite mein approve kar diya—uske baad se monthly order."', 'Abhishek K.', 'Jaipur'],
            ['"Clean ingredients, thoughtful brand and my kids love the ginger bites. Rare healthy win!"', 'Neha A.', 'Bengaluru'],
          ].map(([quote, name, city]) => <article key={name}><div className="stars">★★★★★</div><blockquote>{quote}</blockquote><div><span>{name.slice(0, 1)}</span><p><strong>{name}</strong><small>Verified buyer • {city}</small></p></div></article>)}
        </div>
      </section>

      <section className="journal section" id="journal">
        <div className="section-heading">
          <div><p className="eyebrow">कुछ मीठी बातें • Food for thought</p><h2>हमारी मीठी <em>journal.</em></h2></div>
          <button className="text-link">Sab padhein <Icon name="arrow" /></button>
        </div>
        <div className="journal-grid">
          <article><div className="journal-art art-one"><span>GUD<br />TO<br />KNOW</span></div><small>WELLNESS • 4 MIN</small><h3>Jaggery vs sugar: what really changes?</h3></article>
          <article><div className="journal-art art-two"><Pack tone="green" title="POWDER" small /></div><small>RECIPES • 6 MIN</small><h3>3 easy swaps for a naturally sweeter day</h3></article>
          <article><div className="journal-art art-three"><span>खेत<br /><i>to</i><br />kitchen</span></div><small>OUR WORLD • 5 MIN</small><h3>Meet the hands behind your jaggery</h3></article>
        </div>
      </section>

      <section className="support section">
        <div className="support-intro"><p className="eyebrow">बात एकदम साफ़ • No confusion</p><h2>सवाल आपके। <em>Jawab yahan.</em></h2><p>Products, delivery aur storage ke common questions. Aur kuch ho, toh hum bas ek message door hain.</p></div>
        <div className="faq-list">
          {[
            ['Kya aapka jaggery 100% chemical-free hai?', 'Haan. Humara gud sulphur, artificial colour, flavour aur preservatives ke bina banaya jata hai. Har batch quality checked hai.'],
            ['Order kitne din mein deliver hoga?', 'Metro cities mein 2–4 working days aur baaki India mein 4–7 working days. Dispatch ke baad tracking link share hota hai.'],
            ['Jaggery ko store kaise karein?', 'Pack ko tightly seal karke cool, dry place par rakhein. Moisture se door rakhne par taste aur texture best rehta hai.'],
            ['COD aur returns available hain?', 'Selected pincodes par COD available hai. Damaged ya incorrect order ke liye delivery ke 48 hours ke andar support team se contact karein.'],
          ].map(([q, a], i) => <article className={openFaq === i ? 'open' : ''} key={q}><button onClick={() => setOpenFaq(openFaq === i ? -1 : i)}><span>{q}</span><b>{openFaq === i ? '−' : '+'}</b></button><div><p>{a}</p></div></article>)}
        </div>
      </section>

      <section className="contact section" id="contact">
        <div className="contact-info">
          <p className="eyebrow">सीधे दिल से • Directly</p><h2>आइए, बात करें <em>good food ki.</em></h2><p>Order help, wholesale, gifting ya bas ek hello—hamari small team personally reply karti hai.</p>
          <div className="contact-cards">
            <a href="mailto:hello@gudstuff.in"><Icon name="mail" /><span><small>EMAIL US</small>hello@gudstuff.in</span></a>
            <a href="tel:+919876543210"><Icon name="phone" /><span><small>CALL / WHATSAPP</small>+91 98765 43210</span></a>
            <div><Icon name="pin" /><span><small>OUR HOME</small>Pune, Maharashtra, India</span></div>
          </div>
          <div className="social-row"><span>Follow our journey</span><a href="https://instagram.com" target="_blank" rel="noreferrer"><BrandIcon name="instagram" />Instagram</a><a href="https://youtube.com" target="_blank" rel="noreferrer"><BrandIcon name="youtube" />YouTube</a><a href="https://facebook.com" target="_blank" rel="noreferrer"><BrandIcon name="facebook" />Facebook</a></div>
        </div>
        <form className="contact-form" onSubmit={(e) => { e.preventDefault(); setToast('Message mil gaya! We will reply within 24 hours.') }}>
          <div><label>Name / Naam</label><input required placeholder="Aapka naam" /></div>
          <div><label>Email</label><input required type="email" placeholder="you@email.com" /></div>
          <div><label>Phone</label><input required type="tel" placeholder="+91" /></div>
          <div><label>I need help with</label><select><option>My order</option><option>Product question</option><option>Wholesale / gifting</option><option>Something else</option></select></div>
          <div className="full"><label>Your message</label><textarea required rows={4} placeholder="Bataiye, hum kaise help karein?" /></div>
          <button className="primary" type="submit">Message bhejein <Icon name="arrow" /></button>
        </form>
      </section>

      <section className="newsletter">
        <span className="newsletter-sun">✦</span>
        <div><p className="eyebrow">अच्छी खबरें, no spam</p><h2>हमारे मीठे से <em>circle mein aayein.</em></h2><p>Fresh stories, nourishing ideas aur new launches sabse pehle.</p></div>
        <form onSubmit={(e) => { e.preventDefault(); setToast('Welcome to the sweet circle!') }}>
          <input type="email" required placeholder="Your email address" aria-label="Email address" />
          <button type="submit"><Icon name="arrow" /><span>Jud jaayein</span></button>
        </form>
      </section>
      </>}

      {page !== 'dashboard' && page !== 'admin' && page !== 'login' && page !== 'signup' && page !== 'verify-email' && <><footer>
        <div className="footer-brand"><div className="logo">GUD<span>STUFF</span><sup>®</sup></div><h3>पुरानी मिठास।<br /><em>नयी सोच।</em></h3><p>Real jaggery for modern lives.<br />Made in India, with heart.</p></div>
        <div><h4>SHOP / दुकान</h4><button onClick={openShop}>Saare products</button><button onClick={openShop}>Sabse pasandida</button><button onClick={openShop}>उपहार पेटियाँ</button></div>
        <div><h4>जानें / LEARN</h4><a href="#story">हमारी कहानी</a><a href="#why">Gud kyun?</a><a href="#journal">मीठी बातें</a></div>
        <div><h4>मदद / HELP</h4><a href="#contact">Humse baat karein</a><button onClick={() => setTrackerOpen(true)}>Order track karein</button><a href="#contact">आम सवाल</a></div>
        <div className="footer-social"><h4>हमसे जुड़ें / FOLLOW</h4><div><a href="https://instagram.com" target="_blank" rel="noreferrer"><BrandIcon name="instagram" /><span>Instagram</span></a><a href="https://facebook.com" target="_blank" rel="noreferrer"><BrandIcon name="facebook" /><span>Facebook</span></a><a href="https://youtube.com" target="_blank" rel="noreferrer"><BrandIcon name="youtube" /><span>YouTube</span></a><a href="https://wa.me/919876543210" target="_blank" rel="noreferrer"><BrandIcon name="whatsapp" /><span>WhatsApp</span></a></div></div>
      </footer>
      <div className="footer-bottom"><span>© 2027 Gud Stuff Foods</span><span>गोपनीयता • Terms</span><span>भारत में प्यार से बना</span></div></>}

      {toast && <div className="toast"><Icon name="check" />{toast}</div>}
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} onAdd={(name) => { addToCart(name); setSearchOpen(false); setCartOpen(true) }} />}
      {cartOpen && <CartDrawer items={cart} onClose={() => setCartOpen(false)} updateQuantity={updateQuantity} removeItem={removeItem} onShop={() => { setCartOpen(false); openShop() }} onCheckout={() => { setCartOpen(false); if (!user) showPage('login'); else { setToast('Checkout demo ready—order summary confirmed!'); setPage('dashboard') } }} />}
      {trackerOpen && <div className="modal-backdrop" onMouseDown={() => setTrackerOpen(false)}>
        <section className="track-modal" role="dialog" aria-modal="true" aria-label="Track your order" onMouseDown={(e) => e.stopPropagation()}>
          <button className="modal-close" onClick={() => setTrackerOpen(false)} aria-label="Close"><Icon name="close" /></button>
          <span className="modal-icon"><Icon name="truck" /></span><p className="eyebrow">अपनी मिठास का सफ़र देखें</p><h2>Order kahan <em>pahuncha?</em></h2><p>Order ID daaliye. Demo ke liye <b>GS2027</b> try karein.</p>
          <form onSubmit={(e) => { e.preventDefault(); setTrackingResult(true) }}><input value={trackingId} onChange={(e) => { setTrackingId(e.target.value); setTrackingResult(false) }} required placeholder="e.g. GS2027" /><button type="submit">Track karein <Icon name="arrow" /></button></form>
          {trackingResult && <div className="tracking-result"><div><Icon name="check" /><span><strong>Order confirmed</strong><small>Today, 10:42 AM</small></span></div><div className="active"><Icon name="truck" /><span><strong>On the way</strong><small>Expected delivery: 18 June</small></span></div><div><span className="track-dot" /><span><strong>Delivered</strong><small>Coming soon</small></span></div></div>}
        </section>
      </div>}
    </main>
  )
}
