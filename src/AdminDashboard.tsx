
import {
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react';

import {
  GraduationCap,
  LayoutDashboard,
  BarChart3,
  ClipboardList,
  Layers,
  UserRound,
  AlertTriangle,
  ArrowLeft,
  RefreshCw,
  Users,
  MessageSquare,
  Clock3,
  Star,
  BookOpen,
  TrendingUp,
  PieChart,
  Search,
  Phone,
  Filter,
  Activity,
  MessageCircle,
  CalendarDays,
  LockKeyhole,
  LogOut,
  UserRoundPlus
} from 'lucide-react';

import AdminLogin from './AdminLogin';
import LearnerManagement from './LearnerManagement';
import './AdminDashboard.css';

type Section =
  | 'Overview'
  | 'Batch Comparison'
  | 'Pending Feedback'
  | 'Module Comparison'
  | 'Trainer Profile'
  | 'Needs Attention'
  | 'Learner Management';

type OverviewStats = {
  totalLearners: number;
  totalBatches: number;
  totalModules: number;
  expectedFeedback: number;
  receivedFeedback: number;
  pendingFeedback: number;
  completionRate: number;
  averageOverall: number;
  averageTeaching: number;
  averageContent: number;
  averagePace: number;
  needsAttention: number;
  rejectedRows?: number;
  weeklyTrend?: Trend[];
};

type Trend = {
  week?: string;
  month?: string;
  label?: string;
  averageOverall: number;
  responses?: number;
};

type Batch = {
  batchCode: string;
  totalLearners: number;
  expectedFeedback: number;
  receivedFeedback: number;
  pendingFeedback: number;
  completionRate: number;
  averageOverall: number;
};

type ModuleRecord = {
  batchCode: string;
  course?: string;
  module: string;
  trainer: string;
  registeredLearners?: number;
  responses: number;
  pending?: number;
  responseRate?: number;
  averageOverall: number;
  averageTeaching?: number;
  averageContent?: number;
  averagePace?: number;
};

type Trainer = {
  trainer: string;
  responses: number;
  averageOverall: number;
  averageTeaching: number;
  averageContent: number;
  averagePace: number;
  breakdown?: ModuleRecord[];
};

type Attention = {
  batchCode: string;
  module: string;
  trainer?: string;
  responses?: number;
  averageOverall: number;
  responseRate?: number;
};

type Followup = {
  status: string;
  reason: string;
  note: string;
};

type ApiResponse = {
  success?: boolean;
  authenticated?: boolean;
  data?: unknown;
  error?: string;
};

const CACHE_DURATION = 5 * 60 * 1000;

const dashboardCache = new Map<
  Section,
  {
    data: unknown;
    extra: unknown;
    timestamp: number;
  }
>();

const primaryActions: Record<Section, string> = {
  Overview: 'getDashboardOverview',
  'Batch Comparison': 'getDashboardBatchComparison',
  'Pending Feedback': 'getDashboardPendingFeedback',
  'Module Comparison': 'getDashboardModuleComparison',
  'Trainer Profile': 'getDashboardTrainerProfiles',
  'Needs Attention': 'getDashboardNeedsAttention',
  'Learner Management': ''
};

const optionalActions: Partial<Record<Section, string>> = {
  Overview: 'getDashboardOverviewDetails',
  'Batch Comparison': 'getDashboardBatchModules'
};

const unavailableActions = new Set<string>();

const navItems: {
  name: Section;
  icon: ReactNode;
  color: string;
}[] = [
  {
    name: 'Overview',
    icon: <LayoutDashboard />,
    color: 'purple'
  },
  {
    name: 'Batch Comparison',
    icon: <BarChart3 />,
    color: 'teal'
  },
  {
    name: 'Pending Feedback',
    icon: <ClipboardList />,
    color: 'yellow'
  },
  {
    name: 'Module Comparison',
    icon: <Layers />,
    color: 'purple'
  },
  {
    name: 'Trainer Profile',
    icon: <UserRound />,
    color: 'teal'
  },
  {
    name: 'Needs Attention',
    icon: <AlertTriangle />,
    color: 'orange'
  },
  {
    name: 'Learner Management',
    icon: <UserRoundPlus />,
    color: 'teal'
  }
];

const reasons = [
  'Difficulty understanding the topic',
  'Teaching methodology',
  'Course content',
  'Session pace',
  'Technical or scheduling issue',
  'Other'
];

function num(value: number | undefined, digits = 2) {
  return typeof value === 'number' && Number.isFinite(value)
    ? value.toFixed(digits)
    : '—';
}

function percent(value: number | undefined) {
  return `${num(value, 1)}%`;
}

function unique(items: string[]) {
  return [...new Set(items.filter(Boolean))].sort();
}

function extractRows<T>(data: unknown, keys: string[]): T[] {
  if (Array.isArray(data)) return data as T[];

  if (data && typeof data === 'object') {
    const object = data as Record<string, unknown>;

    for (const key of keys) {
      if (Array.isArray(object[key])) {
        return object[key] as T[];
      }
    }
  }

  return [];
}

function isUnsupported(message: string) {
  const value = message.toLowerCase();

  return (
    value.includes('invalid dashboard action') ||
    value.includes('invalid action requested') ||
    value.includes('not supported') ||
    value.includes('not available')
  );
}

async function requestDashboard(
  action: string,
  signal: AbortSignal
): Promise<unknown> {
  const response = await fetch('/api/dashboard', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ action }),
    signal
  });

  let result: ApiResponse;

  try {
    result = await response.json() as ApiResponse;
  } catch {
    throw new Error('Invalid dashboard server response.');
  }

  if (response.status === 401) {
    throw new Error('ADMIN_SESSION_EXPIRED');
  }

  if (!response.ok || result.success !== true) {
    throw new Error(
      result.error || 'Could not load dashboard data.'
    );
  }

  return result.data;
}

