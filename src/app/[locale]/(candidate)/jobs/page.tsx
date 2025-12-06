import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { JobCard } from '@/components/candidate/JobCard';
import { UserRole, JobStatus, Profession, GermanLevel } from '@prisma/client';
import { Card, CardContent } from '@/components/ui/card';

export default async function JobsPage({
  searchParams,
}: {
  searchParams: { profession?: string; city?: string; germanLevel?: string };
}) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== UserRole.CANDIDATE) {
    redirect('/auth/login');
  }

  // Get candidate profile to check applications
  const candidateProfile = await prisma.candidateProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      applications: {
        select: { jobId: true }
      }
    }
  });

  // Build filter conditions
  const where: any = {
    status: JobStatus.ACTIVE,
  };

  if (searchParams.profession && searchParams.profession !== 'all') {
    where.profession = searchParams.profession as Profession;
  }

  if (searchParams.city) {
    where.city = {
      contains: searchParams.city,
      mode: 'insensitive'
    };
  }

  if (searchParams.germanLevel && searchParams.germanLevel !== 'all') {
    where.minGermanLevel = {
      lte: searchParams.germanLevel as GermanLevel
    };
  }

  // Fetch jobs
  const jobs = await prisma.job.findMany({
    where,
    include: {
      employer: {
        select: {
          companyName: true,
          industry: true,
        }
      }
    },
    orderBy: {
      postedAt: 'desc'
    }
  });

  const appliedJobIds = new Set(candidateProfile?.applications.map(app => app.jobId) || []);

  return (
    <div className="container mx-auto py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Browse Jobs</h1>
        <p className="text-gray-600">
          Find opportunities that match your skills and qualifications
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <form className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="profession" className="block text-sm font-medium mb-1">
                Profession
              </label>
              <select
                id="profession"
                name="profession"
                className="w-full border rounded-md px-3 py-2"
                defaultValue={searchParams.profession || 'all'}
              >
                <option value="all">All Professions</option>
                <option value={Profession.NURSE}>Nurse</option>
                <option value={Profession.PHARMACIST}>Pharmacist</option>
                <option value={Profession.DOCTOR}>Doctor</option>
                <option value={Profession.TRUCK_DRIVER}>Truck Driver</option>
                <option value={Profession.WAREHOUSE_MANAGER}>Warehouse Manager</option>
                <option value={Profession.SOFTWARE_ENGINEER}>Software Engineer</option>
                <option value={Profession.OTHER}>Other</option>
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label htmlFor="city" className="block text-sm font-medium mb-1">
                City
              </label>
              <input
                id="city"
                name="city"
                type="text"
                placeholder="e.g., Berlin"
                className="w-full border rounded-md px-3 py-2"
                defaultValue={searchParams.city || ''}
              />
            </div>

            <div className="flex-1 min-w-[200px]">
              <label htmlFor="germanLevel" className="block text-sm font-medium mb-1">
                Max German Level Required
              </label>
              <select
                id="germanLevel"
                name="germanLevel"
                className="w-full border rounded-md px-3 py-2"
                defaultValue={searchParams.germanLevel || 'all'}
              >
                <option value="all">Any Level</option>
                <option value={GermanLevel.NONE}>None Required</option>
                <option value={GermanLevel.A1}>Up to A1</option>
                <option value={GermanLevel.A2}>Up to A2</option>
                <option value={GermanLevel.B1}>Up to B1</option>
                <option value={GermanLevel.B2}>Up to B2</option>
                <option value={GermanLevel.C1}>Up to C1</option>
                <option value={GermanLevel.C2}>Any Level (C2)</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="bg-primary text-white px-6 py-2 rounded-md hover:bg-primary/90"
              >
                Filter
              </button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Results */}
      {jobs.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500 mb-4">No jobs found matching your criteria.</p>
            <a href="/candidate/jobs" className="text-primary hover:underline">
              Clear filters
            </a>
          </CardContent>
        </Card>
      ) : (
        <>
          <p className="text-sm text-gray-600 mb-4">
            Found {jobs.length} job{jobs.length !== 1 ? 's' : ''}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                hasApplied={appliedJobIds.has(job.id)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
