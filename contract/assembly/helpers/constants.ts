// Massa blockchain constants
export const THREADS: u8 = 32;
export const THREAD_DURATION: u64 = 500; // milliseconds
export const PERIOD_DURATION: u64 = THREADS * THREAD_DURATION; // 16 seconds
export const PERIODS_PER_HOUR: u64 = 3_600_000 / PERIOD_DURATION;

// Time constants
export const ONE_MINUTE: u64 = 60_000; // milliseconds
export const ONE_HOUR: u64 = ONE_MINUTE * 60;
export const ONE_DAY: u64 = ONE_HOUR * 24;
export const ONE_WEEK: u64 = ONE_DAY * 7 - ONE_MINUTE * 2; // Slightly less than a week for deferred call limits
export const ONE_MONTH: u64 = ONE_WEEK * 4;

// Gas constants
export const MAX_GAS_ASC_CALL: u64 = 1_000_000_000;
export const DEFAULT_GAS_FEE: u64 = 60_000_000;

// Storage costs
export const STORAGE_COST: u64 = 5 * 10 ** 8; // 0.05 MAS per byte

// LearnChain platform constants
export const PLATFORM_FEE_PERCENTAGE: u8 = 10; // 10% platform fee
export const MIN_COURSE_PRICE: u64 = 1_000_000_000; // 0.001 MAS minimum
export const MAX_MODULES_PER_COURSE: u8 = 50;
export const MAX_QUESTIONS_PER_QUIZ: u8 = 50;
export const REFUND_WINDOW_DAYS: u8 = 7; // Days to be eligible for refund
export const REFUND_MAX_COMPLETION: u8 = 20; // Max 20% completion for refund
export const INACTIVITY_REMINDER_DAYS: u8 = 7; // Send reminder after 7 days of inactivity

// Storage keys prefixes
export const COURSE_KEY_PREFIX: string = 'COURSE:';
export const ENROLLMENT_KEY_PREFIX: string = 'ENROLLMENT:';
export const QUIZ_KEY_PREFIX: string = 'QUIZ:';
export const CREATOR_INDEX_PREFIX: string = 'CREATOR_INDEX:';
export const CATEGORY_INDEX_PREFIX: string = 'CATEGORY_INDEX:';
export const STUDENT_INDEX_PREFIX: string = 'STUDENT_INDEX:';
export const QUIZ_ATTEMPTS_PREFIX: string = 'QUIZ_ATTEMPTS:';
export const COURSE_ENROLLMENTS_PREFIX: string = 'COURSE_ENROLLMENTS:';
export const COMPLETED_COURSES_PREFIX: string = 'COMPLETED_COURSES:';

// Counters
export const COURSE_COUNTER_KEY: string = 'COURSE_COUNTER';
export const ENROLLMENT_COUNTER_KEY: string = 'ENROLLMENT_COUNTER';
