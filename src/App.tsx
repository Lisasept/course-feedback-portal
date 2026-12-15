import { useState, type FormEvent } from 'react';
import './App.css';

type Learner = {
  learnerId: string;
  name: string;
  email: string;
  batchCode: string;
  course: string;
};
type ModuleItem = { module: string; trainer: string };
type Page = 'verify' | 'feedback' | 'thanks';
const categories = ['Teaching', 'Content', 'Pace', 'Overall'];

async function api(action: string, payload: Record<string, unknown> = {}) {
  const response = await fetch('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...payload }),
  });
  const result = await response.json();
  if (!response.ok || result.success === false)
    throw new Error(result.error || result.message || 'Something went wrong.');
  return result.data ?? result;
}

function extractModules(value: unknown): ModuleItem[] {
  const source = Array.isArray(value)
    ? value
    : value && typeof value === 'object'
    ? (value as Record<string, unknown>).modules ??
      (value as Record<string, unknown>).assignedModules ??
      (value as Record<string, unknown>).items
    : [];
  if (!Array.isArray(source)) return [];
  return source
    .map((item) => {
      if (typeof item === 'string') return { module: item, trainer: '' };
      const obj = item as Record<string, unknown>;
      return {
        module: String(obj.module ?? obj.moduleName ?? obj.name ?? ''),
        trainer: String(obj.trainer ?? obj.trainerName ?? obj.faculty ?? ''),
      };
    })
    .filter((item) => item.module);
}

function hasExistingFeedback(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (!value || typeof value !== 'object') return false;
  const obj = value as Record<string, unknown>;
  return (
    obj.exists === true ||
    obj.alreadySubmitted === true ||
    obj.submitted === true ||
    obj.hasFeedback === true ||
    obj.duplicate === true
  );
}

function LearningIllustration() {
  return (
    <div className="illustration" aria-hidden="true">
      <svg
        className="learning-svg"
        viewBox="0 0 620 450"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="device"
            x1="100"
            y1="100"
            x2="510"
            y2="370"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#B999FF" />
            <stop offset="1" stopColor="#6D45DB" />
          </linearGradient>
          <linearGradient
            id="paper"
            x1="220"
            y1="115"
            x2="410"
            y2="340"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#E6DBFF" />
          </linearGradient>
          <linearGradient
            id="cap"
            x1="385"
            y1="58"
            x2="540"
            y2="155"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#C493FF" />
            <stop offset="1" stopColor="#7847DC" />
          </linearGradient>
          <filter id="shadow" x="0" y="0" width="620" height="450">
            <feDropShadow
              dx="0"
              dy="16"
              stdDeviation="16"
              floodColor="#100826"
              floodOpacity="0.35"
            />
          </filter>
        </defs>
        <ellipse
          cx="312"
          cy="395"
          rx="244"
          ry="24"
          fill="#130D29"
          opacity=".3"
        />
        <circle cx="316" cy="210" r="186" fill="#8F5CE8" opacity=".10" />
        <circle
          cx="320"
          cy="210"
          r="148"
          stroke="#A77EFA"
          opacity=".15"
          strokeWidth="2"
          strokeDasharray="7 12"
        />
        <g filter="url(#shadow)">
          <rect
            x="132"
            y="91"
            width="353"
            height="260"
            rx="24"
            fill="url(#device)"
            stroke="#D5B9FF"
            strokeWidth="3"
          />
          <rect
            x="151"
            y="110"
            width="315"
            height="221"
            rx="15"
            fill="#49318A"
          />
          <rect
            x="170"
            y="126"
            width="278"
            height="189"
            rx="14"
            fill="url(#paper)"
          />
          <path
            d="M111 350H503L524 373Q527 381 514 384H101Q88 380 93 373L111 350Z"
            fill="url(#device)"
            stroke="#C5A5FF"
            strokeWidth="2"
          />
          <path
            d="M250 359H366L377 371H239L250 359Z"
            fill="#6D4BB5"
            opacity=".8"
          />
          <rect
            x="280"
            y="374"
            width="52"
            height="4"
            rx="2"
            fill="#E3CEFF"
            opacity=".7"
          />
        </g>
        <g fill="#8B52EB">
          <path d="M204 167l6 12 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2 6-12Z" />
          <path d="M252 167l6 12 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2 6-12Z" />
          <path d="M300 167l6 12 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2 6-12Z" />
          <path d="M348 167l6 12 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2 6-12Z" />
          <path d="M396 167l6 12 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2 6-12Z" />
        </g>
        <rect x="199" y="228" width="27" height="27" rx="8" fill="#8E5EE8" />
        <path
          d="m206 241 6 6 9-11"
          stroke="white"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="239" y="231" width="165" height="8" rx="4" fill="#BDA7F1" />
        <rect x="239" y="246" width="105" height="6" rx="3" fill="#D0BFF4" />
        <rect x="199" y="268" width="27" height="27" rx="8" fill="#8E5EE8" />
        <path
          d="m206 281 6 6 9-11"
          stroke="white"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="239" y="271" width="144" height="8" rx="4" fill="#BDA7F1" />
        <rect x="239" y="286" width="125" height="6" rx="3" fill="#D0BFF4" />
        <g filter="url(#shadow)">
          <path
            d="m375 90 90-47 110 48-108 49-92-50Z"
            fill="url(#cap)"
            stroke="#D6B7FF"
            strokeWidth="2"
          />
          <path d="M418 119v32q48 31 95 0v-31l-46 21-49-22Z" fill="#6F42CB" />
          <path
            d="M573 92v65"
            stroke="#FFB875"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="573" cy="160" r="7" fill="#FFC37B" />
          <path d="M567 165h12l6 26h-24l6-26Z" fill="#FFB875" />
        </g>
        <g filter="url(#shadow)">
          <rect x="45" y="275" width="111" height="30" rx="9" fill="#AC81F1" />
          <rect x="49" y="302" width="114" height="31" rx="9" fill="#EFA0D2" />
          <rect x="51" y="333" width="117" height="30" rx="9" fill="#9A6AE9" />
          <path
            d="M60 283h86M63 311h88M63 343h93"
            stroke="#F7E9FF"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
        <g filter="url(#shadow)">
          <path
            d="M532 341c-7-53 6-91 22-108 19 24 14 51-5 78 12-30 31-43 48-44 0 27-17 49-47 65 1-25-12-46-28-55-11 23-8 44 10 64Z"
            fill="#A56AEE"
          />
          <path
            d="M536 334c-3-45 8-77 19-93"
            stroke="#E7C8FF"
            strokeWidth="3"
          />
          <path d="M513 338h75l-8 42h-59l-8-42Z" fill="#F0DFFF" />
          <path
            d="M511 336h79"
            stroke="#C8A3F8"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
        <g stroke="#F2A4E7" strokeWidth="5" strokeLinecap="round">
          <path d="m124 125-17-13" />
          <path d="m115 147-20-3" />
          <path d="m143 109-4-20" />
        </g>
      </svg>
    </div>
  );
}

