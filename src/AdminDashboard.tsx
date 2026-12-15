
import { useEffect, useState, type ReactNode } from 'react';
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

type DashboardStats = {
  learners: number;
  batches: number;
  modules: number;
  received: number;
  pending: number;
  completion: number;
  overall: number;
  teaching: number;
  content: number;
  pace: number;
  attention: number;
};

type BatchStats = {
  batchCode: string;
  totalLearners: number;
  expectedFeedback: number;
  receivedFeedback: number;
  pendingFeedback: number;
  completionRate: number;
  averageOverall: number;
};

type BatchComparisonData = {
  totalBatches: number;
  batches: BatchStats[];
};

const navigation: { name: Section; icon: ReactNode }[] = [
  { name: 'Overview', icon: <House /> },
  { name: 'Batch Comparison', icon: <ChartColumnIncreasing /> },
  { name: 'Pending Feedback', icon: <UsersRound /> },
  { name: 'Module Comparison', icon: <Layers3 /> },
  { name: 'Trainer Profile', icon: <UserRound /> },
  { name: 'Needs Attention', icon: <TriangleAlert /> },
];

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
            fill="none"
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
            fill="none"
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
  const safePercentage = Math.max(0, Math.min(100, percentage));
  const progress = (safePercentage / 100) * circumference;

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
          style={{
            width: `${Math.max(0, Math.min(100, (value / 5) * 100))}%`,
          }}
        />
      </div>

      <strong>{value.toFixed(2)}</strong>
    </div>
  );
}

