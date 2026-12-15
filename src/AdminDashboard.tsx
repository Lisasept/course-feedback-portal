
import { useEffect, useState, type ReactNode } from 'react';
import {
  GraduationCap, House, ChartColumnIncreasing,
  UsersRound, Layers3, UserRound, TriangleAlert,
  ArrowLeft, CalendarDays, Clock3, RefreshCw
} from 'lucide-react';
import './AdminDashboard.css';

type Section =
  | 'Overview'
  | 'Batch Comparison'
  | 'Pending Feedback'
  | 'Module Comparison'
  | 'Trainer Profile'
  | 'Needs Attention';

type RecordValue = string | number | boolean | null | undefined;
type DataRow = Record<string, RecordValue>;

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

const navigation: { name: Section; icon: ReactNode }[] = [
  { name: 'Overview', icon: <House /> },
  { name: 'Batch Comparison', icon: <ChartColumnIncreasing /> },
  { name: 'Pending Feedback', icon: <UsersRound /> },
  { name: 'Module Comparison', icon: <Layers3 /> },
  { name: 'Trainer Profile', icon: <UserRound /> },
  { name: 'Needs Attention', icon: <TriangleAlert /> }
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

const controlStyle = {
  padding: '11px 13px',
  borderRadius: 9,
  border: '1px solid rgba(167,139,250,.35)',
  background: '#171326',
  color: '#f4f2fb',
  font: 'inherit',
  maxWidth: '100%'
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse' as const,
  textAlign: 'left' as const,
  fontSize: 13
};

const cellStyle = {
  padding: '13px 11px',
  borderBottom: '1px solid rgba(167,139,250,.18)'
};

function formatNumber(value: number | undefined, digits = 2) {
  return typeof value === 'number' && Number.isFinite(value)
    ? value.toFixed(digits)
    : '—';
}

function percent(value: number) {
  return `${formatNumber(value, 1)}%`;
}

async function requestDashboard(action: string, signal: AbortSignal) {
  const response = await fetch('/api/dashboard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action }),
    signal
  });

  const result = await response.json();

  if (!response.ok || result.success !== true || !result.data) {
    throw new Error(result.error || `Unable to load ${action}.`);
  }

  return result.data;
}

function Panel({
  title,
  children
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="ad-panel">
      <h2 className="ad-panel-title">{title}</h2>
      {children}
    </section>
  );
}

