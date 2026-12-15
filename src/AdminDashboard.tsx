
import { useEffect, useState, type ReactNode } from 'react';
import {
  GraduationCap,
  LayoutDashboard,
  BarChart3,
  ClipboardList,
  Layers,
  Presentation,
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Clock3,
  RefreshCw,
  MessageSquare,
  Users,
  Star,
  BookOpen,
  Gauge,
  TrendingUp,
  Filter,
  PieChart,
  UserRound,
  Activity,
  Search
} from 'lucide-react';
import './AdminDashboard.css';

type Section =
  | 'Overview'
  | 'Batch Comparison'
  | 'Pending Feedback'
  | 'Module Comparison'
  | 'Trainer Profile'
  | 'Needs Attention';

type OverviewData = {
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
};

type OverviewDetails = {
  totalResponses: number;
  rejectedRows: number;
  weeklyTrend: {
    week: string;
    responses: number;
    averageOverall: number;
  }[];
};

type BatchRow = {
  batchCode: string;
  totalLearners: number;
  expectedFeedback: number;
  receivedFeedback: number;
  pendingFeedback: number;
  completionRate: number;
  averageOverall: number;
};

type ModuleRow = {
  batchCode: string;
  course: string;
  module: string;
  trainer: string;
  registeredLearners: number;
  responses: number;
  pending: number;
  responseRate: number;
  lowResponse: boolean;
  averageOverall: number;
  averageTeaching: number;
  averageContent: number;
  averagePace: number;
};

type TrainerRow = {
  trainer: string;
  responses: number;
  averageOverall: number;
  averageTeaching: number;
  averageContent: number;
  averagePace: number;
  breakdown: {
    batchCode: string;
    module: string;
    responses: number;
    averageOverall: number;
  }[];
};

type TrainerTrend = {
  trainer: string;
  month: string;
  responses: number;
  averageOverall: number;
};

type AttentionRow = {
  batchCode: string;
  module: string;
  trainer: string;
  responses: number;
  averageOverall: number;
  responseRate: number;
  status: string;
};

type Followup = {
  status: string;
  reason: string;
  notes: string;
};

type DataRow = Record<string, unknown>;

const navigation: {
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
    color: 'amber'
  },
  {
    name: 'Module Comparison',
    icon: <Layers />,
    color: 'purple'
  },
  {
    name: 'Trainer Profile',
    icon: <Presentation />,
    color: 'teal'
  },
  {
    name: 'Needs Attention',
    icon: <AlertTriangle />,
    color: 'orange'
  }
];

const sectionActions: Record<Section, string[]> = {
  'Overview': [
    'getDashboardOverview',
    'getDashboardOverviewDetails'
  ],
  'Batch Comparison': [
    'getDashboardBatchComparison',
    'getDashboardBatchModules'
  ],
  'Pending Feedback': [
    'getDashboardPendingFeedback'
  ],
  'Module Comparison': [
    'getDashboardModuleComparison'
  ],
  'Trainer Profile': [
    'getDashboardTrainerProfiles'
  ],
  'Needs Attention': [
    'getDashboardNeedsAttention'
  ]
};

const reasons = [
  'Difficulty understanding the topic',
  'Teaching methodology',
  'Course content',
  'Pace of sessions',
  'Technical or scheduling issue',
  'Other'
];

function format(value: number, digits = 2) {
  return Number.isFinite(value) ? value.toFixed(digits) : '—';
}

function percentage(value: number) {
  return `${format(value, 1)}%`;
}

function unique(values: string[]) {
  return [...new Set(values)].sort();
}

async function fetchDashboard(action: string, signal: AbortSignal) {
  const response = await fetch('/api/dashboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action }),
    signal
  });

  const result = await response.json();

  if (!response.ok || result.success !== true || !result.data) {
    throw new Error(result.error || 'Could not load dashboard data.');
  }

  return result.data;
}

