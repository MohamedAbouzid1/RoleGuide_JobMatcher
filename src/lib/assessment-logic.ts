import { Profession, GermanLevel, VisaPathway, MilestoneType, MilestoneStatus } from '@prisma/client';

export interface AssessmentInput {
  profession: Profession;
  germanLevel: GermanLevel;
  yearsOfExperience: number;
  budget: number;
  hasJobOffer: boolean;
  educationLevel: string;
  currentCountry: string;
  englishLevel: string;
}

export interface Milestone {
  type: MilestoneType;
  title: string;
  description: string;
  status: MilestoneStatus;
  dueDate?: Date;
  metadata?: Record<string, any>;
}

export interface AssessmentResult {
  recommendedPathway: VisaPathway;
  estimatedTimeline: number; // in months
  estimatedCost: number; // in EUR
  readinessScore: number; // 0-100
  milestones: Milestone[];
}

export function calculateRecommendation(input: AssessmentInput): AssessmentResult {
  let pathway: VisaPathway;
  let timeline: number;
  let cost: number;
  let readiness: number;

  // Pathway logic based on profession and German level
  if (input.profession === Profession.NURSE) {
    if (input.germanLevel >= GermanLevel.B2) {
      pathway = VisaPathway.WORK_VISA;
      timeline = 8; // 6-12 months average 8
      cost = 4000;
      readiness = 80;
    } else if (input.germanLevel >= GermanLevel.A2) {
      pathway = VisaPathway.AUSBILDUNG;
      timeline = 30; // 24-36 months
      cost = 10000;
      readiness = 60;
    } else {
      pathway = VisaPathway.NOT_DECIDED;
      timeline = 36;
      cost = 15000;
      readiness = 20;
    }
  } else if (input.profession === Profession.PHARMACIST) {
    if (input.germanLevel >= GermanLevel.C1) {
      pathway = VisaPathway.WORK_VISA;
      timeline = 15; // 12-18 months
      cost = 6500;
      readiness = 70;
    } else if (input.germanLevel >= GermanLevel.B1) {
      pathway = VisaPathway.CHANCENKARTE;
      timeline = 18;
      cost = 8000;
      readiness = 50;
    } else {
      pathway = VisaPathway.NOT_DECIDED;
      timeline = 24;
      cost = 12000;
      readiness = 30;
    }
  } else if (input.profession === Profession.DOCTOR) {
    if (input.germanLevel >= GermanLevel.C1) {
      pathway = VisaPathway.WORK_VISA;
      timeline = 18;
      cost = 8000;
      readiness = 75;
    } else {
      pathway = VisaPathway.NOT_DECIDED;
      timeline = 30;
      cost = 15000;
      readiness = 25;
    }
  } else {
    // General skilled worker (truck driver, warehouse manager, software engineer, etc.)
    if (input.germanLevel >= GermanLevel.B1 && input.yearsOfExperience >= 2) {
      pathway = VisaPathway.CHANCENKARTE;
      timeline = 15; // 12-18 months
      cost = 6500;
      readiness = 65;
    } else if (input.germanLevel >= GermanLevel.B2 && input.yearsOfExperience >= 3) {
      pathway = VisaPathway.WORK_VISA;
      timeline = 12;
      cost = 5000;
      readiness = 70;
    } else {
      pathway = VisaPathway.NOT_DECIDED;
      timeline = 24;
      cost = 10000;
      readiness = 40;
    }
  }

  // Adjust based on job offer
  if (input.hasJobOffer && pathway !== VisaPathway.NOT_DECIDED) {
    timeline = Math.max(6, timeline - 6);
    readiness = Math.min(100, readiness + 15);
    cost = cost * 0.8; // 20% reduction if job offer exists
  }

  // Adjust based on budget
  if (input.budget < cost * 0.7) {
    readiness = Math.max(0, readiness - 20);
  }

  // Generate milestones based on pathway
  const milestones = generateMilestones(pathway, input);

  return {
    recommendedPathway: pathway,
    estimatedTimeline: Math.round(timeline),
    estimatedCost: Math.round(cost),
    readinessScore: Math.round(readiness),
    milestones
  };
}

