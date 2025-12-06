import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { UserRole, JobStatus } from '@prisma/client';

// GET /api/jobs - List all active jobs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const profession = searchParams.get('profession');
    const city = searchParams.get('city');
    const germanLevel = searchParams.get('germanLevel');

    const where: any = {
      status: JobStatus.ACTIVE,
    };

    if (profession && profession !== 'all') {
      where.profession = profession;
    }

    if (city) {
      where.city = {
        contains: city,
        mode: 'insensitive'
      };
    }

    if (germanLevel && germanLevel !== 'all') {
      where.minGermanLevel = {
        lte: germanLevel
      };
    }

    const jobs = await prisma.job.findMany({
      where,
      include: {
        employer: {
          select: {
            companyName: true,
            industry: true,
            city: true,
          }
        }
      },
      orderBy: {
        postedAt: 'desc'
      }
    });

    return NextResponse.json(jobs);
  } catch (error: any) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    );
  }
}

// POST /api/jobs - Create new job (employer only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== UserRole.EMPLOYER) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const employerProfile = await prisma.employerProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!employerProfile) {
      return NextResponse.json(
        { error: 'Employer profile not found' },
        { status: 404 }
      );
    }

    const data = await request.json();

    const job = await prisma.job.create({
      data: {
        employerId: employerProfile.id,
        title: data.title,
        profession: data.profession,
        description: data.description,
        requirements: data.requirements,
        benefits: data.benefits,
        minGermanLevel: data.minGermanLevel,
        minExperience: data.minExperience,
        salaryMin: data.salaryMin,
        salaryMax: data.salaryMax,
        currency: data.currency || 'EUR',
        city: data.city,
        state: data.state,
        offersVisaSponsorship: data.offersVisaSponsorship ?? true,
        offersRelocation: data.offersRelocation ?? false,
        status: data.status || JobStatus.DRAFT,
        postedAt: data.status === JobStatus.ACTIVE ? new Date() : null,
      }
    });

    return NextResponse.json(job);
  } catch (error: any) {
    console.error('Error creating job:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create job' },
      { status: 500 }
    );
  }
}
