"use client"

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Profession, GermanLevel } from '@prisma/client';
import Link from 'next/link';

interface Job {
  id: string;
  title: string;
  profession: Profession;
  description: string;
  requirements: string;
  benefits?: string;
  minGermanLevel: GermanLevel;
  minExperience?: number;
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  city: string;
  state?: string;
  offersVisaSponsorship: boolean;
  offersRelocation: boolean;
  postedAt?: Date | string;
  employer: {
    companyName: string;
    industry: string;
  };
}

interface JobCardProps {
  job: Job;
  hasApplied?: boolean;
}

export function JobCard({ job, hasApplied }: JobCardProps) {
  const t = useTranslations();

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-xl mb-1">{job.title}</CardTitle>
            <p className="text-gray-600 font-medium">{job.employer.companyName}</p>
            <p className="text-sm text-gray-500">{job.city}{job.state ? `, ${job.state}` : ''}</p>
          </div>
          {hasApplied && (
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
              {t('jobs.applied')}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Key Details */}
        <div className="flex flex-wrap gap-2">
          <span className="px-2 py-1 bg-gray-100 rounded text-xs">
            {t(`professions.${job.profession}`)}
          </span>
          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
            {t(`germanLevels.${job.minGermanLevel}`)}
          </span>
          {job.offersVisaSponsorship && (
            <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
              ✈️ {t('jobs.visaSponsorship')}
            </span>
          )}
          {job.offersRelocation && (
            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
              📦 {t('jobs.relocation')}
            </span>
          )}
        </div>

        {/* Salary */}
        {(job.salaryMin || job.salaryMax) && (
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold">💰 {t('jobs.salary')}:</span>
            <span>
              {job.salaryMin && job.salaryMax
                ? `${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()} ${job.currency}`
                : job.salaryMin
                ? `From ${job.salaryMin.toLocaleString()} ${job.currency}`
                : `Up to ${job.salaryMax?.toLocaleString()} ${job.currency}`}
            </span>
          </div>
        )}

        {/* Experience */}
        {job.minExperience && (
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold">📊 {t('jobs.minExperience')}:</span>
            <span>{job.minExperience} years</span>
          </div>
        )}

        {/* Description Preview */}
        <p className="text-sm text-gray-600 line-clamp-2">
          {job.description.substring(0, 150)}...
        </p>

        {/* Posted Date */}
        {job.postedAt && (
          <p className="text-xs text-gray-500">
            Posted {new Date(job.postedAt).toLocaleDateString()}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <Link href={`/candidate/jobs/${job.id}`} className="flex-1">
            <Button variant="outline" className="w-full">
              View Details
            </Button>
          </Link>
          {!hasApplied && (
            <Link href={`/candidate/jobs/${job.id}?apply=true`} className="flex-1">
              <Button className="w-full">
                {t('jobs.applyNow')}
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
