import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { UserRole, MilestoneStatus } from '@prisma/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default async function CandidateDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== UserRole.CANDIDATE) {
    redirect('/auth/login');
  }

  // Get candidate profile with related data
  const candidateProfile = await prisma.candidateProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      roadmap: true,
      progress: {
        where: {
          status: {
            in: [MilestoneStatus.NOT_STARTED, MilestoneStatus.IN_PROGRESS]
          }
        },
        orderBy: { dueDate: 'asc' },
        take: 3
      },
      applications: {
        orderBy: { submittedAt: 'desc' },
        take: 5,
        include: {
          job: {
            include: {
              employer: true
            }
          }
        }
      },
      assessments: {
        orderBy: { completedAt: 'desc' },
        take: 1
      }
    }
  });

  if (!candidateProfile) {
    redirect('/candidate/profile');
  }

  const hasCompletedAssessment = candidateProfile.assessments.length > 0;
  const progressPercentage = candidateProfile.roadmap?.percentComplete || 0;

  return (
    <div className="container mx-auto py-10 space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold mb-2">
          Welcome, {candidateProfile.firstName}!
        </h1>
        <p className="text-gray-600">
          {hasCompletedAssessment
            ? "Here's your progress towards working in Germany"
            : "Let's get started on your journey to Germany"}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">Overall Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{progressPercentage}%</div>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">Active Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{candidateProfile.applications.length}</div>
            <p className="text-sm text-gray-500 mt-1">Job applications</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">
              {candidateProfile.visaPathway !== 'NOT_DECIDED' ? 'Your Pathway' : 'Next Step'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">
              {candidateProfile.visaPathway === 'WORK_VISA' && 'Work Visa'}
              {candidateProfile.visaPathway === 'CHANCENKARTE' && 'Chancenkarte'}
              {candidateProfile.visaPathway === 'AUSBILDUNG' && 'Ausbildung'}
              {candidateProfile.visaPathway === 'NOT_DECIDED' && 'Take Assessment'}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {candidateProfile.germanLevel !== 'NONE'
                ? `German: ${candidateProfile.germanLevel}`
                : 'Start learning German'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      {!hasCompletedAssessment ? (
        /* No Assessment Yet */
        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              Complete your initial assessment to receive a personalized roadmap for immigrating to Germany.
            </p>
            <div className="flex gap-4">
              <Link href="/candidate/assessment">
                <Button size="lg">Take Assessment</Button>
              </Link>
              <Link href="/candidate/profile">
                <Button size="lg" variant="outline">Complete Profile</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Has Assessment */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Next Steps */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Next Steps</CardTitle>
              <Link href="/candidate/roadmap">
                <Button variant="outline" size="sm">View Roadmap</Button>
              </Link>
            </CardHeader>
            <CardContent>
              {candidateProfile.progress.length > 0 ? (
                <div className="space-y-4">
                  {candidateProfile.progress.map((milestone) => (
                    <div key={milestone.id} className="border-s-4 border-primary ps-4">
                      <h4 className="font-semibold">{milestone.title}</h4>
                      {milestone.description && (
                        <p className="text-sm text-gray-600 mt-1">{milestone.description}</p>
                      )}
                      {milestone.dueDate && (
                        <p className="text-xs text-gray-500 mt-1">
                          Due: {new Date(milestone.dueDate).toLocaleDateString()}
                        </p>
                      )}
                      <span className={`inline-block mt-2 px-2 py-1 rounded text-xs font-medium ${
                        milestone.status === MilestoneStatus.IN_PROGRESS
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {milestone.status === MilestoneStatus.IN_PROGRESS ? 'In Progress' : 'Not Started'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>🎉 Great! You've completed all current milestones.</p>
                  <Link href="/candidate/roadmap" className="text-primary hover:underline mt-2 inline-block">
                    View your roadmap
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/candidate/jobs">
                <Button className="w-full justify-start" variant="outline">
                  💼 Browse Jobs
                </Button>
              </Link>
              <Link href="/candidate/applications">
                <Button className="w-full justify-start" variant="outline">
                  📋 My Applications ({candidateProfile.applications.length})
                </Button>
              </Link>
              <Link href="/candidate/profile">
                <Button className="w-full justify-start" variant="outline">
                  👤 Update Profile
                </Button>
              </Link>
              <Link href="/candidate/roadmap">
                <Button className="w-full justify-start" variant="outline">
                  🗺️ View Roadmap
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Applications */}
      {candidateProfile.applications.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Applications</CardTitle>
            <Link href="/candidate/applications">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {candidateProfile.applications.map((application) => (
                <div key={application.id} className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <h4 className="font-semibold">{application.job.title}</h4>
                    <p className="text-sm text-gray-600">{application.job.employer.companyName}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Applied: {new Date(application.submittedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    application.status === 'ACCEPTED'
                      ? 'bg-green-100 text-green-800'
                      : application.status === 'REJECTED'
                      ? 'bg-red-100 text-red-800'
                      : application.status === 'UNDER_REVIEW'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {application.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
