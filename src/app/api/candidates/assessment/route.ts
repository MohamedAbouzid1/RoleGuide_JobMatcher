import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateRecommendation } from '@/lib/assessment-logic';
import { UserRole, MilestoneStatus } from '@prisma/client';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== UserRole.CANDIDATE) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const data = await request.json();

    // Get candidate profile
    const candidateProfile = await prisma.candidateProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!candidateProfile) {
      return NextResponse.json(
        { error: 'Candidate profile not found' },
        { status: 404 }
      );
    }

    // Calculate recommendation
    const assessmentInput = {
      profession: data.profession,
      germanLevel: data.germanLevel,
      yearsOfExperience: data.yearsOfExperience || 0,
      budget: data.budget || 0,
      hasJobOffer: data.hasJobOffer || false,
      educationLevel: data.educationLevel,
      currentCountry: candidateProfile.currentCountry,
      englishLevel: data.englishLevel,
    };

    const result = calculateRecommendation(assessmentInput);

    // Store assessment in database
    const assessment = await prisma.assessment.create({
      data: {
        candidateId: candidateProfile.id,
        responses: data,
        recommendedPathway: result.recommendedPathway,
        estimatedTimeline: result.estimatedTimeline,
        estimatedCost: result.estimatedCost,
        readinessScore: result.readinessScore,
      }
    });

    // Update candidate profile with assessment data
    await prisma.candidateProfile.update({
      where: { id: candidateProfile.id },
      data: {
        yearsOfExperience: data.yearsOfExperience,
        germanLevel: data.germanLevel,
        englishLevel: data.englishLevel,
        educationLevel: data.educationLevel,
        currentCity: data.currentCity,
        targetMoveDate: data.targetMoveDate ? new Date(data.targetMoveDate) : null,
        budget: data.budget,
        preferredCities: data.preferredCities || [],
        visaPathway: result.recommendedPathway,
        profileComplete: true,
        readyForMatching: result.readinessScore >= 50,
      }
    });

    // Create or update roadmap
    const existingRoadmap = await prisma.roadmap.findUnique({
      where: { candidateId: candidateProfile.id }
    });

    if (existingRoadmap) {
      await prisma.roadmap.update({
        where: { id: existingRoadmap.id },
        data: {
          milestones: result.milestones,
          estimatedEndDate: new Date(Date.now() + result.estimatedTimeline * 30 * 24 * 60 * 60 * 1000),
          percentComplete: 0,
          currentMilestone: 0,
        }
      });
    } else {
      await prisma.roadmap.create({
        data: {
          candidateId: candidateProfile.id,
          milestones: result.milestones,
          estimatedEndDate: new Date(Date.now() + result.estimatedTimeline * 30 * 24 * 60 * 60 * 1000),
          percentComplete: 0,
          currentMilestone: 0,
        }
      });
    }

    // Delete existing progress items and create new ones
    await prisma.progress.deleteMany({
      where: { candidateId: candidateProfile.id }
    });

    await prisma.progress.createMany({
      data: result.milestones.map((milestone) => ({
        candidateId: candidateProfile.id,
        type: milestone.type,
        title: milestone.title,
        description: milestone.description,
        status: milestone.status,
        dueDate: milestone.dueDate,
        metadata: milestone.metadata || {},
      }))
    });

    return NextResponse.json({
      success: true,
      assessment,
      result
    });

  } catch (error: any) {
    console.error('Assessment error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process assessment' },
      { status: 500 }
    );
  }
}
