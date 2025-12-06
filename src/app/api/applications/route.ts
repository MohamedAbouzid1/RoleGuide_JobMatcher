import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { UserRole, ApplicationStatus } from '@prisma/client';

// GET /api/applications - Get user's applications
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (session.user.role === UserRole.CANDIDATE) {
      const candidateProfile = await prisma.candidateProfile.findUnique({
        where: { userId: session.user.id }
      });

      if (!candidateProfile) {
        return NextResponse.json({ applications: [] });
      }

      const applications = await prisma.application.findMany({
        where: { candidateId: candidateProfile.id },
        include: {
          job: {
            include: {
              employer: {
                select: {
                  companyName: true,
                  city: true,
                }
              }
            }
          }
        },
        orderBy: { submittedAt: 'desc' }
      });

      return NextResponse.json({ applications });

    } else if (session.user.role === UserRole.EMPLOYER) {
      const employerProfile = await prisma.employerProfile.findUnique({
        where: { userId: session.user.id },
        include: {
          jobs: {
            include: {
              applications: {
                include: {
                  candidate: {
                    select: {
                      firstName: true,
                      lastName: true,
                      profession: true,
                      germanLevel: true,
                      yearsOfExperience: true,
                      currentCountry: true,
                    }
                  }
                }
              }
            }
          }
        }
      });

      if (!employerProfile) {
        return NextResponse.json({ applications: [] });
      }

      const applications = employerProfile.jobs.flatMap(job => job.applications);

      return NextResponse.json({ applications });
    }

    return NextResponse.json({ applications: [] });

  } catch (error: any) {
    console.error('Error fetching applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
}

// POST /api/applications - Submit job application (candidate only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== UserRole.CANDIDATE) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const candidateProfile = await prisma.candidateProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!candidateProfile) {
      return NextResponse.json(
        { error: 'Candidate profile not found' },
        { status: 404 }
      );
    }

    const data = await request.json();

    // Check if already applied
    const existingApplication = await prisma.application.findUnique({
      where: {
        jobId_candidateId: {
          jobId: data.jobId,
          candidateId: candidateProfile.id
        }
      }
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: 'You have already applied to this job' },
        { status: 400 }
      );
    }

    const application = await prisma.application.create({
      data: {
        jobId: data.jobId,
        candidateId: candidateProfile.id,
        coverLetter: data.coverLetter,
        status: ApplicationStatus.SUBMITTED,
      }
    });

    return NextResponse.json(application);

  } catch (error: any) {
    console.error('Error creating application:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to submit application' },
      { status: 500 }
    );
  }
}
