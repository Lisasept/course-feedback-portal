
import { useState, type ReactNode } from 'react';
import {
  GraduationCap,
  House,
  ChartColumnIncreasing,
  UsersRound,
  Layers3,
  UserRound,
  TriangleAlert,
  ClipboardCheck,
  Hourglass,
  CircleCheck,
  ArrowLeft,
  CalendarDays,
  TrendingUp,
  Clock3,
} from 'lucide-react';
import './AdminDashboard.css';

type Section =
  | 'Overview'
  | 'Batch Comparison'
  | 'Pending Feedback'
  | 'Module Comparison'
  | 'Trainer Profile'
  | 'Needs Attention';

const navigation: { name: Section; icon: ReactNode }[] = [
  { name: 'Overview', icon: <House /> },
  { name: 'Batch Comparison', icon: <ChartColumnIncreasing /> },
  { name: 'Pending Feedback', icon: <UsersRound /> },
  { name: 'Module Comparison', icon: <Layers3 /> },
  { name: 'Trainer Profile', icon: <UserRound /> },
  { name: 'Needs Attention', icon: <TriangleAlert /> },
];

// Previously verified figures.
// Static preview until the dashboard API is connected.
const stats = {
  learners: 238,
  batches: 8,
  modules: 24,
  received: 447,
  pending: 267,
  completion: 62.6,
  overall: 3.6,
  teaching: 3.74,
  content: 3.57,
  pace: 3.39,
  attention: 22,
};

function BackgroundWaves() {
  const paths = Array.from({ length: 9 }, (_, i) => {
    const y = 40 + i * 9;
    return {
      d: `M0 ${y} C160 ${150 + i * 12.6} 300 ${-10 + i * 9} 760 ${170 + i * 10.8}`,
      opacity: 0.75 - i * 0.07,
    };
  });

  return (
    <div className="ad-background" aria-hidden="true">
      <div className="ad-glow ad-glow-purple" />
      <div className="ad-glow ad-glow-teal" />

      <svg
        className="ad-wave ad-wave-top"
        viewBox="0 0 760 330"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="ad-wave-top-gradient" x1="0" x2="1">
            <stop offset="0%" stopColor="#7c3aed" stopOpacity="0" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#14d1c4" />
          </linearGradient>
        </defs>
        {paths.map((path, index) => (
          <path
            key={index}
            d={path.d}
            stroke="url(#ad-wave-top-gradient)"
            opacity={path.opacity}
          />
        ))}
      </svg>

      <svg
        className="ad-wave ad-wave-bottom"
        viewBox="0 0 760 330"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="ad-wave-bottom-gradient" x1="1" x2="0">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0" />
            <stop offset="50%" stopColor="#9b4fe0" />
            <stop offset="100%" stopColor="#14d1c4" />
          </linearGradient>
        </defs>
        {paths.map((path, index) => (
          <path
            key={index}
            d={path.d}
            stroke="url(#ad-wave-bottom-gradient)"
            opacity={path.opacity}
          />
        ))}
      </svg>
    </div>
  );
}

