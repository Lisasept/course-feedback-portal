
import { useState } from 'react'
import './App.css'

const categories = ['Teaching', 'Content', 'Pace', 'Overall']

function StudentArtwork({ small = false }: { small?: boolean }) {
  return (
    <svg viewBox="0 0 520 350" role="img" aria-label="Students giving five-star feedback">
      <circle cx="270" cy="175" r="150" fill="#A68BFF" opacity=".27" />
      <circle cx="390" cy="95" r="62" fill="#C6B5FF" opacity=".35" />

      <rect x="125" y="75" width="290" height="215" rx="24" fill="#E9E5FF" />
      <rect x="140" y="90" width="260" height="185" rx="16" fill="#FFFFFF" />
      <rect x="140" y="90" width="260" height="36" rx="16" fill="#A48BFF" />
      <circle cx="161" cy="108" r="5" fill="white" />
      <circle cx="179" cy="108" r="5" fill="white" />
      <circle cx="197" cy="108" r="5" fill="white" />

      {[0, 1, 2, 3, 4].map(i => (
        <text key={i} x={158 + i * 46} y="177" fontSize="40" fill="#FFB81C">★</text>
      ))}

      <rect x="173" y="201" width="22" height="22" rx="5" fill="#D4C6FF" />
      <path d="M179 211l6 6 11-13" fill="none" stroke="#5D32CC" strokeWidth="4" />
      <rect x="210" y="207" width="145" height="10" rx="5" fill="#C6B7F9" />

      <rect x="173" y="237" width="22" height="22" rx="5" fill="#D4C6FF" />
      <path d="M179 247l6 6 11-13" fill="none" stroke="#5D32CC" strokeWidth="4" />
      <rect x="210" y="243" width="110" height="10" rx="5" fill="#C6B7F9" />

      {/* Student on left */}
      <circle cx="100" cy="190" r="27" fill="#F7BF8D" />
      <path d="M74 184q-5-36 25-38 34-1 31 36-15-14-25-17-12 16-31 19" fill="#26206D" />
      <path d="M48 330q0-106 52-106t54 106" fill="#2685DC" />
      <path d="M121 243l53-50" stroke="#F7BF8D" strokeWidth="16" strokeLinecap="round" />
      <text x="143" y="207" fontSize="70" fill="#FFD23F">★</text>
      <circle cx="92" cy="192" r="2.5" fill="#25205F" />
      <circle cx="110" cy="192" r="2.5" fill="#25205F" />
      <path d="M94 204q9 9 18 0" stroke="#9A4B35" strokeWidth="2.5" fill="none" />

      {/* Student on right */}
      <circle cx="442" cy="218" r="28" fill="#E7A77C" />
      <path d="M414 215q-9-42 25-45 39-3 33 49-12-20-29-22-13 15-29 18" fill="#21175E" />
      <path d="M390 345q-2-96 53-96t60 96" fill="#FF6575" />
      <path d="M409 270l-33-35" stroke="#E7A77C" strokeWidth="13" strokeLinecap="round" />
      <circle cx="432" cy="218" r="2.5" fill="#251C60" />
      <circle cx="451" cy="218" r="2.5" fill="#251C60" />
      <path d="M433 230q9 8 18 0" stroke="#A04D35" strokeWidth="2.5" fill="none" />

      {/* Decorative stars */}
      <text x="55" y="85" fontSize="40" fill="#FFE179">✦</text>
      <text x="438" y="100" fontSize="30" fill="#FFE179">✦</text>
      <text x="315" y="330" fontSize="24" fill="#FFE179">✦</text>

      {small && <circle cx="260" cy="175" r="1" fill="transparent" />}
    </svg>
  )
}

