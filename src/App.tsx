import { useState } from 'react'
import './App.css'

type Learner = {
  learnerId: string
  name: string
  email: string
  batchCode: string
  course: string
}

type ModuleItem = {
  module: string
  trainer: string
}

type Page = 'verify' | 'feedback' | 'thanks'

const categories = ['Teaching', 'Content', 'Pace', 'Overall']

async function api(action: string, payload: Record<string, unknown> = {}) {
  const response = await fetch('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...payload }),
  })

  const result = await response.json()

  if (!response.ok || result.success === false) {
    throw new Error(
      result.error || result.message || 'Something went wrong.'
    )
  }

  return result.data ?? result
}

function extractModules(value: unknown): ModuleItem[] {
  const source = Array.isArray(value)
    ? value
    : value && typeof value === 'object'
      ? (
          (value as Record<string, unknown>).modules ??
          (value as Record<string, unknown>).assignedModules ??
          (value as Record<string, unknown>).items
        )
      : []

  if (!Array.isArray(source)) return []

  return source
    .map(item => {
      if (typeof item === 'string') {
        return { module: item, trainer: '' }
      }

      const obj = item as Record<string, unknown>

      return {
        module: String(
          obj.module ?? obj.moduleName ?? obj.name ?? ''
        ),
        trainer: String(
          obj.trainer ?? obj.trainerName ?? obj.faculty ?? ''
        ),
      }
    })
    .filter(item => item.module)
}

function hasExistingFeedback(value: unknown): boolean {
  if (typeof value === 'boolean') return value
  if (!value || typeof value !== 'object') return false

  const obj = value as Record<string, unknown>

  return (
    obj.exists === true ||
    obj.alreadySubmitted === true ||
    obj.submitted === true ||
    obj.hasFeedback === true ||
    obj.duplicate === true
  )
}