function Heading({
  title,
  subtitle,
  icon,
  color = 'purple'
}: {
  title: string;
  subtitle: string;
  icon: ReactNode;
  color?: string;
}) {
  return (
    <div className="v-head">
      <div className={`v-head-icon v-${color}`}>
        {icon}
      </div>

      <div>
        <h1>{title}</h1>

        <p className="v-live">
          <span className="v-live-dot" />
          {subtitle}
        </p>
      </div>
    </div>
  );
}

function Card({
  children,
  color = 'purple',
  className = ''
}: {
  children: ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <div className={`v-card v-card-${color} ${className}`}>
      {children}
    </div>
  );
}

function Panel({
  title,
  icon,
  children,
  color = 'purple'
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  color?: string;
}) {
  return (
    <Card color={color}>
      <h2 className="v-panel-title">
        <span className="v-panel-icon">{icon}</span>
        {title}
      </h2>

      {children}
    </Card>
  );
}

function Sparkline({
  color,
  downward = false
}: {
  color: string;
  downward?: boolean;
}) {
  return (
    <svg
      className="v-spark"
      viewBox="0 0 110 28"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={
          downward
            ? '0,3 18,8 37,6 56,16 77,17 110,25'
            : '0,25 18,19 37,22 56,12 77,14 110,3'
        }
      />
    </svg>
  );
}

function Metric({
  label,
  value,
  icon,
  color = 'purple',
  subtitle,
  downward = false
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  color?: string;
  subtitle?: string;
  downward?: boolean;
}) {
  const colors: Record<string, string> = {
    purple: '#a855f7',
    teal: '#14d1c4',
    yellow: '#fbbf24',
    orange: '#fb923c'
  };

  return (
    <Card color={color} className="v-metric">
      <div className="v-metric-top">
        <span>{label}</span>

        <span className={`v-metric-icon v-${color}`}>
          {icon}
        </span>
      </div>

      <div>
        <strong className="v-metric-value">{value}</strong>

        {subtitle ? (
          <small className="v-muted">{subtitle}</small>
        ) : (
          <Sparkline
            color={colors[color]}
            downward={downward}
          />
        )}
      </div>
    </Card>
  );
}

function MetricGrid({
  items
}: {
  items: {
    label: string;
    value: string | number;
    icon: ReactNode;
    color?: string;
    subtitle?: string;
    downward?: boolean;
  }[];
}) {
  return (
    <div className="v-metric-grid">
      {items.map(item => (
        <Metric key={item.label} {...item} />
      ))}
    </div>
  );
}

