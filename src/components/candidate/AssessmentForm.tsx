"use client"

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Profession, GermanLevel } from '@prisma/client';

const assessmentSchema = z.object({
  profession: z.nativeEnum(Profession),
  yearsOfExperience: z.number().min(0).max(50),
  germanLevel: z.nativeEnum(GermanLevel),
  englishLevel: z.string(),
  educationLevel: z.string(),
  currentCity: z.string().optional(),
  targetMoveDate: z.string().optional(),
  budget: z.number().min(0).optional(),
  preferredCities: z.string().optional(), // comma-separated
  germanExams: z.string().optional(),
  hasJobOffer: z.boolean(),
});

type AssessmentFormData = z.infer<typeof assessmentSchema>;

export function AssessmentForm() {
  const t = useTranslations();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setValue,
  } = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentSchema),
    defaultValues: {
      hasJobOffer: false,
      germanLevel: GermanLevel.NONE,
    }
  });

  const onSubmit = async (data: AssessmentFormData) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/candidates/assessment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          preferredCities: data.preferredCities?.split(',').map(c => c.trim()).filter(Boolean) || [],
        }),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Assessment failed');
      }

      // Redirect to roadmap page
      router.push('/candidate/roadmap');
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
      setIsLoading(false);
    }
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 3));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>{t('assessment.title')}</CardTitle>
        <CardDescription>{t('assessment.subtitle')}</CardDescription>
        <div className="flex gap-2 mt-4">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={`flex-1 h-2 rounded-full ${
                step <= currentStep ? 'bg-primary' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
              {error}
            </div>
          )}

          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{t('assessment.step1')}</h3>

              <div className="space-y-2">
                <Label htmlFor="profession">{t('assessment.profession')}</Label>
                <Select {...register('profession')}>
                  <option value="">{t('common.select')}</option>
                  <option value={Profession.NURSE}>{t('professions.NURSE')}</option>
                  <option value={Profession.PHARMACIST}>{t('professions.PHARMACIST')}</option>
                  <option value={Profession.DOCTOR}>{t('professions.DOCTOR')}</option>
                  <option value={Profession.TRUCK_DRIVER}>{t('professions.TRUCK_DRIVER')}</option>
                  <option value={Profession.WAREHOUSE_MANAGER}>{t('professions.WAREHOUSE_MANAGER')}</option>
                  <option value={Profession.SOFTWARE_ENGINEER}>{t('professions.SOFTWARE_ENGINEER')}</option>
                  <option value={Profession.OTHER}>{t('professions.OTHER')}</option>
                </Select>
                {errors.profession && (
                  <p className="text-sm text-red-600">{errors.profession.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="yearsOfExperience">{t('assessment.yearsOfExperience')}</Label>
                <Input
                  id="yearsOfExperience"
                  type="number"
                  min="0"
                  max="50"
                  {...register('yearsOfExperience', { valueAsNumber: true })}
                />
                {errors.yearsOfExperience && (
                  <p className="text-sm text-red-600">{errors.yearsOfExperience.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="educationLevel">{t('assessment.educationLevel')}</Label>
                <Select {...register('educationLevel')}>
                  <option value="">{t('common.select')}</option>
                  <option value="highSchool">{t('assessment.educationLevels.highSchool')}</option>
                  <option value="diploma">{t('assessment.educationLevels.diploma')}</option>
                  <option value="bachelors">{t('assessment.educationLevels.bachelors')}</option>
                  <option value="masters">{t('assessment.educationLevels.masters')}</option>
                  <option value="phd">{t('assessment.educationLevels.phd')}</option>
                  <option value="vocational">{t('assessment.educationLevels.vocational')}</option>
                </Select>
                {errors.educationLevel && (
                  <p className="text-sm text-red-600">{errors.educationLevel.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="currentCity">{t('assessment.currentCity')} ({t('common.optional')})</Label>
                <Input
                  id="currentCity"
                  {...register('currentCity')}
                />
              </div>
            </div>
          )}

          {/* Step 2: Skills & Language */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{t('assessment.step2')}</h3>

              <div className="space-y-2">
                <Label htmlFor="germanLevel">{t('assessment.germanLevel')}</Label>
                <Select {...register('germanLevel')}>
                  <option value={GermanLevel.NONE}>{t('germanLevels.NONE')}</option>
                  <option value={GermanLevel.A1}>{t('germanLevels.A1')}</option>
                  <option value={GermanLevel.A2}>{t('germanLevels.A2')}</option>
                  <option value={GermanLevel.B1}>{t('germanLevels.B1')}</option>
                  <option value={GermanLevel.B2}>{t('germanLevels.B2')}</option>
                  <option value={GermanLevel.C1}>{t('germanLevels.C1')}</option>
                  <option value={GermanLevel.C2}>{t('germanLevels.C2')}</option>
                </Select>
                {errors.germanLevel && (
                  <p className="text-sm text-red-600">{errors.germanLevel.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="englishLevel">{t('assessment.englishLevel')}</Label>
                <Select {...register('englishLevel')}>
                  <option value="">{t('common.select')}</option>
                  <option value="NONE">{t('germanLevels.NONE')}</option>
                  <option value="A1">{t('germanLevels.A1')}</option>
                  <option value="A2">{t('germanLevels.A2')}</option>
                  <option value="B1">{t('germanLevels.B1')}</option>
                  <option value="B2">{t('germanLevels.B2')}</option>
                  <option value="C1">{t('germanLevels.C1')}</option>
                  <option value="C2">{t('germanLevels.C2')}</option>
                </Select>
                {errors.englishLevel && (
                  <p className="text-sm text-red-600">{errors.englishLevel.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="germanExams">{t('assessment.germanExams')} ({t('common.optional')})</Label>
                <Input
                  id="germanExams"
                  placeholder="e.g., Goethe B1, telc A2"
                  {...register('germanExams')}
                />
              </div>
            </div>
          )}

          {/* Step 3: Immigration Plans */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{t('assessment.step3')}</h3>

              <div className="space-y-2">
                <Label htmlFor="targetMoveDate">{t('assessment.targetMoveDate')} ({t('common.optional')})</Label>
                <Input
                  id="targetMoveDate"
                  type="month"
                  {...register('targetMoveDate')}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="budget">{t('assessment.budget')} ({t('common.optional')})</Label>
                <Input
                  id="budget"
                  type="number"
                  min="0"
                  placeholder="e.g., 5000"
                  {...register('budget', { valueAsNumber: true })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="preferredCities">
                  {t('assessment.preferredCities')} ({t('common.optional')})
                </Label>
                <Input
                  id="preferredCities"
                  placeholder="e.g., Berlin, Munich, Hamburg"
                  {...register('preferredCities')}
                />
                <p className="text-xs text-gray-500">Separate cities with commas</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="hasJobOffer">{t('assessment.hasJobOffer')}</Label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="true"
                      {...register('hasJobOffer')}
                      onChange={() => setValue('hasJobOffer', true)}
                    />
                    {t('common.yes')}
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="false"
                      {...register('hasJobOffer')}
                      onChange={() => setValue('hasJobOffer', false)}
                      defaultChecked
                    />
                    {t('common.no')}
                  </label>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-4">
            {currentStep > 1 && (
              <Button type="button" variant="outline" onClick={prevStep}>
                {t('common.previous')}
              </Button>
            )}
            {currentStep < 3 ? (
              <Button type="button" onClick={nextStep} className="ms-auto">
                {t('common.next')}
              </Button>
            ) : (
              <Button type="submit" disabled={isLoading} className="ms-auto">
                {isLoading ? t('common.loading') : t('common.finish')}
              </Button>
            )}
          </div>
        </CardContent>
      </form>
    </Card>
  );
}