function App() {
  const [page, setPage] = useState<Page>('verify')
  const [dark, setDark] = useState(false)
  const [email, setEmail] = useState('')
  const [learner, setLearner] = useState<Learner | null>(null)
  const [modules, setModules] = useState<ModuleItem[]>([])
  const [moduleName, setModuleName] = useState('')
  const [ratings, setRatings] = useState([0, 0, 0, 0])
  const [liked, setLiked] = useState('')
  const [improve, setImprove] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const selectedModule = modules.find(
    item => item.module === moduleName
  )

  async function verifyEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!email.trim()) {
      setError('Enter your registered email address.')
      return
    }

    setLoading(true)
    setError('')
    setNotice('')

    try {
      const student = await api('lookupStudent', {
        email: email.trim(),
      }) as Learner

      if (!student?.name || !student?.email) {
        throw new Error('Learner details were not returned.')
      }

      const assigned = await api('getModules', {
        email: student.email,
      })

      setLearner(student)
      setModules(extractModules(assigned))
      setModuleName('')
      setRatings([0, 0, 0, 0])
      setPage('feedback')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Verification failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function chooseModule(name: string) {
    setModuleName(name)
    setError('')
    setNotice('')

    if (!name || !learner) return

    setLoading(true)

    try {
      const existing = await api('checkPreviousFeedback', {
        email: learner.email,
        module: name,
      })

      if (hasExistingFeedback(existing)) {
        setNotice(
          'You have already submitted feedback for this module.'
        )
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to check previous feedback.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function submitFeedback(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (!learner || !moduleName) {
      setError('Please select a module.')
      return
    }

    if (ratings.some(rating => rating === 0)) {
      setError('Please rate all four categories.')
      return
    }

    if (notice) {
      setError('Feedback already exists for this module.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const existing = await api('checkPreviousFeedback', {
        email: learner.email,
        module: moduleName,
      })

      if (hasExistingFeedback(existing)) {
        setNotice('Feedback already submitted for this module.')
        throw new Error('Duplicate feedback is not allowed.')
      }

      await api('submitFeedback', {
        email: learner.email,
        learnerId: learner.learnerId,
        name: learner.name,
        batchCode: learner.batchCode,
        course: learner.course,
        module: moduleName,
        trainer: selectedModule?.trainer ?? '',
        teaching: ratings[0],
        content: ratings[1],
        pace: ratings[2],
        overall: ratings[3],
        liked,
        improve,
        whatLiked: liked,
        whatCanImprove: improve,
      })

      setPage('thanks')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Submission failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  function startOver() {
    setPage('verify')
    setEmail('')
    setLearner(null)
    setModules([])
    setModuleName('')
    setRatings([0, 0, 0, 0])
    setLiked('')
    setImprove('')
    setError('')
    setNotice('')
  }

  return (
    <main className={`portal ${dark ? 'dark' : ''}`}>
      <header className="topbar">
        <div className="brand">
          <span className="brand-symbol">✦</span>
          {' '}Course Feedback Portal
        </div>

        <button
          className="mode-button"
          type="button"
          onClick={() => setDark(value => !value)}
        >
          {dark ? '☀ Light mode' : '☾ Dark mode'}
        </button>
      </header>

      <div className="content">
        {page === 'verify' && (
          <section className="screen verify-screen">
            <div className="eyebrow">
              <span className="dot" /> FEEDBACK PORTAL
            </div>

            <h1>
              Your learning <span>experience</span> matters.
            </h1>

            <p className="subtitle">
              Your voice helps us build a better learning experience.
              Let's get started.
            </p>

            <form className="card verify-card" onSubmit={verifyEmail}>
              <div className="mail-icon">✉</div>
              <h2>Welcome, Learner!</h2>

              <p className="card-description">
                Enter your registered email address to access your
                personalized feedback form.
              </p>

              <label htmlFor="email">
                REGISTERED EMAIL ADDRESS
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={event => setEmail(event.target.value)}
              />

              {error && (
                <p className="alert error" role="alert">{error}</p>
              )}

              <button
                className="gradient-button"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Verifying...' : 'Verify email →'}
              </button>

              <p className="helper">
                Please use the email registered with your course.
              </p>
            </form>
          </section>
        )}

        {page === 'feedback' && learner && (
          <section className="screen feedback-screen">
            <div className="eyebrow">
              <span className="dot" /> FEEDBACK PORTAL
            </div>

            <h1>
              How was your <span>learning</span> today?
            </h1>

            <p className="subtitle">
              Rate your module in under a minute.
              Your voice shapes the next batch.
            </p>

            <form
              className="card feedback-card"
              onSubmit={submitFeedback}
            >
              <div className="chips">
                <span className="name-chip">{learner.name}</span>
                <span className="chip">{learner.batchCode}</span>
                <span className="chip">{learner.course}</span>
              </div>

              <label htmlFor="module">MODULE</label>

              <select
                id="module"
                value={moduleName}
                onChange={event => {
                  void chooseModule(event.target.value)
                }}
                disabled={loading || modules.length === 0}
                required
              >
                <option value="">
                  {modules.length
                    ? 'Select a module'
                    : 'No assigned modules found'}
                </option>

                {modules.map((item, index) => (
                  <option
                    key={`${item.module}-${index}`}
                    value={item.module}
                  >
                    {item.module}
                  </option>
                ))}
              </select>

              <label htmlFor="trainer">TRAINER</label>

              <input
                id="trainer"
                value={selectedModule?.trainer || ''}
                placeholder="Filled automatically"
                disabled
                readOnly
              />

              <label className="rating-heading">
                RATINGS (1–5 STARS)
              </label>

              <div className="rating-list">
                {categories.map((category, index) => (
                  <div className="rating-item" key={category}>
                    <span>{category}</span>

                    <div
                      className="stars"
                      role="group"
                      aria-label={`${category} rating`}
                    >
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          aria-label={`${category}: ${star} stars`}
                          aria-pressed={ratings[index] === star}
                          className={
                            star <= ratings[index] ? 'selected' : ''
                          }
                          onClick={() => {
                            setRatings(old =>
                              old.map((value, i) =>
                                i === index ? star : value
                              )
                            )
                          }}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <label htmlFor="liked">
                WHAT DID YOU LIKE? (OPTIONAL)
              </label>

              <textarea
                id="liked"
                rows={3}
                value={liked}
                onChange={event => setLiked(event.target.value)}
              />

              <label htmlFor="improve">
                WHAT CAN BE IMPROVED? (OPTIONAL)
              </label>

              <textarea
                id="improve"
                rows={3}
                value={improve}
                onChange={event => setImprove(event.target.value)}
              />

              {notice && (
                <p className="alert warning" role="status">
                  {notice}
                </p>
              )}

              {error && (
                <p className="alert error" role="alert">
                  {error}
                </p>
              )}

              <button
                className="gradient-button"
                type="submit"
                disabled={loading || !moduleName || Boolean(notice)}
              >
                {loading ? 'Please wait...' : 'Submit feedback'}
              </button>

              <button
                className="text-link"
                type="button"
                onClick={startOver}
              >
                Use a different email
              </button>
            </form>
          </section>
        )}

        {page === 'thanks' && (
          <section className="screen thanks-screen">
            <div className="eyebrow">
              <span className="dot" /> FEEDBACK PORTAL
            </div>

            <div className="card thanks-card">
              <div className="success-icon">✓</div>

              <h1>
                Thank you, {learner?.name?.split(' ')[0]}!
              </h1>

              <p>
                Your feedback for <strong>{moduleName}</strong> has
                been submitted successfully.
              </p>

              <p>
                Your voice helps us make every learning
                experience better.
              </p>

              <button
                className="gradient-button"
                type="button"
                onClick={() => {
                  setModuleName('')
                  setRatings([0, 0, 0, 0])
                  setLiked('')
                  setImprove('')
                  setNotice('')
                  setError('')
                  setPage('feedback')
                }}
              >
                Rate another module
              </button>

              <button
                className="text-link"
                type="button"
                onClick={startOver}
              >
                Use a different email
              </button>
            </div>
          </section>
        )}
      </div>

      <footer>© 2026 Course Feedback Portal</footer>
    </main>
  )
}

export default App