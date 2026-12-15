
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

const navigation: { name: Section; icon: ReactNode }[] = [
  { name: 'Overview', icon: <House /> },
  { name: 'Batch Comparison', icon: <ChartColumnIncreasing /> },
  { name: 'Pending Feedback', icon: <UsersRound /> },
  { name: 'Module Comparison', icon: <Layers3 /> },
  { name: 'Trainer Profile', icon: <UserRound /> },
  { name: 'Needs Attention', icon: <TriangleAlert /> },
];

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

type DashboardApiData = {
  totalLearners: number;
  totalBatches: number;
  totalModules: number;
  receivedFeedback: number;
  pendingFeedback: number;
  completionRate: number;
  averageOverall: number;
  averageTeaching: number;
  averageContent: number;
  averagePace: number;
  needsAttention: number;
};

function mapStats(data: DashboardApiData): DashboardStats {
  return {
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
  };
}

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