function App() {
  const [page, setPage] = useState<Page>('verify');
  const [dark, setDark] = useState(true);
  const [email, setEmail] = useState('');
  const [learner, setLearner] = useState<Learner | null>(null);
  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [moduleName, setModuleName] = useState('');
  const [ratings, setRatings] = useState([0, 0, 0, 0]);
  const [liked, setLiked] = useState('');
  const [improve, setImprove] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const selectedModule = modules.find((item) => item.module === moduleName);

  async function verifyEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) {
      setError('Enter your registered email address.');
      return;
    }
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const student = (await api('lookupStudent', {
        email: email.trim(),
      })) as Learner;
      if (!student?.name || !student?.email)
        throw new Error('Learner details were not returned.');
      const assigned = await api('getModules', { email: student.email });
      setLearner(student);
      setModules(extractModules(assigned));
      setModuleName('');
      setRatings([0, 0, 0, 0]);
      setPage('feedback');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  }

  async function chooseModule(name: string) {
    setModuleName(name);
    setError('');
    setNotice('');
    if (!name || !learner) return;
    setLoading(true);
    try {
      const existing = await api('checkPreviousFeedback', {
        email: learner.email,
        module: name,
      });
      if (hasExistingFeedback(existing))
        setNotice('You have already submitted feedback for this module.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to check previous feedback.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!learner || !moduleName) {
      setError('Please select a module.');
      return;
    }
    if (ratings.some((rating) => rating === 0)) {
      setError('Please rate all four categories.');
      return;
    }
    if (notice) {
      setError('Feedback already exists for this module.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const existing = await api('checkPreviousFeedback', {
        email: learner.email,
        module: moduleName,
      });
      if (hasExistingFeedback(existing)) {
        setNotice('Feedback already submitted for this module.');
        throw new Error('Duplicate feedback is not allowed.');
      }
      await api('submitFeedback', {
        email: learner.email,
        learnerId: learner.learnerId,
        name: learner.name,
        batchCode: learner.batchCode,
        course: learner.course,
        module: moduleName,
        trainer: selectedModule?.trainer ?? '',
        teachingRating: ratings[0],
        contentRating: ratings[1],
        paceRating: ratings[2],
        overallRating: ratings[3],
        liked,
        improvement: improve,
      });
      setPage('thanks');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setLoading(false);
    }
  }

  function startOver() {
    setPage('verify');
    setEmail('');
    setLearner(null);
    setModules([]);
    setModuleName('');
    setRatings([0, 0, 0, 0]);
    setLiked('');
    setImprove('');
    setError('');
    setNotice('');
  }

  function rateAnother() {
    setModuleName('');
    setRatings([0, 0, 0, 0]);
    setLiked('');
    setImprove('');
    setNotice('');
    setError('');
    setPage('feedback');
  }

  return (
    <main className={`portal ${dark ? 'dark' : ''}`}>
      <header className="topbar">
        <div className="brand">
          <span className="brand-symbol">✦</span> TECHADEMY{' '}
          <span className="brand-divider">/</span>{' '}
          <span className="brand-sub">Course Feedback</span>
        </div>
        <div className="header-actions">
          <a className="admin-button" href="/admin">
            🔐 Admin Login
          </a>

          <button
            className="mode-button"
            type="button"
            onClick={() => setDark((value) => !value)}
          >
            {dark ? '☀ Light mode' : '☾ Dark mode'}
          </button>
        </div>
      </header>

      <div className="content">
        <section className="left-panel" aria-label="Learner feedback form">
          <div className="panel-scroll" key={page}>
            <div className="eyebrow">
              <span className="dot" /> COURSE FEEDBACK PORTAL
            </div>

            {page === 'verify' && (
              <div className="verify-screen">
                <h1>
                  Your learning <span>experience matters.</span>
                </h1>
                <p className="subtitle">
                  Share your feedback and help us create a better learning
                  journey for you and future learners.
                </p>
                <form className="verify-form" onSubmit={verifyEmail}>
                  <label htmlFor="email" className="field-label">
                    ✉ &nbsp; Registered Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  {error && (
                    <p className="alert error" role="alert">
                      {error}
                    </p>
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
              </div>
            )}

            {page === 'feedback' && learner && (
              <div className="feedback-screen">
                <h1>
                  How was your <span>learning?</span>
                </h1>
                <p className="subtitle">
                  Welcome, {learner.name}! Tell us how your module went.
                </p>
                <form className="feedback-form" onSubmit={submitFeedback}>
                  <div className="chips">
                    <span className="name-chip">{learner.name}</span>
                    <span className="chip">{learner.batchCode}</span>
                    <span className="chip">{learner.course}</span>
                  </div>
                  <div className="field-pair">
                    <div>
                      <label htmlFor="module" className="field-label">
                        MODULE
                      </label>
                      <select
                        id="module"
                        value={moduleName}
                        onChange={(event) => {
                          void chooseModule(event.target.value);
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
                    </div>
                    <div>
                      <label htmlFor="trainer" className="field-label">
                        TRAINER
                      </label>
                      <input
                        id="trainer"
                        value={selectedModule?.trainer || ''}
                        placeholder="Filled automatically"
                        disabled
                        readOnly
                      />
                    </div>
                  </div>
                  <label className="field-label rating-heading">
                    RATE YOUR EXPERIENCE (1–5)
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
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              aria-label={`${category}: ${star} stars`}
                              aria-pressed={ratings[index] === star}
                              className={
                                star <= ratings[index] ? 'selected' : ''
                              }
                              onClick={() =>
                                setRatings((old) =>
                                  old.map((value, i) =>
                                    i === index ? star : value
                                  )
                                )
                              }
                            >
                              ★
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <label htmlFor="liked" className="field-label">
                    WHAT DID YOU LIKE? (OPTIONAL)
                  </label>
                  <textarea
                    id="liked"
                    rows={2}
                    value={liked}
                    onChange={(event) => setLiked(event.target.value)}
                    placeholder="What worked well?"
                  />
                  <label htmlFor="improve" className="field-label">
                    WHAT CAN BE IMPROVED? (OPTIONAL)
                  </label>
                  <textarea
                    id="improve"
                    rows={2}
                    value={improve}
                    onChange={(event) => setImprove(event.target.value)}
                    placeholder="What could be better?"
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
                    {loading ? 'Please wait...' : 'Submit feedback →'}
                  </button>
                  <button
                    className="text-link"
                    type="button"
                    onClick={startOver}
                  >
                    Use a different email
                  </button>
                </form>
              </div>
            )}

            {page === 'thanks' && (
              <div className="thanks-screen">
                <div className="success-icon">✓</div>
                <h1>
                  Thank you, <span>{learner?.name?.split(' ')[0]}!</span>
                </h1>
                <p className="subtitle">
                  Your feedback for <strong>{moduleName}</strong> has been
                  submitted successfully.
                </p>
                <p className="thanks-copy">
                  Your voice helps us make every learning experience better.
                </p>
                <button
                  className="gradient-button"
                  type="button"
                  onClick={rateAnother}
                >
                  Rate another module →
                </button>
                <button className="text-link" type="button" onClick={startOver}>
                  Use a different email
                </button>
              </div>
            )}
          </div>
          <div className="panel-footer">
            © 2026 Course Feedback Portal · Your voice matters
          </div>
        </section>

        <aside
          className="right-panel"
          aria-label="Learning feedback illustration"
        >
          <div className="illustration-wrap">
            <LearningIllustration />
          </div>
          <h2>Make every learning experience better.</h2>
          <p>Small feedback. Big improvements.</p>
          <div className="benefits">
            <div>
              <span className="benefit-icon">☆</span>
              <span>
                Rate your
                <br />
                course
              </span>
            </div>
            <div>
              <span className="benefit-icon">▤</span>
              <span>
                Share your
                <br />
                thoughts
              </span>
            </div>
            <div>
              <span className="benefit-icon">↗</span>
              <span>
                Help us
                <br />
                improve
              </span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default App;
