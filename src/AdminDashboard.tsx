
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