function SectionHeading({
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
    <div className="ad-section-heading">
      <div className={`ad-section-heading-icon ad-tone-${color}`}>
        {icon}
      </div>
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function Panel({
  title,
  icon,
  children
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="ad-panel ad-panel-new">
      <div className="ad-panel-heading-new">
        <div className="ad-panel-heading-left">
          {icon && <span className="ad-panel-heading-icon">{icon}</span>}
          <h2>{title}</h2>
        </div>
      </div>
      {children}
    </section>
  );
}

function StatCard({
  label,
  value,
  icon,
  color = 'purple',
  description
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  color?: string;
  description?: string;
}) {
  return (
    <div className={`ad-stat-card ad-stat-${color}`}>
      <div className="ad-stat-top">
        <span>{label}</span>
        <div className={`ad-stat-icon ad-tone-${color}`}>
          {icon}
        </div>
      </div>
      <strong>{value}</strong>
      {description && <small>{description}</small>}
    </div>
  );
}

function StatGrid({
  items
}: {
  items: {
    label: string;
    value: string | number;
    icon: ReactNode;
    color?: string;
    description?: string;
  }[];
}) {
  return (
    <div className="ad-stat-grid">
      {items.map(item => (
        <StatCard key={item.label} {...item} />
      ))}
    </div>
  );
}

function ProgressBar({
  value,
  color = 'teal',
  showValue = true
}: {
  value: number;
  color?: string;
  showValue?: boolean;
}) {
  const safe = Math.max(0, Math.min(100, value));

  return (
    <div className="ad-progress-wrap">
      <div className="ad-progress-track">
        <div
          className={`ad-progress-fill ad-progress-${color}`}
          style={{ width: `${safe}%` }}
        />
      </div>
      {showValue && <span>{percentage(value)}</span>}
    </div>
  );
}

function RatingBar({
  label,
  value,
  color = 'purple'
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <div className="ad-rating-line-new">
      <span>{label}</span>
      <ProgressBar
        value={value / 5 * 100}
        color={color}
        showValue={false}
      />
      <strong>{format(value)}</strong>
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
  const radius = 65;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="ad-donut-layout">
      <div className="ad-donut">
        <svg viewBox="0 0 180 180" aria-label="Feedback completion chart">
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="#30273f"
            strokeWidth="21"
          />
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="#a855f7"
            strokeWidth="21"
            strokeDasharray={`${completion * circumference} ${circumference}`}
            transform="rotate(-90 90 90)"
          />
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="#14d1c4"
            strokeWidth="21"
            strokeDasharray={`${(1 - completion) * circumference} ${circumference}`}
            strokeDashoffset={-completion * circumference}
            transform="rotate(-90 90 90)"
          />
        </svg>

        <div className="ad-donut-center">
          <strong>{percentage(completion * 100)}</strong>
          <span>Completed</span>
        </div>
      </div>

      <div className="ad-donut-legend">
        <div>
          <i className="ad-dot-purple" />
          <span>Received</span>
          <strong>{received}</strong>
        </div>
        <div>
          <i className="ad-dot-teal" />
          <span>Pending</span>
          <strong>{pending}</strong>
        </div>
      </div>
    </div>
  );
}

function TrendChart({
  points
}: {
  points: {
    label: string;
    value: number;
    count: number;
  }[];
}) {
  if (!points.length) {
    return <div className="ad-empty">No dated feedback available yet.</div>;
  }

  const width = 740;
  const height = 225;
  const left = 40;
  const right = 20;
  const top = 18;
  const bottom = 42;

  const x = (index: number) =>
    left + index * (width - left - right) / Math.max(1, points.length - 1);

  const y = (value: number) =>
    top + (5 - value) * (height - top - bottom) / 5;

  const path = points
    .map((point, index) =>
      `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(point.value)}`
    )
    .join(' ');

  return (
    <div className="ad-trend-chart">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Rating trend"
      >
        {[1, 2, 3, 4, 5].map(value => (
          <g key={value}>
            <line
              x1={left}
              x2={width - right}
              y1={y(value)}
              y2={y(value)}
              stroke="rgba(167,139,250,.18)"
              strokeDasharray="4 5"
            />
            <text
              x={left - 12}
              y={y(value) + 4}
              fill="#aaa4ba"
              fontSize="12"
              textAnchor="end"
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

        {points.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle
              cx={x(index)}
              cy={y(point.value)}
              r="5"
              fill="#a855f7"
              stroke="#100d1c"
              strokeWidth="2"
            >
              <title>
                {`${point.label}: ${format(point.value)} / 5 (${point.count} responses)`}
              </title>
            </circle>

            {(points.length <= 8 ||
              index % Math.ceil(points.length / 8) === 0) && (
              <text
                x={x(index)}
                y={height - 12}
                fill="#aaa4ba"
                fontSize="11"
                textAnchor="middle"
              >
                {point.label.slice(5)}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

function Table({
  columns,
  rows
}: {
  columns: {
    label: string;
    key: string;
    render?: (row: DataRow) => ReactNode;
  }[];
  rows: DataRow[];
}) {
  if (!rows.length) {
    return <div className="ad-empty">No matching records found.</div>;
  }

  return (
    <div className="ad-table-scroll">
      <table className="ad-data-table">
        <thead>
          <tr>
            {columns.map(column => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {columns.map(column => (
                <td key={column.key}>
                  {column.render
                    ? column.render(row)
                    : String(row[column.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Select({
  value,
  onChange,
  options,
  allLabel,
  ariaLabel
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  allLabel?: string;
  ariaLabel: string;
}) {
  return (
    <select
      className="ad-select-new"
      aria-label={ariaLabel}
      value={value}
      onChange={event => onChange(event.target.value)}
    >
      {allLabel && <option value="All">{allLabel}</option>}
      {options.map(option => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  );
}

function Overview({
  stats,
  details
}: {
  stats: OverviewData;
  details: OverviewDetails;
}) {
  return (
    <>
      <SectionHeading
        title="Dashboard Overview"
        subtitle="Course feedback at a glance"
        icon={<LayoutDashboard />}
      />

      <StatGrid items={[
        {
          label: 'Total Responses',
          value: stats.receivedFeedback,
          icon: <MessageSquare />,
          color: 'purple'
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
          color: 'amber'
        },
        {
          label: 'Average Rating',
          value: format(stats.averageOverall),
          icon: <Star />,
          color: 'purple',
          description: 'Out of 5'
        }
      ]} />

      <div className="ad-content-grid">
        <Panel title="Feedback Completion" icon={<PieChart />}>
          <Donut
            received={stats.receivedFeedback}
            pending={stats.pendingFeedback}
          />
        </Panel>

        <Panel title="Average Ratings" icon={<Star />}>
          <div className="ad-rating-list">
            <RatingBar label="Teaching" value={stats.averageTeaching} />
            <RatingBar
              label="Content"
              value={stats.averageContent}
              color="teal"
            />
            <RatingBar label="Pace" value={stats.averagePace} />
            <RatingBar
              label="Overall"
              value={stats.averageOverall}
              color="teal"
            />
          </div>
        </Panel>
      </div>

      <div className="ad-section-gap">
        <Panel title="Weekly Rating Trend" icon={<TrendingUp />}>
          <TrendChart points={details.weeklyTrend.map(item => ({
            label: item.week,
            value: item.averageOverall,
            count: item.responses
          }))} />
        </Panel>
      </div>

      <div className="ad-section-gap">
        <StatGrid items={[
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
            value: details.rejectedRows,
            icon: <ClipboardList />,
            color: 'amber'
          }
        ]} />
      </div>
    </>
  );
}

function BatchComparison({
  batches,
  modules
}: {
  batches: BatchRow[];
  modules: ModuleRow[];
}) {
  const [batch, setBatch] = useState('All');
  const [module, setModule] = useState('All');

  const filtered = modules.filter(item =>
    (batch === 'All' || item.batchCode === batch) &&
    (module === 'All' || item.module === module)
  );

  return (
    <>
      <SectionHeading
        title="Batch Comparison"
        subtitle="Compare feedback performance across batches and modules"
        icon={<BarChart3 />}
        color="teal"
      />

      <StatGrid items={[
        {
          label: 'Total Batches',
          value: batches.length,
          icon: <Layers />
        },
        {
          label: 'Total Responses',
          value: batches.reduce(
            (sum, item) => sum + item.receivedFeedback, 0
          ),
          icon: <MessageSquare />,
          color: 'teal'
        },
        {
          label: 'Pending Feedback',
          value: batches.reduce(
            (sum, item) => sum + item.pendingFeedback, 0
          ),
          icon: <Clock3 />,
          color: 'amber'
        },
        {
          label: 'Low Response Modules',
          value: modules.filter(item => item.lowResponse).length,
          icon: <AlertTriangle />,
          color: 'orange'
        }
      ]} />

      <Panel title="Batch Completion" icon={<BarChart3 />}>
        <div className="ad-comparison-list">
          {batches.map(item => (
            <div className="ad-comparison-item" key={item.batchCode}>
              <div className="ad-comparison-top">
                <strong>{item.batchCode}</strong>
                <span>
                  {item.receivedFeedback} / {item.expectedFeedback} responses
                </span>
              </div>
              <ProgressBar
                value={item.completionRate}
                color={item.completionRate < 50 ? 'orange' : 'teal'}
              />
            </div>
          ))}
        </div>
      </Panel>

      <div className="ad-section-gap">
        <Panel title="Batch and Module Details" icon={<Filter />}>
          <div className="ad-filter-row">
            <Select
              value={batch}
              onChange={setBatch}
              options={batches.map(item => item.batchCode)}
              allLabel="All Batches"
              ariaLabel="Select batch"
            />
            <Select
              value={module}
              onChange={setModule}
              options={unique(modules.map(item => item.module))}
              allLabel="All Modules"
              ariaLabel="Select module"
            />
          </div>

          <Table
            columns={[
              { key: 'batchCode', label: 'Batch' },
              { key: 'module', label: 'Module' },
              { key: 'trainer', label: 'Trainer' },
              { key: 'responses', label: 'Responses' },
              {
                key: 'responseRate',
                label: 'Response Rate',
                render: row => (
                  <ProgressBar value={Number(row.responseRate)} />
                )
              },
              {
                key: 'averageOverall',
                label: 'Rating',
                render: row => format(Number(row.averageOverall))
              },
              {
                key: 'lowResponse',
                label: 'Status',
                render: row => Boolean(row.lowResponse)
                  ? (
                    <span className="ad-status-pill ad-pill-warning">
                      Low Response
                    </span>
                  )
                  : (
                    <span className="ad-status-pill ad-pill-success">
                      On Track
                    </span>
                  )
              }
            ]}
            rows={filtered as unknown as DataRow[]}
          />
        </Panel>
      </div>
    </>
  );
}

function PendingFeedback({ rows }: { rows: ModuleRow[] }) {
  const [batch, setBatch] = useState('All');
  const [module, setModule] = useState('All');

  const filtered = rows.filter(item =>
    (batch === 'All' || item.batchCode === batch) &&
    (module === 'All' || item.module === module)
  );

  return (
    <>
      <SectionHeading
        title="Pending Feedback"
        subtitle="Track outstanding feedback and prioritize coordinator follow-ups"
        icon={<ClipboardList />}
        color="amber"
      />

      <StatGrid items={[
        {
          label: 'Outstanding Responses',
          value: filtered.reduce((sum, item) => sum + item.pending, 0),
          icon: <Clock3 />,
          color: 'amber'
        },
        {
          label: 'Batch-Module Combinations',
          value: filtered.length,
          icon: <Layers />
        },
        {
          label: 'Low Response Combinations',
          value: filtered.filter(item => item.responseRate < 50).length,
          icon: <AlertTriangle />,
          color: 'orange'
        }
      ]} />

      <Panel title="Pending Feedback Details" icon={<Search />}>
        <div className="ad-filter-row">
          <Select
            value={batch}
            onChange={setBatch}
            options={unique(rows.map(item => item.batchCode))}
            allLabel="All Batches"
            ariaLabel="Filter batch"
          />
          <Select
            value={module}
            onChange={setModule}
            options={unique(rows.map(item => item.module))}
            allLabel="All Modules"
            ariaLabel="Filter module"
          />
        </div>

        <Table
          columns={[
            { key: 'batchCode', label: 'Batch' },
            { key: 'module', label: 'Module' },
            { key: 'trainer', label: 'Trainer' },
            { key: 'registeredLearners', label: 'Registered' },
            { key: 'responses', label: 'Submitted' },
            {
              key: 'pending',
              label: 'Pending',
              render: row => (
                <strong className="ad-warning-number">
                  {String(row.pending)}
                </strong>
              )
            },
            {
              key: 'responseRate',
              label: 'Response Rate',
              render: row => (
                <ProgressBar value={Number(row.responseRate)} />
              )
            }
          ]}
          rows={filtered as unknown as DataRow[]}
        />
      </Panel>

      <p className="ad-help-text">
        Individual learner contact details require secure administrator access.
      </p>
    </>
  );
}

function ModuleComparison({ rows }: { rows: ModuleRow[] }) {
  const modules = unique(rows.map(item => item.module));
  const [selected, setSelected] = useState(modules[0] || '');
  const filtered = rows.filter(item => item.module === selected);

  return (
    <>
      <SectionHeading
        title="Module Comparison"
        subtitle="Compare how the same module performs across batches"
        icon={<Layers />}
      />

      <div className="ad-compact-selector">
        <div className="ad-selector-icon ad-tone-purple">
          <BookOpen />
        </div>
        <div>
          <span>Selected Module</span>
          <Select
            value={selected}
            onChange={setSelected}
            options={modules}
            ariaLabel="Select module"
          />
        </div>
      </div>

      <StatGrid items={[
        {
          label: 'Batches Studying Module',
          value: filtered.length,
          icon: <Layers />
        },
        {
          label: 'Total Responses',
          value: filtered.reduce((sum, item) => sum + item.responses, 0),
          icon: <MessageSquare />,
          color: 'teal'
        },
        {
          label: 'Trainers',
          value: new Set(filtered.map(item => item.trainer)).size,
          icon: <Presentation />,
          color: 'amber'
        }
      ]} />

      <Panel title="Overall Rating by Batch" icon={<BarChart3 />}>
        <div className="ad-comparison-list">
          {filtered.map(item => (
            <div
              className="ad-comparison-item"
              key={`${item.batchCode}-${item.module}`}
            >
              <div className="ad-comparison-top">
                <strong>{item.batchCode}</strong>
                <span>
                  {item.trainer} · {format(item.averageOverall)} / 5
                </span>
              </div>
              <ProgressBar
                value={item.averageOverall / 5 * 100}
                color="purple"
                showValue={false}
              />
            </div>
          ))}
        </div>
      </Panel>

      <div className="ad-section-gap">
        <Panel title="Detailed Ratings" icon={<Star />}>
          <Table
            columns={[
              { key: 'batchCode', label: 'Batch' },
              { key: 'trainer', label: 'Trainer' },
              { key: 'responses', label: 'Responses' },
              {
                key: 'averageOverall',
                label: 'Overall',
                render: row => format(Number(row.averageOverall))
              },
              {
                key: 'averageTeaching',
                label: 'Teaching',
                render: row => format(Number(row.averageTeaching))
              },
              {
                key: 'averageContent',
                label: 'Content',
                render: row => format(Number(row.averageContent))
              },
              {
                key: 'averagePace',
                label: 'Pace',
                render: row => format(Number(row.averagePace))
              }
            ]}
            rows={filtered as unknown as DataRow[]}
          />
        </Panel>
      </div>
    </>
  );
}

function TrainerProfile({
  trainers,
  trends
}: {
  trainers: TrainerRow[];
  trends: TrainerTrend[];
}) {
  const [selected, setSelected] = useState(trainers[0]?.trainer || '');
  const trainer = trainers.find(item => item.trainer === selected);

  const filteredTrends = trends
    .filter(item => item.trainer === selected)
    .sort((a, b) => a.month.localeCompare(b.month));

  return (
    <>
      <SectionHeading
        title="Trainer Profile"
        subtitle="Trainer ratings, feedback trends and batch-wise performance"
        icon={<Presentation />}
        color="teal"
      />

      <div className="ad-compact-selector">
        <div className="ad-selector-icon ad-tone-teal">
          <UserRound />
        </div>
        <div>
          <span>Select Trainer</span>
          <Select
            value={selected}
            onChange={setSelected}
            options={trainers.map(item => item.trainer)}
            ariaLabel="Select trainer"
          />
        </div>
      </div>

      {trainer && (
        <>
          <div className="ad-trainer-hero">
            <div className="ad-trainer-identity">
              <div className="ad-trainer-avatar">
                <GraduationCap />
              </div>
              <div>
                <h2>{trainer.trainer}</h2>
                <p>{trainer.responses} learner responses</p>
              </div>
            </div>
            <div className="ad-trainer-score">
              <Star />
              <strong>{format(trainer.averageOverall)}</strong>
              <span>Overall / 5</span>
            </div>
          </div>

          <StatGrid items={[
            {
              label: 'Teaching',
              value: format(trainer.averageTeaching),
              icon: <Presentation />
            },
            {
              label: 'Content',
              value: format(trainer.averageContent),
              icon: <BookOpen />,
              color: 'teal'
            },
            {
              label: 'Pace',
              value: format(trainer.averagePace),
              icon: <Gauge />,
              color: 'amber'
            }
          ]} />

          <Panel title="Trainer Rating Trend" icon={<TrendingUp />}>
            <TrendChart points={filteredTrends.map(item => ({
              label: item.month,
              value: item.averageOverall,
              count: item.responses
            }))} />
          </Panel>

          <div className="ad-section-gap">
            <Panel title="Performance by Batch and Module" icon={<Layers />}>
              <Table
                columns={[
                  { key: 'batchCode', label: 'Batch' },
                  { key: 'module', label: 'Module' },
                  { key: 'responses', label: 'Responses' },
                  {
                    key: 'averageOverall',
                    label: 'Average Overall',
                    render: row => (
                      <div className="ad-table-rating">
                        <Star size={15} />
                        {format(Number(row.averageOverall))}
                      </div>
                    )
                  }
                ]}
                rows={trainer.breakdown as unknown as DataRow[]}
              />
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
  onFollowupChange
}: {
  rows: AttentionRow[];
  followups: Record<string, Followup>;
  onFollowupChange: (key: string, followup: Followup) => void;
}) {
  const [selectedKey, setSelectedKey] = useState('');
  const [copied, setCopied] = useState(false);

  const keyFor = (row: AttentionRow) =>
    `${row.batchCode}|${row.module}`;

  const selected = rows.find(row => keyFor(row) === selectedKey) || rows[0];
  const key = selected ? keyFor(selected) : '';

  const followup = followups[key] || {
    status: 'Pending',
    reason: '',
    notes: ''
  };

  function update(field: keyof Followup, value: string) {
    if (!selected) return;
    onFollowupChange(key, { ...followup, [field]: value });
    setCopied(false);
  }

  async function copyNotes() {
    if (!selected || !followup.reason || !followup.notes.trim()) return;

    const text = [
      `Batch: ${selected.batchCode}`,
      `Module: ${selected.module}`,
      `Trainer: ${selected.trainer}`,
      `Average Rating: ${format(selected.averageOverall)} / 5`,
      `Follow-up Status: ${followup.status}`,
      `Reason: ${followup.reason}`,
      `Admin Notes: ${followup.notes}`
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <SectionHeading
        title="Needs Attention"
        subtitle="Review low-rated modules and document learner follow-ups"
        icon={<AlertTriangle />}
        color="orange"
      />

      <StatGrid items={[
        {
          label: 'Combinations Requiring Review',
          value: rows.length,
          icon: <AlertTriangle />,
          color: 'orange'
        },
        {
          label: 'Affected Batches',
          value: new Set(rows.map(item => item.batchCode)).size,
          icon: <Layers />
        },
        {
          label: 'Follow-up Notes Drafted',
          value: rows.filter(row =>
            Boolean(followups[keyFor(row)]?.notes.trim())
          ).length,
          icon: <ClipboardList />,
          color: 'teal'
        }
      ]} />

      <Panel title="Low-Rated Batch and Module Combinations" icon={<AlertTriangle />}>
        <Table
          columns={[
            { key: 'batchCode', label: 'Batch' },
            { key: 'module', label: 'Module' },
            { key: 'trainer', label: 'Trainer' },
            { key: 'responses', label: 'Responses' },
            {
              key: 'averageOverall',
              label: 'Average Rating',
              render: row => (
                <span className="ad-low-rating">
                  <Star size={14} />
                  {format(Number(row.averageOverall))}
                </span>
              )
            },
            {
              key: 'status',
              label: 'Follow-up',
              render: row => {
                const item = row as unknown as AttentionRow;
                const saved = followups[keyFor(item)];
                return (
                  <span className={`ad-status-pill ${
                    saved?.status === 'Resolved'
                      ? 'ad-pill-success'
                      : 'ad-pill-warning'
                  }`}>
                    {saved?.status || 'Pending'}
                  </span>
                );
              }
            },
            {
              key: 'action',
              label: 'Action',
              render: row => {
                const item = row as unknown as AttentionRow;
                return (
                  <button
                    className="ad-action-button"
                    type="button"
                    onClick={() => {
                      setSelectedKey(keyFor(item));
                      document.getElementById('ad-followup-form')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                      });
                    }}
                  >
                    Review
                  </button>
                );
              }
            }
          ]}
          rows={rows as unknown as DataRow[]}
        />
      </Panel>

      <div className="ad-section-gap" id="ad-followup-form">
        <Panel title="Learner Follow-up Notes" icon={<MessageSquare />}>
          {selected ? (
            <>
              <div className="ad-followup-context">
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
                  <strong>{selected.trainer}</strong>
                </div>
                <div>
                  <span>Average Rating</span>
                  <strong className="ad-warning-number">
                    {format(selected.averageOverall)} / 5
                  </strong>
                </div>
              </div>

              <div className="ad-form-grid">
                <label>
                  <span>Follow-up Status</span>
                  <Select
                    value={followup.status}
                    onChange={value => update('status', value)}
                    options={['Pending', 'Learner Contacted', 'Resolved']}
                    ariaLabel="Follow-up status"
                  />
                </label>

                <label>
                  <span>Reason for Low Rating</span>
                  <Select
                    value={followup.reason}
                    onChange={value => update('reason', value)}
                    options={['', ...reasons]}
                    ariaLabel="Reason for low rating"
                  />
                </label>
              </div>

              <label className="ad-notes-label">
                <span>Admin Follow-up Notes</span>
                <textarea
                  className="ad-notes-input"
                  value={followup.notes}
                  onChange={event => update('notes', event.target.value)}
                  placeholder="Example: Spoke to the learner. They felt the sessions were too fast. Discussed arranging a revision session."
                  rows={4}
                  maxLength={1000}
                />
              </label>

              <div className="ad-form-actions">
                <button
                  type="button"
                  className="ad-primary-button"
                  onClick={() => void copyNotes()}
                  disabled={!followup.reason || !followup.notes.trim()}
                >
                  <ClipboardList size={17} />
                  {copied ? 'Copied' : 'Copy Follow-up Notes'}
                </button>
                <span>
                  Draft only — not yet saved to Google Sheets.
                </span>
              </div>
            </>
          ) : (
            <div className="ad-empty">
              No batch-module combinations currently have an average rating below 3.
            </div>
          )}
        </Panel>
      </div>

      <p className="ad-help-text">
        This sample records follow-ups at batch-module level. Individual learner
        identification and permanent note saving will require secured admin access.
      </p>
    </>
  );
}

export default function AdminDashboard() {
  const [section, setSection] = useState<Section>('Overview');
  const [data, setData] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [followups, setFollowups] = useState<Record<string, Followup>>({});

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError('');

      try {
        const actions = sectionActions[section];
        const results = await Promise.all(
          actions.map(action => fetchDashboard(action, controller.signal))
        );

        if (!controller.signal.aborted) {
          const next: Record<string, unknown> = {};
          actions.forEach((action, index) => {
            next[action] = results[index];
          });
          setData(next);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : 'Dashboard error.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [section, refresh]);

  const overview = data.getDashboardOverview as OverviewData | undefined;
  const details = data.getDashboardOverviewDetails as OverviewDetails | undefined;

  const batchData = data.getDashboardBatchComparison as
    { totalBatches: number; batches: BatchRow[] } | undefined;

  const batchModules = data.getDashboardBatchModules as
    { rows: ModuleRow[] } | undefined;

  const pending = data.getDashboardPendingFeedback as
    { rows: ModuleRow[] } | undefined;

  const moduleComparison = data.getDashboardModuleComparison as
    { modules: string[]; rows: ModuleRow[] } | undefined;

  const trainerProfiles = data.getDashboardTrainerProfiles as
    { trainers: TrainerRow[]; trends: TrainerTrend[] } | undefined;

  const attention = data.getDashboardNeedsAttention as
    { total: number; rows: AttentionRow[] } | undefined;

  return (
    <div className="ad-app">
      <div className="ad-background" aria-hidden="true">
        <div className="ad-glow ad-glow-purple" />
        <div className="ad-glow ad-glow-teal" />
      </div>

      <header className="ad-header">
        <div className="ad-header-brand">
          <GraduationCap className="ad-brand-icon" />
          <strong>Course Feedback Portal</strong>
          <span className="ad-header-separator" />
          <span className="ad-header-label">Admin Dashboard</span>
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
            {navigation.map(item => (
              <button
                key={item.name}
                type="button"
                className={`ad-nav-item ad-nav-new ${
                  section === item.name ? 'active' : ''
                }`}
                onClick={() => setSection(item.name)}
                aria-current={section === item.name ? 'page' : undefined}
              >
                <span className={`ad-nav-icon-box ad-tone-${item.color}`}>
                  {item.icon}
                </span>
                <span>{item.name}</span>
              </button>
            ))}
          </nav>

          <div className="ad-sidebar-footer">
            <Clock3 size={14} />
            <span>Live feedback analytics</span>
          </div>
        </aside>

        <main className="ad-main">
          <div className="ad-toolbar">
            <button
              type="button"
              className="ad-refresh-button"
              onClick={() => setRefresh(value => value + 1)}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <Panel title="Loading Dashboard" icon={<Activity />}>
              <div className="ad-empty">
                Fetching the latest feedback statistics...
              </div>
            </Panel>
          ) : error ? (
            <Panel title="Unable to Load Dashboard" icon={<AlertTriangle />}>
              <p role="alert">{error}</p>
              <button
                className="ad-primary-button"
                type="button"
                onClick={() => setRefresh(value => value + 1)}
              >
                Try Again
              </button>
            </Panel>
          ) : (
            <>
              {section === 'Overview' && overview && details && (
                <Overview stats={overview} details={details} />
              )}

              {section === 'Batch Comparison' && batchData && batchModules && (
                <BatchComparison
                  batches={batchData.batches}
                  modules={batchModules.rows}
                />
              )}

              {section === 'Pending Feedback' && pending && (
                <PendingFeedback rows={pending.rows} />
              )}

              {section === 'Module Comparison' && moduleComparison && (
                <ModuleComparison rows={moduleComparison.rows} />
              )}

              {section === 'Trainer Profile' && trainerProfiles && (
                <TrainerProfile
                  trainers={trainerProfiles.trainers}
                  trends={trainerProfiles.trends}
                />
              )}

              {section === 'Needs Attention' && attention && (
                <NeedsAttention
                  rows={attention.rows}
                  followups={followups}
                  onFollowupChange={(key, value) =>
                    setFollowups(previous => ({
                      ...previous,
                      [key]: value
                    }))
                  }
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