function Progress({
  value,
  color = 'teal',
  segmented = false
}: {
  value: number;
  color?: string;
  segmented?: boolean;
}) {
  const safe = Math.max(0, Math.min(100, value || 0));

  if (segmented) {
    return (
      <div className={`v-segments v-segments-${color}`}>
        {Array.from({ length: 40 }, (_, index) => (
          <span
            key={index}
            className={
              index < Math.round(safe / 2.5)
                ? 'filled'
                : ''
            }
          />
        ))}
      </div>
    );
  }

  return (
    <div className="v-track">
      <div
        className={`v-fill v-fill-${color}`}
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}

function Rating({
  label,
  value,
  color = 'purple'
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <div className="v-rating-row">
      <span>{label}</span>

      <div className="v-rating-track">
        <Progress
          value={(value / 5) * 100}
          color={color}
        />

        <span className="v-goal-marker" />
      </div>

      <strong>{num(value)}</strong>
    </div>
  );
}

function Donut({
  received,
  pending
}: {
  received: number;
  pending: number;
}) {
  const total = received + pending;
  const completion = total ? received / total : 0;
  const circumference = 2 * Math.PI * 80;

  return (
    <div className="v-donut-layout">
      <div className="v-donut">
        <svg
          viewBox="0 0 200 200"
          role="img"
          aria-label="Feedback completion"
        >
          <circle
            cx="100"
            cy="100"
            r="80"
            stroke="#14d1c4"
            strokeWidth="26"
            fill="none"
          />

          <circle
            className="v-donut-arc"
            cx="100"
            cy="100"
            r="80"
            stroke="#a855f7"
            strokeWidth="26"
            fill="none"
            strokeDasharray={
              `${completion * circumference} ${circumference}`
            }
            transform="rotate(-90 100 100)"
          />
        </svg>

        <div className="v-donut-label">
          <strong>{percent(completion * 100)}</strong>
          <span>Completed</span>
        </div>
      </div>

      <div className="v-donut-legend">
        <div>
          <span>
            <i className="v-dot-purple" />
            Received
          </span>

          <strong>{received}</strong>
        </div>

        <div>
          <span>
            <i className="v-dot-teal" />
            Pending
          </span>

          <strong>{pending}</strong>
        </div>
      </div>
    </div>
  );
}

function TrendChart({
  rows
}: {
  rows: Trend[];
}) {
  if (!rows.length) {
    return (
      <div className="v-empty">
        Weekly rating data is not available yet.
      </div>
    );
  }

  const sorted = [...rows].sort((a, b) =>
    String(a.week || a.month || a.label || '')
      .localeCompare(
        String(b.week || b.month || b.label || '')
      )
  );

  const x = (index: number) =>
    45 + (index * 650) / Math.max(1, sorted.length - 1);

  const y = (value: number) =>
    175 - (value / 5) * 150;

  const path = sorted.map((item, index) =>
    `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(item.averageOverall)}`
  ).join(' ');

  return (
    <div className="v-chart-scroll">
      <svg
        viewBox="0 0 720 210"
        className="v-line-chart"
      >
        {[1, 2, 3, 4, 5].map(value => (
          <g key={value}>
            <line
              x1="45"
              x2="700"
              y1={y(value)}
              y2={y(value)}
              stroke="rgba(255,255,255,.12)"
              strokeDasharray="4 6"
            />

            <text
              x="30"
              y={y(value) + 4}
              fill="#aaa5bd"
              fontSize="12"
            >
              {value}
            </text>
          </g>
        ))}

        <path
          d={path}
          fill="none"
          stroke="#14d1c4"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {sorted.map((item, index) => (
          <g key={index}>
            <circle
              cx={x(index)}
              cy={y(item.averageOverall)}
              r="5"
              fill="#a855f7"
              stroke="#08070f"
              strokeWidth="2"
            >
              <title>
                {`${item.week || item.month || item.label}: ${num(item.averageOverall)}`}
              </title>
            </circle>

            {(
              sorted.length <= 8 ||
              index % Math.ceil(sorted.length / 8) === 0
            ) && (
              <text
                x={x(index)}
                y="203"
                textAnchor="middle"
                fontSize="11"
                fill="#aaa5bd"
              >
                {String(
                  item.week || item.month || item.label || ''
                ).slice(-8)}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

function SelectBox({
  value,
  onChange,
  options,
  all
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  all?: string;
}) {
  return (
    <select
      className="v-select"
      value={value}
      onChange={event => onChange(event.target.value)}
    >
      {all && (
        <option value="All">{all}</option>
      )}

      {options.map(option => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function Empty({
  message
}: {
  message: string;
}) {
  return (
    <div className="v-empty">{message}</div>
  );
}

function Overview({
  stats,
  details
}: {
  stats: OverviewStats;
  details: {
    rejectedRows?: number;
    weeklyTrend?: Trend[];
  } | null;
}) {
  return (
    <>
      <Heading
        title="Dashboard Overview"
        subtitle="Course feedback at a glance"
        icon={<LayoutDashboard />}
      />

      <MetricGrid items={[
        {
          label: 'Total Responses',
          value: stats.receivedFeedback,
          icon: <MessageSquare />
        },
        {
          label: 'Registered Learners',
          value: stats.totalLearners,
          icon: <Users />,
          color: 'teal'
        },
        {
          label: 'Pending Responses',
          value: stats.pendingFeedback,
          icon: <Clock3 />,
          color: 'yellow',
          downward: true
        },
        {
          label: 'Average Rating',
          value: num(stats.averageOverall),
          icon: <Star />,
          subtitle: 'Out of 5'
        }
      ]} />

      <div className="v-two">
        <Panel
          title="Feedback Completion"
          icon={<PieChart />}
        >
          <Donut
            received={stats.receivedFeedback}
            pending={stats.pendingFeedback}
          />
        </Panel>

        <Panel
          title="Average Ratings"
          icon={<Star />}
          color="teal"
        >
          <div className="v-ratings">
            <Rating
              label="Teaching"
              value={stats.averageTeaching}
            />

            <Rating
              label="Content"
              value={stats.averageContent}
              color="teal"
            />

            <Rating
              label="Pace"
              value={stats.averagePace}
            />

            <Rating
              label="Overall"
              value={stats.averageOverall}
              color="teal"
            />
          </div>

          <div className="v-goal-text">
            Goal 4.0
          </div>
        </Panel>
      </div>

      <div className="v-space">
        <MetricGrid items={[
          {
            label: 'Total Batches',
            value: stats.totalBatches,
            icon: <Layers />
          },
          {
            label: 'Batch-Module Assignments',
            value: stats.totalModules,
            icon: <BookOpen />,
            color: 'teal'
          },
          {
            label: 'Low-Rated Responses',
            value: stats.needsAttention,
            icon: <AlertTriangle />,
            color: 'orange'
          },
          {
            label: 'Rejected Rows',
            value:
              details?.rejectedRows ??
              stats.rejectedRows ??
              '—',
            icon: <ClipboardList />,
            color: 'yellow'
          }
        ]} />
      </div>

      {(details?.weeklyTrend?.length ||
        stats.weeklyTrend?.length) ? (
        <div className="v-space">
          <Panel
            title="Weekly Rating Trend"
            icon={<TrendingUp />}
          >
            <TrendChart
              rows={
                details?.weeklyTrend ||
                stats.weeklyTrend ||
                []
              }
            />
          </Panel>
        </div>
      ) : null}
    </>
  );
}

function BatchComparison({
  batches,
  modules
}: {
  batches: Batch[];
  modules: ModuleRecord[];
}) {
  const [filter, setFilter] = useState<
    'all' | 'low' | 'good'
  >('all');

  const [sort, setSort] = useState<
    'completion' | 'name'
  >('completion');

  const [selectedBatch, setSelectedBatch] = useState('All');

  const filtered = useMemo(() => {
    const result = batches.filter(batch =>
      filter === 'all' ||
      (filter === 'low' && batch.completionRate < 50) ||
      (filter === 'good' && batch.completionRate >= 70)
    );

    return result.sort((a, b) =>
      sort === 'name'
        ? a.batchCode.localeCompare(b.batchCode)
        : b.completionRate - a.completionRate
    );
  }, [batches, filter, sort]);

  const low = batches.filter(
    batch => batch.completionRate < 50
  );

  const lowest = [...batches].sort(
    (a, b) => a.completionRate - b.completionRate
  )[0];

  return (
    <>
      <Heading
        title="Batch Comparison"
        subtitle="Compare feedback across batches and modules"
        icon={<BarChart3 />}
        color="teal"
      />

      <MetricGrid items={[
        {
          label: 'Total Batches',
          value: batches.length,
          icon: <Layers />
        },
        {
          label: 'Total Responses',
          value: batches.reduce(
            (sum, b) => sum + b.receivedFeedback,
            0
          ),
          icon: <MessageSquare />,
          color: 'teal'
        },
        {
          label: 'Pending Feedback',
          value: batches.reduce(
            (sum, b) => sum + b.pendingFeedback,
            0
          ),
          icon: <Clock3 />,
          color: 'yellow'
        },
        {
          label: modules.length
            ? 'Low Response Modules'
            : 'Low Response Batches',
          value: modules.length
            ? modules.filter(
                m => (m.responseRate ?? 100) < 50
              ).length
            : low.length,
          icon: <AlertTriangle />,
          color: 'orange'
        }
      ]} />

      <Panel
        title="Batch Completion"
        icon={<BarChart3 />}
      >
        <div className="v-filter-row">
          {([
            ['all', 'All'],
            ['low', 'Needs a push'],
            ['good', 'On track']
          ] as const).map(([value, label]) => (
            <button
              key={value}
              className={
                `v-chip ${filter === value ? 'active' : ''}`
              }
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}

          <select
            className="v-select v-sort"
            value={sort}
            onChange={event =>
              setSort(
                event.target.value as 'completion' | 'name'
              )
            }
          >
            <option value="completion">
              Sort: completion
            </option>
            <option value="name">
              Sort: name
            </option>
          </select>
        </div>

        {filtered.map((batch, index) => {
          const color =
            batch.completionRate < 50
              ? 'orange'
              : batch.completionRate >= 70
                ? 'teal'
                : 'purple';

          return (
            <div
              className="v-batch-row"
              key={batch.batchCode}
            >
              <div className="v-batch-top">
                <div className="v-batch-name">
                  <span className="v-rank">
                    {index + 1}
                  </span>

                  <strong>{batch.batchCode}</strong>

                  <span className={`v-tag v-tag-${color}`}>
                    {batch.completionRate < 50
                      ? 'Needs a push'
                      : batch.completionRate >= 70
                        ? 'On track'
                        : 'Building'}
                  </span>
                </div>

                <span className="v-muted">
                  {batch.receivedFeedback} /{' '}
                  {batch.expectedFeedback} responses
                </span>
              </div>

              <div className="v-batch-progress">
                <Progress
                  value={batch.completionRate}
                  color={color}
                  segmented
                />

                <strong>
                  {percent(batch.completionRate)}
                </strong>
              </div>
            </div>
          );
        })}

        {!filtered.length && (
          <Empty message="No batches match this filter." />
        )}

        {lowest && (
          <div className="v-alert-note">
            <AlertTriangle size={18} />

            <span>
              <strong>{lowest.batchCode}</strong> has
              the lowest completion rate at{' '}
              {percent(lowest.completionRate)}.
            </span>
          </div>
        )}
      </Panel>

      {modules.length > 0 && (
        <div className="v-space">
          <Panel
            title="Module Response Rates"
            icon={<Filter />}
            color="teal"
          >
            <div className="v-filter-row">
              <SelectBox
                value={selectedBatch}
                onChange={setSelectedBatch}
                options={unique(
                  modules.map(m => m.batchCode)
                )}
                all="All Batches"
              />
            </div>

            <div className="v-table-wrap">
              <table className="v-table">
                <thead>
                  <tr>
                    <th>Batch</th>
                    <th>Module</th>
                    <th>Trainer</th>
                    <th>Responses</th>
                    <th>Response Rate</th>
                    <th>Overall Rating</th>
                  </tr>
                </thead>

                <tbody>
                  {modules
                    .filter(m =>
                      selectedBatch === 'All' ||
                      m.batchCode === selectedBatch
                    )
                    .map((m, index) => (
                      <tr key={index}>
                        <td>{m.batchCode}</td>
                        <td>{m.module}</td>
                        <td>{m.trainer}</td>
                        <td>{m.responses}</td>
                        <td>
                          <span
                            className={
                              (m.responseRate ?? 100) < 50
                                ? 'v-warning'
                                : 'v-success'
                            }
                          >
                            {percent(m.responseRate)}
                          </span>
                        </td>
                        <td>{num(m.averageOverall)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}
    </>
  );
}

function PendingFeedback({
  rows
}: {
  rows: ModuleRecord[];
}) {
  const [batch, setBatch] = useState('All');
  const [module, setModule] = useState('All');

  const filtered = rows.filter(row =>
    (batch === 'All' || row.batchCode === batch) &&
    (module === 'All' || row.module === module)
  );

  return (
    <>
      <Heading
        title="Pending Feedback"
        subtitle="Monitor pending responses"
        icon={<ClipboardList />}
        color="yellow"
      />

      <MetricGrid items={[
        {
          label: 'Pending Responses',
          value: filtered.reduce(
            (sum, row) => sum + (row.pending || 0),
            0
          ),
          icon: <Clock3 />,
          color: 'yellow'
        },
        {
          label: 'Batch-Module Assignments',
          value: filtered.length,
          icon: <Layers />
        },
        {
          label: 'Low Response Modules',
          value: filtered.filter(
            row => (row.responseRate ?? 100) < 50
          ).length,
          icon: <AlertTriangle />,
          color: 'orange'
        }
      ]} />

      <Panel
        title="Pending Feedback Details"
        icon={<Search />}
      >
        <div className="v-filter-row">
          <SelectBox
            value={batch}
            onChange={setBatch}
            options={unique(
              rows.map(row => row.batchCode)
            )}
            all="All Batches"
          />

          <SelectBox
            value={module}
            onChange={setModule}
            options={unique(
              rows.map(row => row.module)
            )}
            all="All Modules"
          />
        </div>

        <div className="v-table-wrap">
          <table className="v-table">
            <thead>
              <tr>
                <th>Batch</th>
                <th>Module</th>
                <th>Trainer</th>
                <th>Submitted</th>
                <th>Pending</th>
                <th>Response Rate</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((row, index) => (
                <tr key={index}>
                  <td>{row.batchCode}</td>
                  <td>{row.module}</td>
                  <td>{row.trainer}</td>
                  <td>{row.responses}</td>
                  <td className="v-warning">
                    {row.pending ?? '—'}
                  </td>
                  <td>
                    {percent(row.responseRate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!filtered.length && (
          <Empty message="No pending feedback records found." />
        )}
      </Panel>
    </>
  );
}

function ModuleComparison({
  rows
}: {
  rows: ModuleRecord[];
}) {
  const modules = unique(rows.map(row => row.module));
  const [selected, setSelected] = useState('');

  const module = selected || modules[0] || '';
  const filtered = rows.filter(row => row.module === module);

  return (
    <>
      <Heading
        title="Module Comparison"
        subtitle="Compare modules across batches"
        icon={<Layers />}
      />

      <div className="v-selector-card">
        <span className="v-selector-icon v-purple">
          <BookOpen />
        </span>

        <div>
          <span className="v-muted">
            Select Module
          </span>

          <SelectBox
            value={module}
            onChange={setSelected}
            options={modules}
          />
        </div>
      </div>

      <MetricGrid items={[
        {
          label: 'Batches',
          value: filtered.length,
          icon: <Layers />
        },
        {
          label: 'Responses',
          value: filtered.reduce(
            (sum, row) => sum + row.responses,
            0
          ),
          icon: <MessageSquare />,
          color: 'teal'
        },
        {
          label: 'Trainers',
          value: new Set(
            filtered.map(row => row.trainer)
          ).size,
          icon: <Users />,
          color: 'yellow'
        }
      ]} />

      <Panel
        title="Overall Rating by Batch"
        icon={<BarChart3 />}
      >
        {filtered.map((row, index) => (
          <div
            className="v-comparison-row"
            key={index}
          >
            <div className="v-batch-top">
              <strong>{row.batchCode}</strong>

              <span className="v-muted">
                {row.trainer} ·{' '}
                {num(row.averageOverall)} / 5
              </span>
            </div>

            <Progress
              value={row.averageOverall / 5 * 100}
              color="purple"
            />
          </div>
        ))}

        {!filtered.length && (
          <Empty message="No module comparison data available." />
        )}
      </Panel>

      <div className="v-space">
        <Panel
          title="Detailed Ratings"
          icon={<Star />}
          color="teal"
        >
          <div className="v-table-wrap">
            <table className="v-table">
              <thead>
                <tr>
                  <th>Batch</th>
                  <th>Trainer</th>
                  <th>Responses</th>
                  <th>Overall</th>
                  <th>Teaching</th>
                  <th>Content</th>
                  <th>Pace</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((row, index) => (
                  <tr key={index}>
                    <td>{row.batchCode}</td>
                    <td>{row.trainer}</td>
                    <td>{row.responses}</td>
                    <td>{num(row.averageOverall)}</td>
                    <td>{num(row.averageTeaching)}</td>
                    <td>{num(row.averageContent)}</td>
                    <td>{num(row.averagePace)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  );
}

function TrainerProfile({
  trainers,
  trends
}: {
  trainers: Trainer[];
  trends: (Trend & { trainer: string })[];
}) {
  const [selected, setSelected] = useState('');

  const trainerName =
    selected || trainers[0]?.trainer || '';

  const trainer = trainers.find(
    item => item.trainer === trainerName
  );

  return (
    <>
      <Heading
        title="Trainer Profile"
        subtitle="Review trainer performance"
        icon={<UserRound />}
        color="teal"
      />

      <div className="v-selector-card">
        <span className="v-selector-icon v-teal">
          <UserRound />
        </span>

        <div>
          <span className="v-muted">
            Select Trainer
          </span>

          <SelectBox
            value={trainerName}
            onChange={setSelected}
            options={trainers.map(
              item => item.trainer
            )}
          />
        </div>
      </div>

      {!trainer ? (
        <Empty message="Trainer data is not available." />
      ) : (
        <>
          <Card
            color="purple"
            className="v-trainer-hero"
          >
            <div className="v-trainer-person">
              <div className="v-trainer-avatar">
                <GraduationCap />
              </div>

              <div>
                <h2>{trainer.trainer}</h2>

                <p className="v-muted">
                  {trainer.responses} learner responses
                </p>
              </div>
            </div>

            <div className="v-trainer-rating">
              <Star />

              <strong>
                {num(trainer.averageOverall)}
              </strong>

              <span>/ 5 Overall</span>
            </div>
          </Card>

          <MetricGrid items={[
            {
              label: 'Teaching',
              value: num(trainer.averageTeaching),
              icon: <Star />
            },
            {
              label: 'Content',
              value: num(trainer.averageContent),
              icon: <BookOpen />,
              color: 'teal'
            },
            {
              label: 'Pace',
              value: num(trainer.averagePace),
              icon: <Clock3 />,
              color: 'yellow'
            }
          ]} />

          <Panel
            title="Trainer Rating Trend"
            icon={<TrendingUp />}
          >
            <TrendChart
              rows={trends.filter(
                t => t.trainer === trainerName
              )}
            />
          </Panel>

          <div className="v-space">
            <Panel
              title="Performance by Batch and Module"
              icon={<Layers />}
            >
              <div className="v-table-wrap">
                <table className="v-table">
                  <thead>
                    <tr>
                      <th>Batch</th>
                      <th>Module</th>
                      <th>Responses</th>
                      <th>Average Overall</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(trainer.breakdown || []).map(
                      (row, index) => (
                        <tr key={index}>
                          <td>{row.batchCode}</td>
                          <td>{row.module}</td>
                          <td>{row.responses}</td>
                          <td className="v-rating-value">
                            ★ {num(row.averageOverall)}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>
        </>
      )}
    </>
  );
}

function NeedsAttention({
  rows,
  followups,
  onChange
}: {
  rows: Attention[];
  followups: Record<string, Followup>;
  onChange: (key: string, value: Followup) => void;
}) {
  const [selectedKey, setSelectedKey] = useState('');

  const getKey = (item: Attention) =>
    `${item.batchCode}|${item.module}`;

  const selected =
    rows.find(row => getKey(row) === selectedKey) ||
    rows[0];

  const key = selected ? getKey(selected) : '';

  const note = followups[key] || {
    status: 'Pending',
    reason: '',
    note: ''
  };

  function update(
    field: keyof Followup,
    value: string
  ) {
    onChange(key, {
      ...note,
      [field]: value
    });
  }

  async function copyFollowup() {
    if (!selected || !note.note.trim()) return;

    const content = [
      `Batch: ${selected.batchCode}`,
      `Module: ${selected.module}`,
      `Trainer: ${selected.trainer || '—'}`,
      `Average Rating: ${num(selected.averageOverall)}`,
      `Status: ${note.status}`,
      `Reason: ${note.reason}`,
      `Follow-up Note: ${note.note}`
    ].join('\n');

    try {
      await navigator.clipboard.writeText(content);
    } catch {
      window.alert(
        'Could not copy the notes. Please copy them manually.'
      );
    }
  }

  return (
    <>
      <Heading
        title="Needs Attention"
        subtitle="Review low ratings and document follow-ups"
        icon={<AlertTriangle />}
        color="orange"
      />

      <MetricGrid items={[
        {
          label: 'Needs Review',
          value: rows.length,
          icon: <AlertTriangle />,
          color: 'orange'
        },
        {
          label: 'Affected Batches',
          value: new Set(
            rows.map(row => row.batchCode)
          ).size,
          icon: <Layers />
        },
        {
          label: 'Notes Drafted',
          value: rows.filter(
            row => Boolean(
              followups[getKey(row)]?.note.trim()
            )
          ).length,
          icon: <MessageSquare />,
          color: 'teal'
        }
      ]} />

      <Panel
        title="Low-Rated Batch-Module Combinations"
        icon={<AlertTriangle />}
      >
        <div className="v-table-wrap">
          <table className="v-table">
            <thead>
              <tr>
                <th>Batch</th>
                <th>Module</th>
                <th>Trainer</th>
                <th>Responses</th>
                <th>Average Rating</th>
                <th>Follow-up</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {rows.map(row => (
                <tr key={getKey(row)}>
                  <td>{row.batchCode}</td>
                  <td>{row.module}</td>
                  <td>{row.trainer || '—'}</td>
                  <td>{row.responses ?? '—'}</td>

                  <td className="v-warning">
                    ★ {num(row.averageOverall)}
                  </td>

                  <td>
                    {followups[getKey(row)]?.status ||
                      'Pending'}
                  </td>

                  <td>
                    <button
                      className="v-small-button"
                      onClick={() => {
                        setSelectedKey(getKey(row));

                        document
                          .getElementById('v-followup')
                          ?.scrollIntoView({
                            behavior: 'smooth'
                          });
                      }}
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!rows.length && (
          <Empty message="No low-rated modules found." />
        )}
      </Panel>

      {selected && (
        <div
          className="v-space"
          id="v-followup"
        >
          <Panel
            title="Learner Follow-up Notes"
            icon={<MessageCircle />}
            color="teal"
          >
            <div className="v-followup-summary">
              <div>
                <span>Batch</span>
                <strong>{selected.batchCode}</strong>
              </div>

              <div>
                <span>Module</span>
                <strong>{selected.module}</strong>
              </div>

              <div>
                <span>Trainer</span>
                <strong>
                  {selected.trainer || '—'}
                </strong>
              </div>

              <div>
                <span>Average Rating</span>

                <strong className="v-warning">
                  {num(selected.averageOverall)} / 5
                </strong>
              </div>
            </div>

            <div className="v-form-grid">
              <label>
                <span>Follow-up Status</span>

                <SelectBox
                  value={note.status}
                  onChange={value =>
                    update('status', value)
                  }
                  options={[
                    'Pending',
                    'Learner Contacted',
                    'Resolved'
                  ]}
                />
              </label>

              <label>
                <span>Reason for Low Rating</span>

                <SelectBox
                  value={note.reason}
                  onChange={value =>
                    update('reason', value)
                  }
                  options={['', ...reasons]}
                />
              </label>
            </div>

            <label className="v-note-label">
              <span>
                Admin Comments / Discussion Notes
              </span>

              <textarea
                value={note.note}
                onChange={event =>
                  update('note', event.target.value)
                }
                maxLength={1000}
                rows={5}
                placeholder="Enter follow-up details..."
              />
            </label>

            <div className="v-form-footer">
              <button
                className="v-primary-button"
                disabled={!note.note.trim()}
                onClick={() => void copyFollowup()}
              >
                <ClipboardList size={17} />
                Copy Follow-up Notes
              </button>

              <span className="v-muted">
                Draft only — not saved to Google Sheets.
              </span>
            </div>
          </Panel>
        </div>
      )}
    </>
  );
}

function MissingConnection({
  section
}: {
  section: Section;
}) {
  return (
    <Card color="yellow">
      <div className="v-connection-message">
        <Activity size={27} />

        <h2>
          {section} is not connected yet
        </h2>

        <p>
          This section's data endpoint is not
          currently available. The existing
          dashboard data has not been changed.
        </p>
      </div>
    </Card>
  );
}

function Background() {
  return (
    <div
      className="v-background"
      aria-hidden="true"
    >
      <div className="v-aurora v-aurora-one" />
      <div className="v-aurora v-aurora-two" />
      <div className="v-aurora v-aurora-three" />
      <div className="v-grid-background" />

      <svg
        className="v-waves v-waves-top"
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient
            id="v-wave-one"
            x1="0"
            x2="1"
          >
            <stop
              offset="0"
              stopColor="#7c3aed"
              stopOpacity="0"
            />

            <stop
              offset=".5"
              stopColor="#a855f7"
            />

            <stop
              offset="1"
              stopColor="#14d1c4"
            />
          </linearGradient>
        </defs>

        {[0, 15, 30, 45, 60].map(
          (offset, index) => (
            <path
              key={offset}
              d={`M0 ${90 + offset}
                C240 ${190 + offset}
                420 ${10 + offset}
                720 ${100 + offset}
                S1200 ${190 + offset}
                1440 ${70 + offset}`}
              stroke="url(#v-wave-one)"
              strokeWidth="1.5"
              opacity={0.8 - index * 0.13}
              fill="none"
            />
          )
        )}
      </svg>
    </div>
  );
}

/* =========================================
   AUTHENTICATED DASHBOARD
========================================= */

function DashboardContent({
  onLogout,
  onSessionExpired
}: {
  onLogout: () => Promise<void>;
  onSessionExpired: () => void;
}) {
  const [section, setSection] =
    useState<Section>('Overview');

  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState<unknown>(null);
  const [extra, setExtra] = useState<unknown>(null);
  const [connected, setConnected] = useState(true);

  const [followups, setFollowups] = useState<
    Record<string, Followup>
  >({});

  useEffect(() => {
    if (section === 'Learner Management') {
      setLoading(false);
      setError('');
      return;
    }

    const controller = new AbortController();

    const cached = dashboardCache.get(section);

    const cacheIsFresh =
      cached !== undefined &&
      Date.now() - cached.timestamp < CACHE_DURATION;

    if (cacheIsFresh) {
      setData(cached.data);
      setExtra(cached.extra);
      setConnected(true);
      setError('');
      setLoading(false);

      return () => controller.abort();
    }

    setData(cached?.data ?? null);
    setExtra(cached?.extra ?? null);
    setError('');
    setConnected(true);
    setLoading(true);

    async function loadDashboard() {
      const action = primaryActions[section];

      if (unavailableActions.has(action)) {
        if (!controller.signal.aborted) {
          setConnected(false);
          setLoading(false);
        }

        return;
      }

      try {
        const primary = await requestDashboard(
          action,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setData(primary);
        setError('');
        setConnected(true);
        setLoading(false);

        dashboardCache.set(section, {
          data: primary,
          extra: cached?.extra ?? null,
          timestamp: Date.now()
        });

        const optional = optionalActions[section];

        if (
          !optional ||
          unavailableActions.has(optional)
        ) {
          return;
        }

        try {
          const details = await requestDashboard(
            optional,
            controller.signal
          );

          if (controller.signal.aborted) return;

          setExtra(details);

          dashboardCache.set(section, {
            data: primary,
            extra: details,
            timestamp: Date.now()
          });
        } catch (optionalError) {
          if (controller.signal.aborted) return;

          const message =
            optionalError instanceof Error
              ? optionalError.message
              : 'Unknown error';

          if (message === 'ADMIN_SESSION_EXPIRED') {
            onSessionExpired();
            return;
          }

          if (isUnsupported(message)) {
            unavailableActions.add(optional);
          }
        }
      } catch (requestError) {
        if (controller.signal.aborted) return;

        const message =
          requestError instanceof Error
            ? requestError.message
            : 'Unknown error';

        if (message === 'ADMIN_SESSION_EXPIRED') {
          onSessionExpired();
          return;
        }

        if (isUnsupported(message)) {
          unavailableActions.add(action);
          setConnected(false);
        } else {
          setError(message);
        }

        setLoading(false);
      }
    }

    void loadDashboard();

    return () => controller.abort();
  }, [section, refresh, onSessionExpired]);

  function refreshDashboard() {
    if (section === 'Learner Management') return;
    dashboardCache.delete(section);
    unavailableActions.delete(primaryActions[section]);

    const optional = optionalActions[section];

    if (optional) {
      unavailableActions.delete(optional);
    }

    setRefresh(value => value + 1);
  }

  const overview = data as OverviewStats | null;

  const batchData = data as {
    batches?: Batch[];
  } | null;

  const batchModules = extractRows<ModuleRecord>(
    extra,
    ['rows', 'modules', 'batchModules']
  );

  const pendingModules = extractRows<ModuleRecord>(
    data,
    ['rows', 'modules', 'pendingModules']
  );

  const moduleRows = extractRows<ModuleRecord>(
    data,
    ['rows', 'modules', 'comparisons']
  );

  const trainers = extractRows<Trainer>(
    data,
    ['trainers', 'rows']
  );

  const trainerTrends =
    data && typeof data === 'object'
      ? extractRows<Trend & { trainer: string }>(
          (data as Record<string, unknown>).trends,
          ['rows', 'trends']
        )
      : [];

  const attentionRows = extractRows<Attention>(
    data,
    ['rows', 'items', 'attention']
  );

  return (
    <div className="v-dashboard">
      <Background />

      <header className="v-header">
        <div className="v-brand">
          <GraduationCap />

          <strong>
            Course Feedback Portal
          </strong>

          <span className="v-brand-divider" />

          <span>
            Admin Dashboard
          </span>
        </div>

        <div className="v-header-right">
          <span className="v-header-live">
            <CalendarDays size={16} />
            Live Dashboard
          </span>

          <a
            href="/"
            className="v-back-button"
          >
            <ArrowLeft size={16} />
            Learner Portal
          </a>

          <button
            type="button"
            className="v-back-button"
            style={{
              color: '#fb923c',
              cursor: 'pointer'
            }}
            onClick={() => void onLogout()}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <div className="v-layout">
        <aside className="v-sidebar">
          <nav aria-label="Admin sections">
            {navItems.map(item => (
              <button
                type="button"
                key={item.name}
                className={`v-nav-item ${
                  section === item.name
                    ? 'selected'
                    : ''
                }`}
                onClick={() =>
                  setSection(item.name)
                }
              >
                <span
                  className={`v-nav-icon v-${item.color}`}
                >
                  {item.icon}
                </span>

                <span>{item.name}</span>
              </button>
            ))}
          </nav>

          <div className="v-sidebar-footer">
            <LockKeyhole size={15} />
            Secure Admin Dashboard
          </div>
        </aside>

        <main className="v-main">
          {section === 'Learner Management' ? (
            <LearnerManagement onSessionExpired={onSessionExpired} />
          ) : (
            <>
          <div className="v-toolbar">
            <button
              type="button"
              className="v-refresh"
              disabled={loading}
              onClick={refreshDashboard}
            >
              <RefreshCw
                size={17}
                className={
                  loading ? 'v-spin' : ''
                }
              />

              Refresh
            </button>
          </div>

          {loading ? (
            <Card>
              <Empty
                message="Loading live feedback data..."
              />
            </Card>
          ) : error ? (
            <Card color="orange">
              <div className="v-connection-message">
                <AlertTriangle size={26} />

                <h2>
                  Unable to Load Dashboard
                </h2>

                <p>{error}</p>

                <button
                  className="v-primary-button"
                  onClick={refreshDashboard}
                >
                  Try Again
                </button>
              </div>
            </Card>
          ) : !connected ? (
            <MissingConnection section={section} />
          ) : (
            <>
              {section === 'Overview' &&
                overview && (
                  <Overview
                    stats={overview}
                    details={
                      extra as {
                        rejectedRows?: number;
                        weeklyTrend?: Trend[];
                      } | null
                    }
                  />
                )}

              {section === 'Batch Comparison' && (
                <BatchComparison
                  batches={
                    batchData?.batches || []
                  }
                  modules={batchModules}
                />
              )}

              {section === 'Pending Feedback' && (
                <PendingFeedback
                  rows={pendingModules}
                />
              )}

              {section === 'Module Comparison' && (
                <ModuleComparison
                  rows={moduleRows}
                />
              )}

              {section === 'Trainer Profile' && (
                <TrainerProfile
                  trainers={trainers}
                  trends={trainerTrends}
                />
              )}

              {section === 'Needs Attention' && (
                <NeedsAttention
                  rows={attentionRows}
                  followups={followups}
                  onChange={(key, value) =>
                    setFollowups(previous => ({
                      ...previous,
                      [key]: value
                    }))
                  }
                />
              )}
            </>
          )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

/* =========================================
   ADMIN LOGIN / SESSION CONTROLLER
========================================= */

export default function AdminDashboard() {
  const [authenticated, setAuthenticated] =
    useState(false);

  const [checking, setChecking] =
    useState(true);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch(
          '/api/admin-session',
          {
            method: 'GET',
            credentials: 'same-origin',
            cache: 'no-store'
          }
        );

        if (!response.ok) {
          throw new Error('Session check failed.');
        }

        const result =
          await response.json() as ApiResponse;

        if (active) {
          setAuthenticated(
            result.authenticated === true
          );
        }
      } catch {
        if (active) {
          setAuthenticated(false);
        }
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    }

    void checkSession();

    return () => {
      active = false;
    };
  }, []);

  function sessionExpired() {
    dashboardCache.clear();
    setAuthenticated(false);
  }

  async function logout() {
    try {
      const response = await fetch(
        '/api/admin-logout',
        {
          method: 'POST',
          credentials: 'same-origin',
          cache: 'no-store'
        }
      );

      if (!response.ok) {
        throw new Error('Logout failed.');
      }

      dashboardCache.clear();
      unavailableActions.clear();
      setAuthenticated(false);
    } catch {
      window.alert(
        'Logout could not be confirmed. Please try again.'
      );
    }
  }

  if (checking) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#08070f',
          color: '#f6f4ff',
          display: 'grid',
          placeItems: 'center',
          fontFamily:
            'Space Grotesk, sans-serif'
        }}
      >
        Checking admin access...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AdminLogin
        onLogin={() => {
          dashboardCache.clear();
          unavailableActions.clear();
          setAuthenticated(true);
        }}
      />
    );
  }

  return (
    <DashboardContent
      onLogout={logout}
      onSessionExpired={sessionExpired}
    />
  );
}