function AverageRatings({ stats }: { stats: DashboardStats }) {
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

function FeedbackStatus({ stats }: { stats: DashboardStats }) {
  const pendingPercent = Math.max(0, 100 - stats.completion).toFixed(1);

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

function KeyInsights({ stats }: { stats: DashboardStats }) {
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

function Overview({ stats }: { stats: DashboardStats }) {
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
        <AverageRatings stats={stats} />
        <FeedbackStatus stats={stats} />
        <FeedbackTrend />
        <KeyInsights stats={stats} />
      </div>
    </>
  );
}

/**
 * BATCH COMPARISON
 */

function BatchComparison({
  data,
}: {
  data: BatchComparisonData;
}) {
  const [sortBy, setSortBy] = useState<
    'name' | 'completion' | 'rating' | 'pending'
  >('completion');

  const [search, setSearch] = useState('');

  const batches = [...data.batches]
    .filter((batch) =>
      batch.batchCode.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'completion') {
        return b.completionRate - a.completionRate;
      }

      if (sortBy === 'rating') {
        return b.averageOverall - a.averageOverall;
      }

      if (sortBy === 'pending') {
        return b.pendingFeedback - a.pendingFeedback;
      }

      return a.batchCode.localeCompare(b.batchCode);
    });

  const totalLearners = data.batches.reduce(
    (sum, batch) => sum + batch.totalLearners,
    0
  );

  const totalExpected = data.batches.reduce(
    (sum, batch) => sum + batch.expectedFeedback,
    0
  );

  const totalReceived = data.batches.reduce(
    (sum, batch) => sum + batch.receivedFeedback,
    0
  );

  const totalPending = data.batches.reduce(
    (sum, batch) => sum + batch.pendingFeedback,
    0
  );

  const overallCompletion = totalExpected
    ? (totalReceived / totalExpected) * 100
    : 0;

  const ratingWeight = data.batches.reduce(
    (sum, batch) =>
      sum + batch.averageOverall * batch.receivedFeedback,
    0
  );

  const overallRating = totalReceived
    ? ratingWeight / totalReceived
    : 0;

  const cellStyle: React.CSSProperties = {
    padding: '15px 14px',
    borderBottom: '1px solid rgba(255,255,255,0.09)',
    textAlign: 'left',
    whiteSpace: 'nowrap',
    fontSize: 13,
  };

  const headerStyle: React.CSSProperties = {
    ...cellStyle,
    color: '#c8b6f3',
    fontWeight: 700,
    background: 'rgba(155,79,224,0.12)',
  };

  return (
    <>
      <div className="ad-page-heading">
        <h1>Batch Comparison</h1>

        <p>
          Compare feedback completion, participation and average
          ratings across all registered batches.
        </p>
      </div>

      <div className="ad-metric-grid">
        <MetricCard
          title="Total Batches"
          value={data.totalBatches}
          icon={<Layers3 />}
        />

        <MetricCard
          title="Total Learners"
          value={totalLearners}
          icon={<UsersRound />}
          accent="teal"
        />

        <MetricCard
          title="Feedback Pending"
          value={totalPending}
          icon={<Hourglass />}
          accent="neutral"
        />

        <MetricCard
          title="Overall Completion"
          value={`${overallCompletion.toFixed(1)}%`}
          icon={<CircleCheck />}
        />
      </div>

      <section className="ad-panel" style={{ marginBottom: 22 }}>
        <h2 className="ad-panel-title">
          <ChartColumnIncreasing />
          Batch Completion Comparison
        </h2>

        <p style={{ color: '#b9b2ce', fontSize: 13, marginBottom: 22 }}>
          Percentage of expected feedback received from each batch.
        </p>

        {batches.length === 0 ? (
          <p>No matching batches found.</p>
        ) : (
          <div style={{ display: 'grid', gap: 20 }}>
            {batches.map((batch) => (
              <div key={batch.batchCode}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginBottom: 9,
                    fontSize: 13,
                  }}
                >
                  <strong>{batch.batchCode}</strong>

                  <span style={{ color: '#c7b6ee' }}>
                    {batch.completionRate.toFixed(1)}%
                    {' · '}
                    {batch.receivedFeedback}/{batch.expectedFeedback}
                  </span>
                </div>

                <div
                  style={{
                    height: 13,
                    background: 'rgba(255,255,255,0.09)',
                    borderRadius: 20,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.max(
                        0,
                        Math.min(100, batch.completionRate)
                      )}%`,
                      borderRadius: 20,
                      background:
                        'linear-gradient(90deg, #9751e6, #14d1c4)',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="ad-panel" style={{ marginBottom: 22 }}>
        <h2 className="ad-panel-title teal-title">
          <ClipboardCheck />
          Batch-wise Feedback Report
        </h2>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            margin: '20px 0',
          }}
        >
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search batch code..."
            aria-label="Search batch code"
            style={{
              flex: '1 1 220px',
              minWidth: 0,
              padding: '12px 14px',
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.18)',
              background: 'rgba(255,255,255,0.06)',
              color: 'inherit',
              fontSize: 13,
            }}
          />

          <select
            value={sortBy}
            onChange={(event) =>
              setSortBy(
                event.target.value as
                  'name' | 'completion' | 'rating' | 'pending'
              )
            }
            aria-label="Sort batches"
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.18)',
              background: '#211936',
              color: '#ffffff',
              fontSize: 13,
            }}
          >
            <option value="completion">Highest Completion</option>
            <option value="rating">Highest Rating</option>
            <option value="pending">Most Pending</option>
            <option value="name">Batch Name</option>
          </select>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              minWidth: 790,
              color: 'inherit',
            }}
          >
            <thead>
              <tr>
                <th style={headerStyle}>Batch Code</th>
                <th style={headerStyle}>Learners</th>
                <th style={headerStyle}>Expected</th>
                <th style={headerStyle}>Received</th>
                <th style={headerStyle}>Pending</th>
                <th style={headerStyle}>Completion</th>
                <th style={headerStyle}>Avg. Rating</th>
              </tr>
            </thead>

            <tbody>
              {batches.map((batch) => (
                <tr key={batch.batchCode}>
                  <td style={cellStyle}>
                    <strong>{batch.batchCode}</strong>
                  </td>

                  <td style={cellStyle}>
                    {batch.totalLearners}
                  </td>

                  <td style={cellStyle}>
                    {batch.expectedFeedback}
                  </td>

                  <td style={cellStyle}>
                    <span style={{ color: '#45d7c7' }}>
                      {batch.receivedFeedback}
                    </span>
                  </td>

                  <td style={cellStyle}>
                    <span
                      style={{
                        color:
                          batch.pendingFeedback > 0
                            ? '#f5bb79'
                            : '#45d7c7',
                      }}
                    >
                      {batch.pendingFeedback}
                    </span>
                  </td>

                  <td style={cellStyle}>
                    <strong>
                      {batch.completionRate.toFixed(1)}%
                    </strong>
                  </td>

                  <td style={cellStyle}>
                    {batch.receivedFeedback > 0
                      ? `${batch.averageOverall.toFixed(2)} / 5`
                      : 'No ratings'}
                  </td>
                </tr>
              ))}

              {!search && (
                <tr>
                  <td style={headerStyle}>
                    <strong>TOTAL</strong>
                  </td>

                  <td style={headerStyle}>{totalLearners}</td>
                  <td style={headerStyle}>{totalExpected}</td>
                  <td style={headerStyle}>{totalReceived}</td>
                  <td style={headerStyle}>{totalPending}</td>

                  <td style={headerStyle}>
                    {overallCompletion.toFixed(1)}%
                  </td>

                  <td style={headerStyle}>
                    {totalReceived > 0
                      ? `${overallRating.toFixed(2)} / 5`
                      : 'No ratings'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {batches.length === 0 && (
            <p style={{ padding: 18 }}>
              No batches match your search.
            </p>
          )}
        </div>
      </section>

      <section className="ad-panel">
        <h2 className="ad-panel-title teal-title">
          <TrendingUp />
          Batch Rating Comparison
        </h2>

        <p style={{ color: '#b9b2ce', fontSize: 13, marginBottom: 22 }}>
          Average overall feedback rating out of 5.
        </p>

        <div style={{ display: 'grid', gap: 18 }}>
          {batches.map((batch) => (
            <RatingBar
              key={batch.batchCode}
              title={batch.batchCode}
              value={batch.averageOverall}
              teal
            />
          ))}
        </div>
      </section>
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

/**
 * MAIN ADMIN DASHBOARD
 */

export default function AdminDashboard() {
  const [section, setSection] = useState<Section>('Overview');

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [batchData, setBatchData] =
    useState<BatchComparisonData | null>(null);

  const [batchLoading, setBatchLoading] = useState(false);
  const [batchError, setBatchError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch('/api/dashboard', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'getDashboardOverview',
          }),
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || result.success !== true || !result.data) {
          throw new Error(
            result.error || 'Unable to load dashboard statistics.'
          );
        }

        const data = result.data;

        const fields = [
          'totalLearners',
          'totalBatches',
          'totalModules',
          'receivedFeedback',
          'pendingFeedback',
          'completionRate',
          'averageOverall',
          'averageTeaching',
          'averageContent',
          'averagePace',
          'needsAttention',
        ];

        for (const field of fields) {
          if (
            typeof data[field] !== 'number' ||
            !Number.isFinite(data[field])
          ) {
            throw new Error(
              'Dashboard statistics are incomplete.'
            );
          }
        }

        if (!controller.signal.aborted) {
          setStats({
            learners: data.totalLearners,
            batches: data.totalBatches,
            modules: data.totalModules,
            received: data.receivedFeedback,
            pending: data.pendingFeedback,
            completion: data.completionRate,
            overall: data.averageOverall,
            teaching: data.averageTeaching,
            content: data.averageContent,
            pace: data.averagePace,
            attention: data.needsAttention,
          });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load dashboard statistics.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (section !== 'Batch Comparison' || batchData) {
      return;
    }

    const controller = new AbortController();

    async function loadBatchComparison() {
      try {
        setBatchLoading(true);
        setBatchError('');

        const response = await fetch('/api/dashboard', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'getDashboardBatchComparison',
          }),
          signal: controller.signal,
        });

        const result = await response.json();

        if (
          !response.ok ||
          result.success !== true ||
          !result.data
        ) {
          throw new Error(
            result.error || 'Unable to load batch comparison.'
          );
        }

        const data = result.data;

        if (
          !Array.isArray(data.batches) ||
          typeof data.totalBatches !== 'number'
        ) {
          throw new Error(
            'Batch comparison data is incomplete.'
          );
        }

        const numericFields: (keyof BatchStats)[] = [
          'totalLearners',
          'expectedFeedback',
          'receivedFeedback',
          'pendingFeedback',
          'completionRate',
          'averageOverall',
        ];

        for (const batch of data.batches) {
          if (
            !batch ||
            typeof batch.batchCode !== 'string'
          ) {
            throw new Error('Invalid batch information.');
          }

          for (const field of numericFields) {
            if (
              typeof batch[field] !== 'number' ||
              !Number.isFinite(batch[field] as number)
            ) {
              throw new Error(
                'Batch statistics are incomplete.'
              );
            }
          }
        }

        if (!controller.signal.aborted) {
          setBatchData({
            totalBatches: data.totalBatches,
            batches: data.batches,
          });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setBatchError(
            err instanceof Error
              ? err.message
              : 'Unable to load batch comparison.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setBatchLoading(false);
        }
      }
    }

    void loadBatchComparison();

    return () => controller.abort();
  }, [section, batchData]);

  function retryBatchComparison() {
    setBatchData(null);
    setBatchError('');
    setSection('Overview');

    // Return to Batch Comparison after state update
    // through a fresh user selection.
  }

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
            Live Dashboard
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
            <span>Live dashboard statistics</span>
          </div>
        </aside>

        <main className="ad-main">
          {section === 'Overview' ? (
            loading ? (
              <section className="ad-panel" role="status">
                Loading live dashboard statistics...
              </section>
            ) : error ? (
              <section className="ad-panel" role="alert">
                <h2>Unable to load dashboard</h2>
                <p>{error}</p>

                <button
                  type="button"
                  onClick={() => window.location.reload()}
                >
                  Try again
                </button>
              </section>
            ) : stats ? (
              <Overview stats={stats} />
            ) : (
              <section className="ad-panel" role="alert">
                No dashboard data available.
              </section>
            )
          ) : section === 'Batch Comparison' ? (
            batchLoading ? (
              <section className="ad-panel" role="status">
                Loading live batch comparison...
              </section>
            ) : batchError ? (
              <section className="ad-panel" role="alert">
                <h2>Unable to load Batch Comparison</h2>
                <p>{batchError}</p>

                <button
                  type="button"
                  onClick={retryBatchComparison}
                >
                  Try Again
                </button>
              </section>
            ) : batchData ? (
              <BatchComparison data={batchData} />
            ) : (
              <section className="ad-panel" role="status">
                Preparing batch comparison...
              </section>
            )
          ) : (
            <OtherDashboard section={section} />
          )}
        </main>
      </div>
    </div>
  );
}