function MetricCard({
  title,
  value,
  icon,
  accent = 'purple',
}: {
  title: string;
  value: string | number;
  icon: ReactNode;
  accent?: 'purple' | 'teal' | 'neutral';
}) {
  return (
    <article className={`ad-metric ad-metric--${accent}`}>
      <div className="ad-metric-icon">{icon}</div>
      <div className="ad-metric-copy">
        <span>{title}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function CircularChart({
  percentage,
  value,
  label,
  dual = false,
}: {
  percentage: number;
  value: string;
  label: string;
  dual?: boolean;
}) {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const progress = (percentage / 100) * circumference;

  return (
    <div className="ad-ring">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke={dual ? '#14d1c4' : 'rgba(255,255,255,.1)'}
          strokeWidth={dual ? 28 : 18}
        />
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke={dual ? '#9b4fe0' : '#b05cf6'}
          strokeWidth={dual ? 28 : 18}
          strokeLinecap={dual ? 'butt' : 'round'}
          strokeDasharray={`${progress} ${circumference}`}
          transform="rotate(-90 100 100)"
        />
      </svg>

      <div className="ad-ring-center">
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function RatingBar({
  title,
  value,
  teal = false,
}: {
  title: string;
  value: number;
  teal?: boolean;
}) {
  return (
    <div className="ad-rating-row">
      <span>{title}</span>
      <div className="ad-rating-track">
        <div
          className={`ad-rating-fill ${teal ? 'teal' : ''}`}
          style={{ width: `${(value / 5) * 100}%` }}
        />
      </div>
      <strong>{value.toFixed(2)}</strong>
    </div>
  );
}

function AverageRatings() {
  return (
    <section className="ad-panel">
      <h2 className="ad-panel-title">
        <ChartColumnIncreasing />
        Average Ratings
        <small>(out of 5)</small>
      </h2>

      <div className="ad-ratings-layout">
        <CircularChart
          percentage={(stats.overall / 5) * 100}
          value={`${stats.overall.toFixed(1)}/5`}
          label="Overall Rating"
        />

        <div className="ad-rating-bars">
          <RatingBar
            title="Teaching Effectiveness"
            value={stats.teaching}
          />
          <RatingBar
            title="Content Quality"
            value={stats.content}
            teal
          />
          <RatingBar
            title="Pace & Flow"
            value={stats.pace}
          />
        </div>
      </div>
    </section>
  );
}

function FeedbackStatus() {
  const pendingPercent = (100 - stats.completion).toFixed(1);

  return (
    <section className="ad-panel">
      <h2 className="ad-panel-title teal-title">
        <CircleCheck />
        Feedback Status
      </h2>

      <div className="ad-status-layout">
        <CircularChart
          percentage={stats.completion}
          value={`${stats.completion}%`}
          label="Completed"
          dual
        />

        <div className="ad-status-legend">
          <div className="ad-legend-item">
            <span className="ad-legend-square purple" />
            <div>
              <strong>Feedback Received</strong>
              <small>
                {stats.received} ({stats.completion}%)
              </small>
            </div>
          </div>

          <div className="ad-legend-item">
            <span className="ad-legend-square teal" />
            <div>
              <strong>Pending Feedback</strong>
              <small>
                {stats.pending} ({pendingPercent}%)
              </small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeedbackTrend() {
  return (
    <section className="ad-panel">
      <h2 className="ad-panel-title teal-title">
        <TrendingUp />
        Feedback Trend
      </h2>

      <div className="ad-trend-placeholder">
        <TrendingUp size={38} />
        <strong>Feedback submissions over time</strong>
        <p>
          The monthly trend chart will appear when historical
          submission dates are connected from Google Sheets.
        </p>
      </div>
    </section>
  );
}

function KeyInsights() {
  return (
    <section className="ad-panel">
      <h2 className="ad-panel-title teal-title">
        <Layers3 />
        Key Insights
      </h2>

      <div className="ad-insights">
        <div className="ad-insight">
          <div className="ad-insight-icon">
            <UsersRound />
          </div>
          <div>
            <strong>{stats.batches} Batches</strong>
            <span>Registered learner batches</span>
          </div>
        </div>

        <div className="ad-insight">
          <div className="ad-insight-icon">
            <Layers3 />
          </div>
          <div>
            <strong>{stats.modules} Modules</strong>
            <span>Batch-module assignments</span>
          </div>
        </div>

        <div className="ad-insight">
          <div className="ad-insight-icon attention">
            <TriangleAlert />
          </div>
          <div>
            <strong className="ad-attention-text">
              {stats.attention} Need Attention
            </strong>
            <span>Feedback entries rated below 3</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Overview() {
  return (
    <>
      <div className="ad-page-heading">
        <h1>Overview</h1>
        <p>
          Overall feedback performance and key insights across
          batches, modules and trainers.
        </p>
      </div>

      <div className="ad-metric-grid">
        <MetricCard
          title="Total Learners"
          value={stats.learners}
          icon={<UsersRound />}
        />
        <MetricCard
          title="Feedback Received"
          value={stats.received}
          icon={<ClipboardCheck />}
          accent="teal"
        />
        <MetricCard
          title="Pending Feedback"
          value={stats.pending}
          icon={<Hourglass />}
          accent="neutral"
        />
        <MetricCard
          title="Completion Rate"
          value={`${stats.completion}%`}
          icon={<CircleCheck />}
        />
      </div>

      <div className="ad-dashboard-grid">
        <AverageRatings />
        <FeedbackStatus />
        <FeedbackTrend />
        <KeyInsights />
      </div>
    </>
  );
}

const descriptions: Record<Section, string> = {
  Overview: '',
  'Batch Comparison':
    'Compare feedback completion and ratings across batches.',
  'Pending Feedback':
    'Identify outstanding feedback and track follow-ups.',
  'Module Comparison':
    'Compare module ratings across different batches.',
  'Trainer Profile':
    'Review trainer performance, ratings and feedback.',
  'Needs Attention':
    'Review low-rated feedback and follow-up actions.',
};

function OtherDashboard({ section }: { section: Section }) {
  return (
    <>
      <div className="ad-page-heading">
        <h1>{section}</h1>
        <p>{descriptions[section]}</p>
      </div>

      <section className="ad-panel ad-coming-soon">
        <div className="ad-coming-icon">
          <ChartColumnIncreasing />
        </div>
        <h2>{section}</h2>
        <p>
          This section will display information from your
          Google Sheets database.
        </p>
        <span>
          Charts, filters and tables will be added when the
          dashboard backend is connected.
        </span>
      </section>
    </>
  );
}

export default function AdminDashboard() {
  const [section, setSection] = useState<Section>('Overview');

  return (
    <div className="ad-app">
      <BackgroundWaves />

      <header className="ad-header">
        <div className="ad-header-brand">
          <GraduationCap className="ad-brand-icon" />
          <strong>Course Feedback Portal</strong>
          <span className="ad-header-separator" />
          <span className="ad-header-label">
            Admin Dashboard
          </span>
        </div>

        <div className="ad-header-actions">
          <span className="ad-preview-label">
            <CalendarDays size={17} />
            Dashboard Preview
          </span>

          <a href="/" className="ad-back-button">
            <ArrowLeft size={17} />
            Back to Learner Portal
          </a>
        </div>
      </header>

      <div className="ad-shell">
        <aside className="ad-sidebar">
          <nav aria-label="Admin navigation">
            {navigation.map((item) => (
              <button
                key={item.name}
                type="button"
                className={`ad-nav-item ${
                  section === item.name ? 'active' : ''
                }`}
                onClick={() => setSection(item.name)}
                aria-current={
                  section === item.name ? 'page' : undefined
                }
              >
                {item.icon}
                <span>{item.name}</span>
              </button>
            ))}
          </nav>

          <div className="ad-sidebar-footer">
            <Clock3 size={14} />
            <span>Static dashboard preview</span>
          </div>
        </aside>

        <main className="ad-main">
          {section === 'Overview' ? (
            <Overview />
          ) : (
            <OtherDashboard section={section} />
          )}
        </main>
      </div>
    </div>
  );
}