function Metric({
  label,
  value
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="ad-metric">
      <div className="ad-metric-copy">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function Metrics({
  items
}: {
  items: { label: string; value: string | number }[];
}) {
  return (
    <div className="ad-metric-grid">
      {items.map(item => (
        <Metric key={item.label} {...item} />
      ))}
    </div>
  );
}

function RatingTrack({
  label,
  value
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="ad-rating-row">
      <span>{label}</span>
      <div className="ad-rating-track">
        <div
          className="ad-rating-fill"
          style={{
            width: `${Math.max(0, Math.min(100, value / 5 * 100))}%`
          }}
        />
      </div>
      <strong>{formatNumber(value)}</strong>
    </div>
  );
}

function Progress({
  value
}: {
  value: number;
}) {
  return (
    <div style={{ minWidth: 110 }}>
      <div className="ad-rating-track">
        <div
          className="ad-rating-fill teal"
          style={{
            width: `${Math.max(0, Math.min(100, value))}%`
          }}
        />
      </div>
      <small>{percent(value)}</small>
    </div>
  );
}

function DataTable({
  columns,
  rows
}: {
  columns: { label: string; key: string; render?: (row: DataRow) => ReactNode }[];
  rows: DataRow[];
}) {
  if (!rows.length) {
    return <p style={{ color: '#a9a5bd' }}>No matching records found.</p>;
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={tableStyle}>
        <thead>
          <tr>
            {columns.map(column => (
              <th key={column.key} style={cellStyle}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {columns.map(column => (
                <td key={column.key} style={cellStyle}>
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

function RatingTrend({
  points,
  labelKey
}: {
  points: { label: string; value: number; count: number }[];
  labelKey?: string;
}) {
  if (!points.length) {
    return <p>No dated feedback is available yet.</p>;
  }

  const width = 740;
  const height = 230;
  const left = 45;
  const right = 20;
  const top = 18;
  const bottom = 45;

  const x = (index: number) =>
    left + index * (width - left - right) / Math.max(1, points.length - 1);

  const y = (value: number) =>
    top + (5 - value) * (height - top - bottom) / 5;

  const coordinates = points
    .map((point, index) => `${x(index)},${y(point.value)}`)
    .join(' ');

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={labelKey || 'Average overall rating trend'}
        style={{ width: '100%', minWidth: 380 }}
      >
        {[1, 2, 3, 4, 5].map(value => (
          <g key={value}>
            <line
              x1={left}
              x2={width - right}
              y1={y(value)}
              y2={y(value)}
              stroke="rgba(167,139,250,.2)"
            />
            <text
              x={left - 12}
              y={y(value) + 4}
              fill="#a9a5bd"
              fontSize="12"
              textAnchor="end"
            >
              {value}
            </text>
          </g>
        ))}
        <polyline
          points={coordinates}
          fill="none"
          stroke="#14d1c4"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {points.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle
              cx={x(index)}
              cy={y(point.value)}
              r="5"
              fill="#a855f7"
            >
              <title>
                {`${point.label}: ${formatNumber(point.value)} / 5 (${point.count} responses)`}
              </title>
            </circle>
            {(points.length <= 8 ||
              index % Math.ceil(points.length / 8) === 0) && (
              <text
                x={x(index)}
                y={height - 13}
                fill="#a9a5bd"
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

function Overview({
  stats,
  details
}: {
  stats: OverviewData;
  details: OverviewDetails;
}) {
  return (
    <>
      <div className="ad-page-heading">
        <h1>Dashboard Overview</h1>
        <p>Live course feedback performance and response statistics.</p>
      </div>

      <Metrics items={[
        { label: 'Total Responses', value: stats.receivedFeedback },
        { label: 'Registered Learners', value: stats.totalLearners },
        { label: 'Pending Responses', value: stats.pendingFeedback },
        { label: 'Completion Rate', value: percent(stats.completionRate) },
        { label: 'Average Overall', value: formatNumber(stats.averageOverall) },
        { label: 'Batches', value: stats.totalBatches },
        { label: 'Batch-Module Assignments', value: stats.totalModules },
        { label: 'Rejected Rows', value: details.rejectedRows }
      ]} />

      <div className="ad-dashboard-grid">
        <Panel title="Average Ratings">
          <div className="ad-rating-bars" style={{
            paddingLeft: 0,
            borderLeft: 'none'
          }}>
            <RatingTrack label="Overall" value={stats.averageOverall} />
            <RatingTrack label="Teaching" value={stats.averageTeaching} />
            <RatingTrack label="Content" value={stats.averageContent} />
            <RatingTrack label="Pace" value={stats.averagePace} />
          </div>
        </Panel>

        <Panel title="Feedback Status">
          <Metrics items={[
            { label: 'Expected', value: stats.expectedFeedback },
            { label: 'Received', value: stats.receivedFeedback },
            { label: 'Pending', value: stats.pendingFeedback },
            { label: 'Low-rated Responses', value: stats.needsAttention }
          ]} />
          <Progress value={stats.completionRate} />
        </Panel>
      </div>

      <div style={{ marginTop: 18 }}>
        <Panel title="Week-by-Week Overall Rating">
          <RatingTrend points={details.weeklyTrend.map(item => ({
            label: item.week,
            value: item.averageOverall,
            count: item.responses
          }))} />
        </Panel>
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
  const [batchFilter, setBatchFilter] = useState('All');
  const [moduleFilter, setModuleFilter] = useState('All');

  const filtered = modules.filter(row =>
    (batchFilter === 'All' || row.batchCode === batchFilter) &&
    (moduleFilter === 'All' || row.module === moduleFilter)
  );

  return (
    <>
      <div className="ad-page-heading">
        <h1>Batch Comparison</h1>
        <p>Compare ratings and response rates across batches and modules.</p>
      </div>

      <Metrics items={[
        { label: 'Total Batches', value: batches.length },
        {
          label: 'Total Responses',
          value: batches.reduce((sum, b) => sum + b.receivedFeedback, 0)
        },
        {
          label: 'Low Response Modules',
          value: modules.filter(m => m.lowResponse).length
        },
        {
          label: 'Total Pending',
          value: batches.reduce((sum, b) => sum + b.pendingFeedback, 0)
        }
      ]} />

      <Panel title="Batch Summary">
        <DataTable
          columns={[
            { key: 'batchCode', label: 'Batch' },
            { key: 'totalLearners', label: 'Learners' },
            { key: 'receivedFeedback', label: 'Responses' },
            { key: 'pendingFeedback', label: 'Pending' },
            {
              key: 'completionRate',
              label: 'Response Rate',
              render: row => <Progress value={Number(row.completionRate)} />
            },
            {
              key: 'averageOverall',
              label: 'Overall Rating',
              render: row => formatNumber(Number(row.averageOverall))
            },
            {
              key: 'flag',
              label: 'Status',
              render: row => Number(row.completionRate) < 50
                ? <strong style={{ color: '#fca5a5' }}>Low Response</strong>
                : 'On Track'
            }
          ]}
          rows={batches as unknown as DataRow[]}
        />
      </Panel>

      <div style={{ marginTop: 18 }}>
        <Panel title="Batch and Module Breakdown">
          <div style={{
            display: 'flex',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 18
          }}>
            <select
              aria-label="Filter batch"
              style={controlStyle}
              value={batchFilter}
              onChange={event => setBatchFilter(event.target.value)}
            >
              <option value="All">All Batches</option>
              {batches.map(batch => (
                <option key={batch.batchCode} value={batch.batchCode}>
                  {batch.batchCode}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter module"
              style={controlStyle}
              value={moduleFilter}
              onChange={event => setModuleFilter(event.target.value)}
            >
              <option value="All">All Modules</option>
              {[...new Set(modules.map(m => m.module))].sort().map(module => (
                <option key={module}>{module}</option>
              ))}
            </select>
          </div>

          <DataTable
            columns={[
              { key: 'batchCode', label: 'Batch' },
              { key: 'module', label: 'Module' },
              { key: 'trainer', label: 'Trainer' },
              { key: 'registeredLearners', label: 'Learners' },
              { key: 'responses', label: 'Responses' },
              {
                key: 'responseRate',
                label: 'Response Rate',
                render: row => <Progress value={Number(row.responseRate)} />
              },
              {
                key: 'averageOverall',
                label: 'Rating',
                render: row => formatNumber(Number(row.averageOverall))
              },
              {
                key: 'lowResponse',
                label: 'Status',
                render: row => row.lowResponse
                  ? <strong style={{ color: '#fca5a5' }}>Low Response</strong>
                  : 'On Track'
              }
            ]}
            rows={filtered as unknown as DataRow[]}
          />
        </Panel>
      </div>
    </>
  );
}

function PendingFeedback({
  rows
}: {
  rows: ModuleRow[];
}) {
  const [batch, setBatch] = useState('All');
  const [module, setModule] = useState('All');

  const filtered = rows.filter(row =>
    (batch === 'All' || row.batchCode === batch) &&
    (module === 'All' || row.module === module)
  );

  return (
    <>
      <div className="ad-page-heading">
        <h1>Pending Feedback</h1>
        <p>Identify batch-module combinations requiring follow-up.</p>
      </div>

      <Metrics items={[
        {
          label: 'Outstanding Responses',
          value: filtered.reduce((sum, row) => sum + row.pending, 0)
        },
        {
          label: 'Batch-Module Combinations',
          value: filtered.length
        }
      ]} />

      <Panel title="Pending Feedback by Batch and Module">
        <div style={{
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 18
        }}>
          <select
            aria-label="Select batch"
            style={controlStyle}
            value={batch}
            onChange={event => setBatch(event.target.value)}
          >
            <option value="All">All Batches</option>
            {[...new Set(rows.map(r => r.batchCode))].sort().map(value => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <select
            aria-label="Select module"
            style={controlStyle}
            value={module}
            onChange={event => setModule(event.target.value)}
          >
            <option value="All">All Modules</option>
            {[...new Set(rows.map(r => r.module))].sort().map(value => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </div>

        <DataTable
          columns={[
            { key: 'batchCode', label: 'Batch' },
            { key: 'module', label: 'Module' },
            { key: 'trainer', label: 'Trainer' },
            { key: 'registeredLearners', label: 'Registered' },
            { key: 'responses', label: 'Submitted' },
            { key: 'pending', label: 'Pending' },
            {
              key: 'responseRate',
              label: 'Response Rate',
              render: row => <Progress value={Number(row.responseRate)} />
            }
          ]}
          rows={filtered as unknown as DataRow[]}
        />
      </Panel>
      <p style={{ color: '#a9a5bd', marginTop: 16, fontSize: 13 }}>
        Individual learner contact details will be available after secure admin
        access is implemented.
      </p>
    </>
  );
}

function ModuleComparison({
  rows
}: {
  rows: ModuleRow[];
}) {
  const modules = [...new Set(rows.map(row => row.module))].sort();
  const [selected, setSelected] = useState(modules[0] || '');
  const filtered = rows.filter(row => row.module === selected);

  return (
    <>
      <div className="ad-page-heading">
        <h1>Module Comparison</h1>
        <p>Compare the same module across different batches and trainers.</p>
      </div>

      <Panel title="Select Module">
        <select
          aria-label="Choose module"
          style={controlStyle}
          value={selected}
          onChange={event => setSelected(event.target.value)}
        >
          {modules.map(module => (
            <option key={module}>{module}</option>
          ))}
        </select>
      </Panel>

      <div style={{ marginTop: 18 }}>
        <Panel title={`${selected || 'Module'} — Batch Comparison`}>
          <DataTable
            columns={[
              { key: 'batchCode', label: 'Batch' },
              { key: 'trainer', label: 'Trainer' },
              { key: 'responses', label: 'Responses' },
              {
                key: 'responseRate',
                label: 'Response Rate',
                render: row => <Progress value={Number(row.responseRate)} />
              },
              {
                key: 'averageOverall',
                label: 'Overall',
                render: row => formatNumber(Number(row.averageOverall))
              },
              {
                key: 'averageTeaching',
                label: 'Teaching',
                render: row => formatNumber(Number(row.averageTeaching))
              },
              {
                key: 'averageContent',
                label: 'Content',
                render: row => formatNumber(Number(row.averageContent))
              },
              {
                key: 'averagePace',
                label: 'Pace',
                render: row => formatNumber(Number(row.averagePace))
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
      <div className="ad-page-heading">
        <h1>Trainer Profile</h1>
        <p>Review trainer performance across modules, batches and time.</p>
      </div>

      <Panel title="Select Trainer">
        <select
          aria-label="Choose trainer"
          style={controlStyle}
          value={selected}
          onChange={event => setSelected(event.target.value)}
        >
          {trainers.map(item => (
            <option key={item.trainer}>{item.trainer}</option>
          ))}
        </select>
      </Panel>

      {trainer && (
        <>
          <div style={{ marginTop: 18 }}>
            <Metrics items={[
              { label: 'Responses', value: trainer.responses },
              { label: 'Overall', value: formatNumber(trainer.averageOverall) },
              { label: 'Teaching', value: formatNumber(trainer.averageTeaching) },
              { label: 'Content', value: formatNumber(trainer.averageContent) },
              { label: 'Pace', value: formatNumber(trainer.averagePace) }
            ]} />
          </div>

          <Panel title="Trainer Rating Trend by Month">
            <RatingTrend points={filteredTrends.map(item => ({
              label: item.month,
              value: item.averageOverall,
              count: item.responses
            }))} />
          </Panel>

          <div style={{ marginTop: 18 }}>
            <Panel title="Performance by Batch and Module">
              <DataTable
                columns={[
                  { key: 'batchCode', label: 'Batch' },
                  { key: 'module', label: 'Module' },
                  { key: 'responses', label: 'Responses' },
                  {
                    key: 'averageOverall',
                    label: 'Average Overall',
                    render: row => formatNumber(Number(row.averageOverall))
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
  rows
}: {
  rows: {
    batchCode: string;
    module: string;
    trainer: string;
    responses: number;
    averageOverall: number;
    responseRate: number;
    status: string;
  }[];
}) {
  return (
    <>
      <div className="ad-page-heading">
        <h1>Needs Attention</h1>
        <p>Batch-module combinations with average overall ratings below 3.</p>
      </div>

      <Metrics items={[
        { label: 'Combinations Requiring Review', value: rows.length },
        {
          label: 'Affected Batches',
          value: new Set(rows.map(row => row.batchCode)).size
        }
      ]} />

      <Panel title="Low-Rated Batch and Module Combinations">
        <DataTable
          columns={[
            { key: 'batchCode', label: 'Batch' },
            { key: 'module', label: 'Module' },
            { key: 'trainer', label: 'Trainer' },
            { key: 'responses', label: 'Responses' },
            {
              key: 'averageOverall',
              label: 'Average Rating',
              render: row => (
                <strong style={{ color: '#fca5a5' }}>
                  {formatNumber(Number(row.averageOverall))}
                </strong>
              )
            },
            {
              key: 'responseRate',
              label: 'Response Rate',
              render: row => <Progress value={Number(row.responseRate)} />
            },
            { key: 'status', label: 'Status' }
          ]}
          rows={rows as unknown as DataRow[]}
        />
      </Panel>

      <p style={{ color: '#a9a5bd', marginTop: 16, fontSize: 13 }}>
        Action Taken and follow-up notes will be enabled when secure
        administrator access and write permissions are configured.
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

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError('');

      try {
        const actions = sectionActions[section];
        const results = await Promise.all(
          actions.map(action => requestDashboard(action, controller.signal))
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
          setError(err instanceof Error ? err.message : 'Dashboard error.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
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
    { total: number; rows: {
      batchCode: string;
      module: string;
      trainer: string;
      responses: number;
      averageOverall: number;
      responseRate: number;
      status: string;
    }[] } | undefined;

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
                className={`ad-nav-item ${section === item.name ? 'active' : ''}`}
                onClick={() => setSection(item.name)}
                aria-current={section === item.name ? 'page' : undefined}
              >
                {item.icon}
                <span>{item.name}</span>
              </button>
            ))}
          </nav>
          <div className="ad-sidebar-footer">
            <Clock3 size={14} />
            <span>Aggregate dashboard statistics</span>
          </div>
        </aside>

        <main className="ad-main">
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: 16
          }}>
            <button
              type="button"
              onClick={() => setRefresh(value => value + 1)}
              style={{
                ...controlStyle,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer'
              }}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <Panel title="Loading Dashboard">
              <p>Fetching the latest feedback statistics...</p>
            </Panel>
          ) : error ? (
            <Panel title="Unable to Load Dashboard">
              <p role="alert">{error}</p>
              <button
                type="button"
                style={controlStyle}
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
                <NeedsAttention rows={attention.rows} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
