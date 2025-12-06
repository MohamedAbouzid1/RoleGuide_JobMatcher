import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { AssessmentForm } from '@/components/candidate/AssessmentForm';
import { UserRole } from '@prisma/client';

export default async function AssessmentPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== UserRole.CANDIDATE) {
    redirect('/auth/login');
  }

  return (
    <div className="container mx-auto py-10">
      <AssessmentForm />
    </div>
  );
}