function App() {
  const [email, setEmail] = useState('')
  const [ratings, setRatings] = useState<number[]>([0, 0, 0, 0])
  const [liked, setLiked] = useState('')
  const [improve, setImprove] = useState('')

  const updateRating = (index: number, value: number) => {
    setRatings(previous =>
      previous.map((rating, i) => i === index ? value : rating)
    )
  }

  return (
    <main className="portal">
      <header className="portal-header">
        <div className="brand">🎓 Course Feedback Portal</div>
        <span className="header-pill">Learner Feedback</span>
      </header>

      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">YOUR VOICE MATTERS ✨</span>
          <h1>Share your<br />learning feedback</h1>
          <div className="yellow-underline" />
          <p>
            Tell us about your course experience and
            help us make it even better.
          </p>
        </div>
        <div className="hero-art">
          <StudentArtwork />
        </div>
        <svg className="hero-wave" viewBox="0 0 1200 75" preserveAspectRatio="none">
          <path d="M0 24C150 85 230 2 370 35S610 78 770 35 1030 80 1200 15V75H0Z" fill="#F0EAFF" />
        </svg>
      </section>

      <section className="journey">
        <div className="journey-title">YOUR FEEDBACK<br />JOURNEY</div>
        <div className="journey-step">
          <span className="step-icon">✉</span>
          <strong>1. Verify Email</strong>
        </div>
        <span className="journey-arrow">›</span>
        <div className="journey-step">
          <span className="step-icon">▱</span>
          <strong>2. Choose Module</strong>
        </div>
        <span className="journey-arrow">›</span>
        <div className="journey-step">
          <span className="step-icon gold">★</span>
          <strong>3. Rate &amp; Submit</strong>
        </div>
      </section>

      <section className="feedback-card">
        <div className="form-heading">
          <div>
            <span className="eyebrow">LEARNER EXPERIENCE</span>
            <h1>Let's get your feedback!</h1>
            <p>
              Help us improve your learning experience.
              Your feedback matters!
            </p>
          </div>
          <div className="form-art">
            <StudentArtwork small />
          </div>
        </div>

        <label htmlFor="email">Registered Email Address</label>
        <div className="email-row">
          <input
            id="email"
            type="email"
            placeholder="✉  Enter your registered email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          <button className="primary" type="button" disabled>
            ✓ &nbsp; Verify Email
          </button>
        </div>

        <div className="notice">
          ⓘ &nbsp; Please enter the email address you used during
          course registration to fetch your course and module details.
        </div>

        <div className="later-form">
          <h2>Module Feedback</h2>
          <p>Your assigned modules will appear here after email verification.</p>

          <label htmlFor="module">Choose Module</label>
          <select id="module" disabled>
            <option>Verify your email first</option>
          </select>

          <label htmlFor="trainer">Trainer</label>
          <input id="trainer" placeholder="Automatically filled" disabled />

          <h2>Rate your experience</h2>
          <p>Select 1 to 5 stars for each category.</p>

          {categories.map((category, index) => (
            <div className="rating" key={category}>
              <div className="rating-label">
                <strong>{category}</strong>
                <span>
                  {ratings[index] ? `${ratings[index]}/5` : 'Not rated'}
                </span>
              </div>
              <div className="stars">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    type="button"
                    key={star}
                    className={star <= ratings[index] ? 'selected' : ''}
                    onClick={() => updateRating(index, star)}
                    aria-label={`${category}: ${star} stars`}
                    aria-pressed={ratings[index] === star}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
          ))}

          <h2>Additional comments</h2>

          <label htmlFor="liked">What did you like? (Optional)</label>
          <textarea
            id="liked"
            rows={3}
            value={liked}
            onChange={e => setLiked(e.target.value)}
            placeholder="Tell us what worked well..."
          />

          <label htmlFor="improve">What can be improved? (Optional)</label>
          <textarea
            id="improve"
            rows={3}
            value={improve}
            onChange={e => setImprove(e.target.value)}
            placeholder="Share your suggestions..."
          />

          <button className="primary submit" type="button" disabled>
            Submit Feedback
          </button>
          <p className="disabled-note">
            Email verification and submission will be enabled
            after connecting Google Sheets.
          </p>
        </div>
      </section>

      <footer>© 2026 Course Feedback Portal</footer>
    </main>
  )
}

export default App
