"use client"

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MilestoneStatus, MilestoneType, VisaPathway } from '@prisma/client';

interface Milestone {
  type: MilestoneType;
  title: string;
  description?: string;
  status: MilestoneStatus;
  dueDate?: Date | string;
  completedAt?: Date | string;
  metadata?: Record<string, any>;
}

interface RoadmapData {
  recommendedPathway: VisaPathway;
  estimatedTimeline: number;
  estimatedCost: number;
  readinessScore: number;
  milestones: Milestone[];
  percentComplete: number;
}

interface RoadmapViewProps {
  roadmapData: RoadmapData;
}

export function RoadmapView({ roadmapData }: RoadmapViewProps) {
  const t = useTranslations();

  const getStatusColor = (status: MilestoneStatus) => {
    switch (status) {
      case MilestoneStatus.COMPLETED:
        return 'bg-green-500';
      case MilestoneStatus.IN_PROGRESS:
        return 'bg-blue-500';
      case MilestoneStatus.BLOCKED:
        return 'bg-red-500';
      default:
        return 'bg-gray-300';
    }
  };

  const getStatusText = (status: MilestoneStatus) => {
    switch (status) {
      case MilestoneStatus.COMPLETED:
        return t('roadmap.completed');
      case MilestoneStatus.IN_PROGRESS:
        return t('roadmap.inProgress');
      case MilestoneStatus.BLOCKED:
        return t('roadmap.blocked');
      default:
        return t('roadmap.notStarted');
    }
  };

  const getMilestoneTypeIcon = (type: MilestoneType) => {
    switch (type) {
      case MilestoneType.LANGUAGE_EXAM:
        return '📚';
      case MilestoneType.CREDENTIAL_EVALUATION:
        return '📋';
      case MilestoneType.JOB_APPLICATION:
        return '💼';
      case MilestoneType.INTERVIEW:
        return '👔';
      case MilestoneType.VISA_APPLICATION:
        return '✈️';
      default:
        return '📌';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Card with Summary */}
      <Card>
        <CardHeader>
          <CardTitle>{t('roadmap.yourPath')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-gray-500">{t('roadmap.recommendedPathway')}</p>
              <p className="text-lg font-semibold">
                {t(`visaPathways.${roadmapData.recommendedPathway}`)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">{t('roadmap.estimatedTimeline')}</p>
              <p className="text-lg font-semibold">
                {roadmapData.estimatedTimeline} {t('roadmap.months')}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">{t('roadmap.estimatedCost')}</p>
              <p className="text-lg font-semibold">
                €{roadmapData.estimatedCost.toLocaleString()}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-gray-500">{t('roadmap.readinessScore')}</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all"
                    style={{ width: `${roadmapData.readinessScore}%` }}
                  />
                </div>
                <span className="text-lg font-semibold">{roadmapData.readinessScore}%</span>
              </div>
            </div>
          </div>

          {/* Overall Progress */}
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-2">
              <span>{t('dashboard.candidate.progress')}</span>
              <span>{roadmapData.percentComplete}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-primary h-3 rounded-full transition-all"
                style={{ width: `${roadmapData.percentComplete}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Milestones Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.candidate.upcomingMilestones')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {roadmapData.milestones.map((milestone, index) => (
              <div key={index} className="relative">
                {/* Timeline Line */}
                {index < roadmapData.milestones.length - 1 && (
                  <div className="absolute start-6 top-12 bottom-0 w-0.5 bg-gray-200" />
                )}

                <div className="flex gap-4">
                  {/* Status Indicator */}
                  <div className="flex flex-col items-center flex-shrink-0">
                    <div className={`w-12 h-12 rounded-full ${getStatusColor(milestone.status)} flex items-center justify-center text-2xl`}>
                      {getMilestoneTypeIcon(milestone.type)}
                    </div>
                  </div>

                  {/* Milestone Content */}
                  <div className="flex-1 pb-6">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-lg">{milestone.title}</h4>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            milestone.status === MilestoneStatus.COMPLETED
                              ? 'bg-green-100 text-green-800'
                              : milestone.status === MilestoneStatus.IN_PROGRESS
                              ? 'bg-blue-100 text-blue-800'
                              : milestone.status === MilestoneStatus.BLOCKED
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {getStatusText(milestone.status)}
                          </span>
                        </div>

                        {milestone.description && (
                          <p className="text-gray-600 mb-3">{milestone.description}</p>
                        )}

                        {milestone.dueDate && (
                          <p className="text-sm text-gray-500 mb-3">
                            📅 Due: {new Date(milestone.dueDate).toLocaleDateString()}
                          </p>
                        )}

                        {/* Resources/Metadata */}
                        {milestone.metadata?.resources && (
                          <details className="mt-3">
                            <summary className="cursor-pointer text-sm font-medium text-primary hover:underline">
                              View helpful resources
                            </summary>
                            <ul className="mt-2 space-y-1 text-sm text-gray-600">
                              {milestone.metadata.resources.map((resource: string, i: number) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-primary">•</span>
                                  <span>{resource}</span>
                                </li>
                              ))}
                            </ul>
                            {milestone.metadata.estimatedHours && (
                              <p className="mt-2 text-sm text-gray-500">
                                ⏱️ Estimated time: {milestone.metadata.estimatedHours} hours
                              </p>
                            )}
                            {milestone.metadata.estimatedCost && (
                              <p className="mt-1 text-sm text-gray-500">
                                💰 Estimated cost: €{milestone.metadata.estimatedCost}
                              </p>
                            )}
                          </details>
                        )}

                        {/* Action Buttons */}
                        {milestone.status === MilestoneStatus.NOT_STARTED && (
                          <Button size="sm" className="mt-3">
                            Start this step
                          </Button>
                        )}
                        {milestone.status === MilestoneStatus.IN_PROGRESS && (
                          <Button size="sm" variant="outline" className="mt-3">
                            Mark as complete
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
