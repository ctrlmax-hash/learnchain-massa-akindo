// Types matching the smart contract structures

export const CourseCategory = {
  SmartContracts: 0,
  DeFi: 1,
  NFT: 2,
  GameDev: 3,
  Security: 4,
  DataScience: 5,
  Other: 6,
} as const

export type CourseCategory = typeof CourseCategory[keyof typeof CourseCategory]

export const CourseLevel = {
  Beginner: 0,
  Intermediate: 1,
  Advanced: 2,
  Expert: 3,
} as const

export type CourseLevel = typeof CourseLevel[keyof typeof CourseLevel]

export const ContentType = {
  Video: 0,
  Article: 1,
  Interactive: 2,
  Quiz: 3,
} as const

export type ContentType = typeof ContentType[keyof typeof ContentType]

export const EnrollmentStatus = {
  Active: 0,
  Paused: 1,
  Completed: 2,
  Dropped: 3,
  Refunded: 4,
} as const

export type EnrollmentStatus = typeof EnrollmentStatus[keyof typeof EnrollmentStatus]

export interface Question {
  questionText: string;
  options: string[];
  correctAnswerIndex: number; // 0-based index of correct answer
  points: number;
}

export interface Quiz {
  questions: Question[];
  passingScore: number;
  timeLimit: number; // in minutes
  maxAttempts: number;
}

export interface Module {
  moduleId: number;
  title: string;
  description: string;
  content: string; // Markdown content of the module
  contentHash: string;
  contentType: ContentType;
  estimatedDuration: number; // in minutes
  unlockDelay: number; // in days
  questionCount: number; // Number of questions in quiz (quiz stored separately)
  requiredScore: number; // Minimum score to pass (0-100)
  maxAttempts: number; // Max quiz attempts (0 = unlimited)
  resources: string[];
}

export interface Course {
  courseId: number;
  creator: string;
  title: string;
  description: string;
  imageHash: string;
  category: CourseCategory;
  level: CourseLevel;
  price: string; // u256 as string
  modules: Module[];
  totalDuration: number;
  prerequisites: number[];
  certificateTemplateHash: string;
  createdAt: number;
  totalEnrollments: number;
  totalRevenue: string;
  averageRating: number;
  completionRate: number;
}

export interface Enrollment {
  enrollmentId: number;
  student: string;
  courseId: number;
  currentModuleIndex: number;
  modulesCompleted: number[];
  quizScores: Map<number, number>;
  enrolledAt: number;
  lastActivityAt: number;
  nextUnlockAt: number;
  completedAt: number;
  unlockSchedule: number[];
  deferredCallIds: string[];
  status: EnrollmentStatus;
  certificateTokenId: number;
  refundEligible: boolean;
}
