import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { RoadmapView } from '@/components/candidate/RoadmapView';
import { UserRole } from '@prisma/client';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default async function RoadmapPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== UserRole.CANDIDATE) {
    redirect('/auth/login');
  }

  // Get candidate profile
  const candidateProfile = await prisma.candidateProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      roadmap: true,
      assessments: {
        orderBy: { completedAt: 'desc' },
        take: 1
      }
    }
  });

  if (!candidateProfile) {
    redirect('/candidate/profile');
  }

  // If no assessment completed yet
  if (!candidateProfile.assessments.length || !candidateProfile.roadmap) {
    return (
      <div className="container mx-auto py-10">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-6 text-center space-y-4">
            <h2 className="text-2xl font-bold">Complete Your Assessment First</h2>
            <p className="text-gray-600">
              To see your personalized roadmap, you need to complete the initial assessment.
              This will help us understand your situation and create a customized plan for you.
            </p>
            <Link href="/candidate/assessment">
              <Button size="lg">Take Assessment</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const latestAssessment = candidateProfile.assessments[0];
  const roadmap = candidateProfile.roadmap;

  const roadmapData = {
    recommendedPathway: latestAssessment.recommendedPathway!,
    estimatedTimeline: latestAssessment.estimatedTimeline!,
    estimatedCost: latestAssessment.estimatedCost!,
    readinessScore: latestAssessment.readinessScore!,
    milestones: roadmap.milestones as any[], // Type assertion for JSON field
    percentComplete: roadmap.percentComplete,
  };

  return (
    <div className="container mx-auto py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Your Immigration Roadmap</h1>
        <p className="text-gray-600">
          Follow these steps to achieve your goal of working in Germany
        </p>
      </div>
      <RoadmapView roadmapData={roadmapData} />
    </div>
  );
}