function generateMilestones(pathway: VisaPathway, input: AssessmentInput): Milestone[] {
  const milestones: Milestone[] = [];
  const now = new Date();

  if (pathway === VisaPathway.WORK_VISA) {
    // Nurse or professional with job offer
    if (input.profession === Profession.NURSE) {
      if (input.germanLevel < GermanLevel.B2) {
        milestones.push({
          type: MilestoneType.LANGUAGE_EXAM,
          title: 'Reach B2 German Level',
          description: 'Complete B2 German exam (Goethe, telc, or TestDaF). Essential for nursing recognition in Germany.',
          status: MilestoneStatus.NOT_STARTED,
          dueDate: addMonths(now, 6),
          metadata: {
            resources: [
              'Enroll in intensive German B2 course',
              'Practice with Anki flashcards daily',
              'Find German language partner',
              'Book exam 2 months in advance'
            ],
            estimatedHours: 300
          }
        });
      }

      milestones.push({
        type: MilestoneType.CREDENTIAL_EVALUATION,
        title: 'Get Nursing Credentials Evaluated (Anerkennung)',
        description: 'Submit your nursing diploma and transcripts for official recognition. This is required for working as a nurse in Germany.',
        status: MilestoneStatus.NOT_STARTED,
        dueDate: addMonths(now, input.germanLevel >= GermanLevel.B2 ? 3 : 9),
        metadata: {
          resources: [
            'Translate documents to German (certified translation)',
            'Apply to relevant recognition authority (varies by state)',
            'Prepare for possible Anpassungslehrgang (adaptation course)',
            'Average processing time: 3-4 months'
          ],
          estimatedCost: 500
        }
      });

      milestones.push({
        type: MilestoneType.JOB_APPLICATION,
        title: 'Apply to German Hospitals and Clinics',
        description: 'Start applying to nursing positions. Many hospitals assist with visa process.',
        status: MilestoneStatus.NOT_STARTED,
        dueDate: addMonths(now, input.germanLevel >= GermanLevel.B2 ? 6 : 12),
        metadata: {
          resources: [
            'Prepare German CV (Lebenslauf)',
            'Write German cover letter (Anschreiben)',
            'Target hospitals offering visa sponsorship',
            'Use job platforms: Stepstone, Indeed.de, Krankenpflegedienst jobs'
          ]
        }
      });

      milestones.push({
        type: MilestoneType.INTERVIEW,
        title: 'Interview and Receive Job Offer',
        description: 'Complete interviews with German employers. Most interviews are conducted in German.',
        status: MilestoneStatus.NOT_STARTED,
        dueDate: addMonths(now, input.germanLevel >= GermanLevel.B2 ? 8 : 14),
        metadata: {
          resources: [
            'Prepare for common interview questions in German',
            'Research the hospital/clinic beforehand',
            'Negotiate salary (average: €2,800-3,500/month starting)',
            'Ensure contract includes visa sponsorship'
          ]
        }
      });

      milestones.push({
        type: MilestoneType.VISA_APPLICATION,
        title: 'Apply for Work Visa',
        description: 'With job contract and recognition, apply for work visa at German embassy.',
        status: MilestoneStatus.NOT_STARTED,
        dueDate: addMonths(now, input.germanLevel >= GermanLevel.B2 ? 10 : 16),
        metadata: {
          resources: [
            'Book appointment at German embassy (book early!)',
            'Prepare documents: job contract, recognition certificate, passport',
            'Proof of accommodation in Germany',
            'Health insurance confirmation',
            'Processing time: 6-12 weeks'
          ],
          estimatedCost: 75
        }
      });

      milestones.push({
        type: MilestoneType.CUSTOM,
        title: 'Complete Anpassungslehrgang (if required)',
        description: 'If required by recognition authority, complete adaptation course in Germany.',
        status: MilestoneStatus.NOT_STARTED,
        dueDate: addMonths(now, input.germanLevel >= GermanLevel.B2 ? 14 : 20),
        metadata: {
          resources: [
            'Duration: typically 6-12 months',
            'Paid internship in German hospital',
            'Final exam for full recognition',
            'Required if credentials show gaps'
          ]
        }
      });
    } else {
      // Other professions (Pharmacist, Doctor, etc.)
      if (input.germanLevel < GermanLevel.C1) {
        milestones.push({
          type: MilestoneType.LANGUAGE_EXAM,
          title: 'Reach C1 German Level',
          description: 'Achieve C1 proficiency for professional healthcare work in Germany.',
          status: MilestoneStatus.NOT_STARTED,
          dueDate: addMonths(now, 8),
          metadata: {
            resources: [
              'Enroll in C1 German course',
              'Medical German vocabulary is essential',
              'Practice with native speakers',
              'Take Goethe C1 or telc C1 Hochschule exam'
            ],
            estimatedHours: 400
          }
        });
      }

      milestones.push({
        type: MilestoneType.CREDENTIAL_EVALUATION,
        title: 'Get Professional Credentials Evaluated',
        description: 'Submit your diploma for official recognition.',
        status: MilestoneStatus.NOT_STARTED,
        dueDate: addMonths(now, input.germanLevel >= GermanLevel.C1 ? 4 : 12),
        metadata: {
          resources: [
            'Contact recognition authority for your profession',
            'Certified German translations required',
            'Processing time: 3-6 months',
            'May require additional exams'
          ],
          estimatedCost: 600
        }
      });

      milestones.push({
        type: MilestoneType.JOB_APPLICATION,
        title: 'Apply to Jobs',
        description: 'Start job search in your field.',
        status: MilestoneStatus.NOT_STARTED,
        dueDate: addMonths(now, input.germanLevel >= GermanLevel.C1 ? 6 : 14)
      });

      milestones.push({
        type: MilestoneType.VISA_APPLICATION,
        title: 'Apply for Work Visa',
        description: 'With job contract, apply for work visa.',
        status: MilestoneStatus.NOT_STARTED,
        dueDate: addMonths(now, input.germanLevel >= GermanLevel.C1 ? 10 : 18)
      });
    }
  } else if (pathway === VisaPathway.CHANCENKARTE) {
    milestones.push({
      type: MilestoneType.LANGUAGE_EXAM,
      title: 'Reach B1 German Level (Minimum)',
      description: 'B1 German gives you 3 points. A2 gives 2 points, B2+ gives 4 points.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 6),
      metadata: {
        resources: [
          'Chancenkarte requires minimum 6 points',
          'Language: A2=2pt, B1=3pt, B2+=4pt',
          'Aim for B2 to maximize points',
          'Take Goethe or telc exam'
        ]
      }
    });

    milestones.push({
      type: MilestoneType.CREDENTIAL_EVALUATION,
      title: 'Get Degree Recognized',
      description: 'Get your degree evaluated for Chancenkarte points.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 4),
      metadata: {
        resources: [
          'Use anabin database to check if degree is recognized',
          'German degree = 4 points',
          'Recognized foreign degree = 3 points',
          'Contact ZAB for evaluation'
        ],
        estimatedCost: 200
      }
    });

    milestones.push({
      type: MilestoneType.CUSTOM,
      title: 'Calculate Chancenkarte Points',
      description: 'Ensure you have at least 6 points to qualify.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 5),
      metadata: {
        resources: [
          'Language skills: up to 4 points',
          'Professional experience: up to 3 points (3+ years)',
          'Degree: up to 4 points',
          'Age under 35: 2 points, under 40: 1 point',
          'Germany experience: 1 point',
          'Spouse qualifications: 1 point'
        ]
      }
    });

    milestones.push({
      type: MilestoneType.VISA_APPLICATION,
      title: 'Apply for Chancenkarte',
      description: 'Submit Chancenkarte application at German embassy.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 7),
      metadata: {
        resources: [
          'Proof of financial means (minimum €1,027/month)',
          'Health insurance',
          'German language certificate',
          'Degree and work experience documents',
          'Valid for 1 year, extendable for +1 year'
        ],
        estimatedCost: 75
      }
    });

    milestones.push({
      type: MilestoneType.JOB_APPLICATION,
      title: 'Job Search in Germany',
      description: 'While on Chancenkarte, actively search for jobs. You can work part-time (20hrs/week) or trial jobs.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 10),
      metadata: {
        resources: [
          'Attend job fairs and networking events',
          'Use LinkedIn, Stepstone, Indeed.de',
          'Work up to 20 hours/week or 2-week trial jobs',
          'Once you get a job offer, convert to work visa'
        ]
      }
    });

    milestones.push({
      type: MilestoneType.CUSTOM,
      title: 'Convert Chancenkarte to Work Visa',
      description: 'After securing a job, convert your Chancenkarte to a full work visa.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 15),
      metadata: {
        resources: [
          'Job must match your qualifications',
          'Apply at local Ausländerbehörde in Germany',
          'No need to leave Germany for conversion',
          'Processing time: 4-8 weeks'
        ]
      }
    });
  } else if (pathway === VisaPathway.AUSBILDUNG) {
    milestones.push({
      type: MilestoneType.LANGUAGE_EXAM,
      title: 'Reach B1-B2 German Level',
      description: 'Most Ausbildung programs require B1, but B2 is recommended for nursing.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 8),
      metadata: {
        resources: [
          'B1 is minimum, B2 strongly recommended',
          'Ausbildung is in German, so good language skills are essential',
          'Take Goethe B1/B2 or telc exam'
        ]
      }
    });

    milestones.push({
      type: MilestoneType.JOB_APPLICATION,
      title: 'Apply to Ausbildung Programs',
      description: 'Search for vocational training positions in nursing or other fields.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 10),
      metadata: {
        resources: [
          'Application deadlines: usually 6-12 months before start',
          'Programs start in August/September typically',
          'Use platforms: Ausbildung.de, Aubi-plus.de',
          'Prepare CV and cover letter in German',
          'Many hospitals offer Ausbildung for nurses'
        ]
      }
    });

    milestones.push({
      type: MilestoneType.INTERVIEW,
      title: 'Interview and Receive Ausbildung Contract',
      description: 'Complete interviews and receive training contract.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 14),
      metadata: {
        resources: [
          'Interviews typically in German',
          'Ausbildung is paid (€1,000-1,300/month for nurses)',
          'Duration: 3 years for nursing',
          'Combination of school and practical work'
        ]
      }
    });

    milestones.push({
      type: MilestoneType.VISA_APPLICATION,
      title: 'Apply for Ausbildung Visa',
      description: 'With training contract, apply for visa.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 18),
      metadata: {
        resources: [
          'Training contract required',
          'Proof of accommodation',
          'Financial means or contract showing salary',
          'Health insurance',
          'Processing time: 6-12 weeks'
        ],
        estimatedCost: 75
      }
    });

    milestones.push({
      type: MilestoneType.CUSTOM,
      title: 'Complete Ausbildung Program',
      description: 'Complete 3-year vocational training program.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 54),
      metadata: {
        resources: [
          'Theoretical classes + practical work',
          'Final exam at the end',
          'After completion: full professional recognition',
          'Can then work as qualified professional in Germany'
        ]
      }
    });
  } else {
    // NOT_DECIDED pathway
    milestones.push({
      type: MilestoneType.LANGUAGE_EXAM,
      title: 'Start Learning German',
      description: 'Begin German language learning - this is essential for all pathways.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 1),
      metadata: {
        resources: [
          'Start with A1 level course',
          'Use apps: Duolingo, Babbel, Anki',
          'Find language exchange partner',
          'Goal: reach at least B1 to open opportunities'
        ]
      }
    });

    milestones.push({
      type: MilestoneType.CUSTOM,
      title: 'Research Visa Pathways',
      description: 'Understand which visa pathway fits your profile best.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 2),
      metadata: {
        resources: [
          'Research Chancenkarte, Work Visa, Ausbildung',
          'Check requirements for your profession',
          'Consult with immigration advisors',
          'Join expat forums and groups'
        ]
      }
    });

    milestones.push({
      type: MilestoneType.CREDENTIAL_EVALUATION,
      title: 'Get Credentials Evaluated',
      description: 'Check if your degree and experience are recognized in Germany.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 4),
      metadata: {
        resources: [
          'Use anabin database',
          'Contact ZAB for evaluation',
          'Understand if additional qualifications needed'
        ]
      }
    });

    milestones.push({
      type: MilestoneType.CUSTOM,
      title: 'Improve Qualifications',
      description: 'Work on improving German level, gaining experience, or additional certifications.',
      status: MilestoneStatus.NOT_STARTED,
      dueDate: addMonths(now, 12),
      metadata: {
        resources: [
          'Focus on German language (target B2+)',
          'Gain relevant work experience',
          'Consider additional certifications in your field',
          'Build professional network'
        ]
      }
    });
  }

  return milestones;
}

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}
