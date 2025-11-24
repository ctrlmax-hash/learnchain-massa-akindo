import {
  Context,
  Address,
  generateEvent,
  transferCoins,
  call,
  Storage,
} from '@massalabs/massa-as-sdk';
import { Args, stringToBytes, u64ToBytes, bytesToString } from '@massalabs/as-types';
import { u256 } from 'as-bignum/assembly/integer/u256';

// Structs
import { Course } from '../structs/Course';
import { Module } from '../structs/Module';
import { Quiz } from '../structs/Quiz';
import { Enrollment } from '../structs/Enrollment';

// Enums
import {
  CourseCategory,
  CourseLevel,
  EnrollmentStatus,
} from '../helpers/enums';

// Storage
import {
  getCourse,
  saveCourse,
  generateCourseId,
  getEnrollment,
  saveEnrollment,
  generateEnrollmentId,
  addToCreatorIndex,
  addToCategoryIndex,
  addToStudentIndex,
  getStudentEnrollments,
  getCreatorIndex,
  getCategoryIndex,
  getQuiz,
  saveQuiz,
  incrementQuizAttempts,
  addToCourseEnrollmentsIndex,
  getCourseEnrollmentsCount,
  addToCompletedCoursesIndex,
  getCompletedCourses,
} from '../storage/storage';

// Constants & Utils
import {
  PLATFORM_FEE_PERCENTAGE,
  MIN_COURSE_PRICE,
  MAX_MODULES_PER_COURSE,
  REFUND_WINDOW_DAYS,
  REFUND_MAX_COMPLETION,
  INACTIVITY_REMINDER_DAYS,
  ONE_DAY,
  COURSE_COUNTER_KEY,
  ENROLLMENT_COUNTER_KEY,
} from '../helpers/constants';

import {
  daysToMilliseconds,
  arrayContains,
  hashString,
} from '../helpers/utils';

// Platform owner address storage key
const PLATFORM_ADDRESS_KEY = 'PLATFORM_ADDRESS';

// ==========================================
// CONTRACT INITIALIZATION
// ==========================================

/**
 * Constructor - Initialize the contract storage
 * Called once during deployment to set up initial state
 * @param _args - Empty args (no initialization parameters needed)
 */
export function constructor(_args: StaticArray<u8>): void {
  // Initialize storage counters to 0
  // This ensures generateCourseId(), generateEnrollmentId(), etc. start from 1
  Storage.set(stringToBytes(COURSE_COUNTER_KEY), u64ToBytes(0));
  Storage.set(stringToBytes(ENROLLMENT_COUNTER_KEY), u64ToBytes(0));

  // Store platform address (deployer address)
  Storage.set(stringToBytes(PLATFORM_ADDRESS_KEY), stringToBytes(Context.caller().toString()));

  generateEvent('LearnChainInitialized');
}

// ==========================================
// COURSE MANAGEMENT
// ==========================================

/**
 * Create a new course
 * @param bs - Serialized arguments (title: string, description: string, imageHash: string, category: u8, level: u8, price: u256, modulesData: bytes, quizzesData: bytes, certificateTemplateHash: string)
 * @returns courseId (serialized as bytes)
 */
export function createCourse(bs: StaticArray<u8>): StaticArray<u8> {
  // Deserialize parameters
  const args = new Args(bs);
  const title = args.nextString().unwrap();
  const description = args.nextString().unwrap();
  const imageHash = args.nextString().unwrap();
  const category = args.nextU8().unwrap();
  const level = args.nextU8().unwrap();
  const price = args.nextU256().unwrap();
  const modulesData = args.nextBytes().unwrap();
  const quizzesData = args.nextBytes().unwrap();
  const certificateTemplateHash = args.nextString().unwrap();

  const creator = Context.caller();

  // Validations
  assert(title.length > 0, 'Title cannot be empty');
  assert(price >= u256.fromU64(MIN_COURSE_PRICE), 'Price too low');

  // Deserialize modules
  const modulesArgs = new Args(modulesData);
  const modulesLength = modulesArgs.nextU32().unwrap();
  assert(modulesLength > 0, 'Course must have at least 1 module');
  assert(modulesLength <= MAX_MODULES_PER_COURSE, 'Too many modules');

  const modules: Module[] = [];
  for (let i: u32 = 0; i < modulesLength; i++) {
    const moduleData = modulesArgs.nextBytes().unwrap();
    const module = new Module();
    module.deserialize(moduleData, 0);
    modules.push(module);
  }

  // Deserialize quizzes
  const quizzesArgs = new Args(quizzesData);
  const quizzesLength = quizzesArgs.nextU32().unwrap();
  assert(quizzesLength == modulesLength, 'Quiz count must match module count');

  const quizzes: Quiz[] = [];
  for (let i: u32 = 0; i < quizzesLength; i++) {
    const quizData = quizzesArgs.nextBytes().unwrap();
    const quiz = new Quiz();
    quiz.deserialize(quizData, 0);
    quizzes.push(quiz);
  }

  // Create course
  const courseId = generateCourseId();
  const course = new Course(
    courseId,
    creator,
    title,
    description,
    imageHash,
    category as CourseCategory,
    level as CourseLevel,
    price,
    modules,
    0, // totalDuration - can be calculated
    [], // prerequisites
    certificateTemplateHash,
    Context.timestamp(),
    0, // totalEnrollments
    u256.Zero, // totalRevenue
    0, // averageRating
    0, // completionRate
  );

  saveCourse(course);

  // Save quizzes separately
  for (let i: u32 = 0; i < quizzesLength; i++) {
    saveQuiz(courseId, u8(i), quizzes[i]);
  }

  // Indexing
  addToCreatorIndex(creator.toString(), courseId);
  addToCategoryIndex(category, courseId);

  generateEvent('CourseCreated:' + courseId.toString() + ':' + creator.toString());

  return u64ToBytes(courseId);
}

/**
 * Enroll in a course
 * @param bs - Serialized arguments (courseId: u64, startImmediately: bool)
 * @returns enrollmentId (serialized as bytes)
 */
export function enrollInCourse(bs: StaticArray<u8>): StaticArray<u8> {
  // Step 1: Deserialize parameters
  const args = new Args(bs);
  const courseId = args.nextU64().unwrap();
  const startImmediately = args.nextBool().unwrap();

  // Step 2: Get student
  const student = Context.caller();

  // Step 3: Get course
  const course = getCourse(courseId);

  // Step 4: Create enrollment
  const enrollmentId = generateEnrollmentId();
  generateEvent('DEBUG_ENROLL_ID_GENERATED:' + enrollmentId.toString());

  const enrollment = new Enrollment(
    enrollmentId,
    student,
    courseId,
    0,
    [],
    [],
    [],
    Context.timestamp(),
    Context.timestamp(),
    0,
    0,
    [],
    [],
    EnrollmentStatus.Active,
    0,
    true,
  );

  // Step 5: Save enrollment
  saveEnrollment(enrollment);

  // Verify enrollment was saved
  const storageKey = 'ENROLLMENT:' + enrollmentId.toString();
  const wasStored = Storage.has(stringToBytes(storageKey));
  generateEvent('DEBUG_ENROLLMENT_SAVED:' + storageKey + ':exists=' + (wasStored ? 'true' : 'false'));

  // Step 6: Update course stats
  course.totalEnrollments++;
  course.totalRevenue = u256.add(course.totalRevenue, course.price);
  saveCourse(course);

  // Step 7: Add to student index and course enrollments index
  addToStudentIndex(student.toString(), enrollmentId);
  addToCourseEnrollmentsIndex(courseId, enrollmentId);

  // Step 8: Emit event
  generateEvent(
    'Enrolled:' +
      enrollmentId.toString() +
      ':' +
      student.toString() +
      ':' +
      courseId.toString(),
  );

  // Step 9: Return enrollment ID
  return u64ToBytes(enrollmentId);
}

// ==========================================
// QUIZ & PROGRESSION
// ==========================================

/**
 * Submit quiz answers for a module
 * @param bs - Serialized arguments (enrollmentId: u64, moduleId: u8, answersData: bytes)
 * @returns score (0-100)
 */
export function submitQuiz(bs: StaticArray<u8>): u8 {
  // Deserialize main parameters
  const args = new Args(bs);
  const enrollmentId = args.nextU64().unwrap();
  const moduleId = args.nextU8().unwrap();
  const answersDataBytes = args.nextBytes().unwrap();

  const enrollment = getEnrollment(enrollmentId);
  const course = getCourse(enrollment.courseId);

  assert(enrollment.status == EnrollmentStatus.Active, 'Enrollment not active');
  assert(moduleId <= enrollment.currentModuleIndex, 'Module not unlocked yet');
  assert(!arrayContains(enrollment.modulesCompleted, moduleId), 'Module already completed');
  assert(moduleId < u8(course.modules.length), 'Module does not exist in course');

  const module = course.modules[moduleId];

  // Load quiz separately (avoiding deep nesting deserialization)
  const quiz = getQuiz(enrollment.courseId, moduleId);

  // Deserialize student answers
  const answersArgs = new Args(answersDataBytes);
  const answersCount = answersArgs.nextU32().unwrap();
  const studentAnswers: u8[] = [];
  for (let i: u32 = 0; i < answersCount; i++) {
    studentAnswers.push(answersArgs.nextU8().unwrap());
  }

  // Grade the quiz
  let pointsEarned: u8 = 0;
  const totalPoints = quiz.getTotalPoints();

  for (let i: i32 = 0; i < i32(quiz.questions.length) && i < i32(studentAnswers.length); i++) {
    const question = quiz.questions[i];
    const studentAnswer = studentAnswers[i];
    if (studentAnswer == question.correctAnswerIndex) {
      pointsEarned += question.points;
    }
  }

  // Calculate percentage score
  let percentageScore: u8 = 0;
  if (totalPoints > 0) {
    percentageScore = u8((u32(pointsEarned) * 100) / u32(totalPoints));
  }

  // Update enrollment
  enrollment.setQuizScore(moduleId, percentageScore);
  enrollment.lastActivityAt = Context.timestamp();

  // Check if passed
  if (percentageScore >= module.requiredScore) {
    enrollment.modulesCompleted.push(moduleId);

    generateEvent(
      'ModuleCompleted:' +
        enrollmentId.toString() +
        ':' +
        moduleId.toString() +
        ':' +
        percentageScore.toString(),
    );

    // Check if all modules completed
    if (u32(enrollment.modulesCompleted.length) == u32(course.modules.length)) {
      completeEnrollment(enrollmentId);
    }
  } else {
    generateEvent(
      'QuizFailed:' +
        enrollmentId.toString() +
        ':' +
        moduleId.toString() +
        ':' +
        percentageScore.toString(),
    );
  }

  saveEnrollment(enrollment);
  incrementQuizAttempts(enrollmentId, moduleId);

  return percentageScore;
}

/**
 * Manually complete a course (alternative to automatic quiz-based completion)
 * @param bs - Serialized arguments (enrollmentId: u64)
 */
export function completeCourseManually(bs: StaticArray<u8>): void {
  const args = new Args(bs);
  const enrollmentId = args.nextU64().unwrap();

  const caller = Context.caller();
  const enrollment = getEnrollment(enrollmentId);

  // Verify caller is the student
  assert(enrollment.student.toString() == caller.toString(), 'Only student can complete their course');

  // Verify enrollment is active
  assert(enrollment.status == EnrollmentStatus.Active, 'Enrollment must be active');

  // Complete the enrollment (mints certificate)
  completeEnrollment(enrollmentId);
}

// ==========================================
// AUTONOMOUS FUNCTIONS
// ==========================================

/**
 * Unlock next module (called automatically by deferred call)
 * @param bs - Serialized arguments (enrollmentId: u64)
 */
export function unlockNextModule(bs: StaticArray<u8>): void {
  // assert(Context.isAutonomous(), 'Can only be called autonomously');

  const args = new Args(bs);
  const enrollmentId = args.nextU64().unwrap();

  const enrollment = getEnrollment(enrollmentId);

  if (enrollment.status != EnrollmentStatus.Active) return;

  const course = getCourse(enrollment.courseId);
  const nextIndex = enrollment.currentModuleIndex + 1;

  if (nextIndex >= (course.modules.length as u8)) return; // No more modules

  // Unlock module
  enrollment.currentModuleIndex = nextIndex;
  const nextModule = course.modules[nextIndex];
  enrollment.nextUnlockAt = Context.timestamp() + daysToMilliseconds(nextModule.unlockDelay);

  saveEnrollment(enrollment);

  generateEvent(
    'ModuleUnlocked:' + enrollmentId.toString() + ':' + nextIndex.toString(),
  );
}

/**
 * Send inactivity reminder (called automatically)
 * @param bs - Serialized arguments (enrollmentId: u64)
 */
export function sendInactivityReminder(bs: StaticArray<u8>): void {
  // assert(Context.isAutonomous(), 'Can only be called autonomously');

  const args = new Args(bs);
  const enrollmentId = args.nextU64().unwrap();

  const enrollment = getEnrollment(enrollmentId);

  if (enrollment.status != EnrollmentStatus.Active) return;

  const daysSinceActivity =
    (Context.timestamp() - enrollment.lastActivityAt) / ONE_DAY;

  if (daysSinceActivity >= INACTIVITY_REMINDER_DAYS) {
    generateEvent(
      'InactivityReminder:' +
        enrollmentId.toString() +
        ':' +
        enrollment.student.toString(),
    );

    // Re-schedule next reminder
    scheduleInactivityReminder(enrollmentId);
  }
}

/**
 * Check refund eligibility (called automatically)
 * @param bs - Serialized arguments (enrollmentId: u64)
 */
export function checkRefundEligibility(bs: StaticArray<u8>): void {
  // assert(Context.isAutonomous(), 'Can only be called autonomously');

  const args = new Args(bs);
  const enrollmentId = args.nextU64().unwrap();

  const enrollment = getEnrollment(enrollmentId);

  const daysSinceEnrollment =
    (Context.timestamp() - enrollment.enrolledAt) / ONE_DAY;

  if (daysSinceEnrollment >= REFUND_WINDOW_DAYS) {
    enrollment.refundEligible = false;
    saveEnrollment(enrollment);

    generateEvent('RefundWindowClosed:' + enrollmentId.toString());
  }
}

// ==========================================
// CERTIFICATE & COMPLETION
// ==========================================

/**
 * Complete enrollment and mint certificate
 * @param enrollmentId - ID of the enrollment
 */
function completeEnrollment(enrollmentId: u64): void {
  const enrollment = getEnrollment(enrollmentId);
  enrollment.status = EnrollmentStatus.Completed;
  enrollment.completedAt = Context.timestamp();
  enrollment.certificateTokenId = 0; // No certificate NFT - completion tracked via status

  saveEnrollment(enrollment);

  // Add to completed courses index for easy lookup
  addToCompletedCoursesIndex(enrollment.student.toString(), enrollment.courseId);

  generateEvent(
    'CourseCompleted:' +
      enrollmentId.toString() +
      ':' +
      enrollment.student.toString(),
  );
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Schedule module unlocks
 * @param enrollmentId - ID of the enrollment
 * @param modules - Array of modules
 */
function scheduleModuleUnlocks(enrollmentId: u64, modules: Module[]): void {
  // For hackathon demo, we'll simplify this
  // In production, this would use deferred calls
  const enrollment = getEnrollment(enrollmentId);

  for (let i: u32 = 1; i < u32(modules.length); i++) {
    const delay = daysToMilliseconds(modules[i - 1].unlockDelay);
    enrollment.unlockSchedule.push(Context.timestamp() + delay);
  }

  saveEnrollment(enrollment);
}

/**
 * Schedule inactivity reminder
 * @param enrollmentId - ID of the enrollment
 */
function scheduleInactivityReminder(enrollmentId: u64): void {
  // In production, this would create a deferred call
  // For hackathon, we'll skip the actual scheduling
}

/**
 * Schedule refund check
 * @param enrollmentId - ID of the enrollment
 */
function scheduleRefundCheck(enrollmentId: u64): void {
  // In production, this would create a deferred call
  // For hackathon, we'll skip the actual scheduling
}

/**
 * Check if student has completed a course
 * @param student - Student address
 * @param courseId - Course ID
 * @returns true if completed
 */
function hasCompletedCourse(student: string, courseId: u64): boolean {
  const enrollmentIds = getStudentEnrollments(student);

  for (let i: u32 = 0; i < u32(enrollmentIds.length); i++) {
    const enrollment = getEnrollment(enrollmentIds[i]);
    if (
      enrollment.courseId == courseId &&
      enrollment.status == EnrollmentStatus.Completed
    ) {
      return true;
    }
  }

  return false;
}

// ==========================================
// QUERY FUNCTIONS (Read-only)
// ==========================================

/**
 * Get course information
 * @param bs - Serialized arguments (courseId: u64)
 * @returns Serialized course data
 */
export function getCourseInfo(bs: StaticArray<u8>): StaticArray<u8> {
  const args = new Args(bs);
  const courseId = args.nextU64().unwrap();

  const course = getCourse(courseId);
  return course.serialize();
}

/**
 * Get enrollment information
 * @param bs - Serialized arguments (enrollmentId: u64)
 * @returns Serialized enrollment data
 */
export function getEnrollmentInfo(bs: StaticArray<u8>): StaticArray<u8> {
  const args = new Args(bs);
  const enrollmentId = args.nextU64().unwrap();

  const enrollment = getEnrollment(enrollmentId);
  return enrollment.serialize();
}

/**
 * Get all enrollments for a student
 * @param bs - Serialized arguments (student: string)
 * @returns Serialized array of enrollment IDs
 */
export function getStudentCourses(bs: StaticArray<u8>): StaticArray<u8> {
  const args = new Args(bs);
  const student = args.nextString().unwrap();

  const enrollmentIds = getStudentEnrollments(student);

  const result = new Args();
  result.add(u32(enrollmentIds.length));
  for (let i: u32 = 0; i < u32(enrollmentIds.length); i++) {
    result.add(enrollmentIds[i]);
  }

  return result.serialize();
}

/**
 * Get all completed courses for a student
 * @param bs - Serialized arguments (student: string)
 * @returns Serialized array of completed course IDs
 */
export function getStudentCompletedCourses(bs: StaticArray<u8>): StaticArray<u8> {
  const args = new Args(bs);
  const student = args.nextString().unwrap();

  const courseIds = getCompletedCourses(student);

  const result = new Args();
  result.add(u32(courseIds.length));
  for (let i: u32 = 0; i < u32(courseIds.length); i++) {
    result.add(courseIds[i]);
  }

  return result.serialize();
}

/**
 * Get all courses created by a creator
 * @param bs - Serialized arguments (creator: string)
 * @returns Serialized array of course IDs
 */
export function getCreatorCourses(bs: StaticArray<u8>): StaticArray<u8> {
  const args = new Args(bs);
  const creator = args.nextString().unwrap();

  const courseIds = getCreatorIndex(creator);

  const result = new Args();
  result.add(u32(courseIds.length));
  for (let i: u32 = 0; i < u32(courseIds.length); i++) {
    result.add(courseIds[i]);
  }

  return result.serialize();
}

/**
 * Get all courses in a category
 * @param bs - Serialized arguments (category: u8)
 * @returns Serialized array of course IDs
 */
export function getCoursesByCategory(bs: StaticArray<u8>): StaticArray<u8> {
  const args = new Args(bs);
  const category = args.nextU8().unwrap();

  const courseIds = getCategoryIndex(category);

  const result = new Args();
  result.add(u32(courseIds.length));
  for (let i: u32 = 0; i < u32(courseIds.length); i++) {
    result.add(courseIds[i]);
  }

  return result.serialize();
}

/**
 * Get the number of students enrolled in a course
 * @param bs - Serialized arguments (courseId: u64)
 * @returns Number of enrollments (u64)
 */
export function getCourseStudentCount(bs: StaticArray<u8>): StaticArray<u8> {
  const args = new Args(bs);
  const courseId = args.nextU64().unwrap();

  const count = getCourseEnrollmentsCount(courseId);
  return u64ToBytes(count);
}

// ==========================================
// REFUND MANAGEMENT
// ==========================================

/**
 * Request a refund for an enrollment
 * @param bs - Serialized arguments (enrollmentId: u64)
 */
export function requestRefund(bs: StaticArray<u8>): void {
  const args = new Args(bs);
  const enrollmentId = args.nextU64().unwrap();

  const caller = Context.caller();
  const enrollment = getEnrollment(enrollmentId);

  // Verify caller is the student
  assert(enrollment.student.toString() == caller.toString(), 'Only student can request refund');

  // Check if refund eligible
  assert(enrollment.refundEligible, 'Refund window has closed');
  assert(enrollment.status == EnrollmentStatus.Active, 'Enrollment is not active');

  // Check time window (7 days)
  const daysSinceEnrollment = (Context.timestamp() - enrollment.enrolledAt) / ONE_DAY;
  assert(daysSinceEnrollment <= REFUND_WINDOW_DAYS, 'Refund window expired');

  // Check completion percentage (must be < 20%)
  const course = getCourse(enrollment.courseId);
  const completionPercentage = enrollment.getCompletionPercentage(course.modules.length as u8);
  assert(completionPercentage < REFUND_MAX_COMPLETION, 'Too much progress made for refund');

  // Calculate refund amount (full course price, platform fee not refunded)
  const priceAsU64 = course.price.toU64();

  // Process refund to student
  transferCoins(caller, priceAsU64);

  // Update enrollment status
  enrollment.status = EnrollmentStatus.Refunded;
  enrollment.refundEligible = false;
  saveEnrollment(enrollment);

  // Update course stats
  if (course.totalEnrollments > 0) {
    course.totalEnrollments--;
  }
  const priceAsU256 = u256.fromU64(priceAsU64);
  if (course.totalRevenue >= priceAsU256) {
    course.totalRevenue = u256.sub(course.totalRevenue, priceAsU256);
  }
  saveCourse(course);

  generateEvent('RefundProcessed:' + enrollmentId.toString() + ':' + caller.toString());
}

// ==========================================
// DEBUG FUNCTIONS
// ==========================================

/**
 * Check if an enrollment exists in storage (debug function)
 * @param bs - Serialized arguments (enrollmentId: u64)
 * @returns Boolean indicating if the key exists
 */
export function debugEnrollmentExists(bs: StaticArray<u8>): StaticArray<u8> {
  const args = new Args(bs);
  const enrollmentId = args.nextU64().unwrap();

  const key = 'ENROLLMENT:' + enrollmentId.toString();
  const exists = Storage.has(stringToBytes(key));

  const result = new Args();
  result.add(exists);
  return result.serialize();
}

/**
 * Get raw enrollment data without deserialization (debug function)
 * @param bs - Serialized arguments (enrollmentId: u64)
 * @returns Raw serialized enrollment data
 */
export function debugGetRawEnrollmentData(bs: StaticArray<u8>): StaticArray<u8> {
  const args = new Args(bs);
  const enrollmentId = args.nextU64().unwrap();

  const key = 'ENROLLMENT:' + enrollmentId.toString();
  if (!Storage.has(stringToBytes(key))) {
    // Return empty if doesn't exist
    return new Args().serialize();
  }

  const data = Storage.get(stringToBytes(key));

  // Return the raw data with length prefix for debugging
  const result = new Args();
  result.add(u32(data.length));
  result.add(data);
  return result.serialize();
}

/**
 * List all enrollment keys in storage (debug function)
 * @param _bs - Empty arguments (unused)
 * @returns List of enrollment IDs found in storage
 */
export function debugListEnrollmentKeys(_bs: StaticArray<u8>): StaticArray<u8> {
  const result = new Args();
  const foundIds: u64[] = [];

  // Check enrollmentIds from 1 to 100 (reasonable range for testing)
  for (let id: u64 = 1; id <= 100; id++) {
    const key = 'ENROLLMENT:' + id.toString();
    if (Storage.has(stringToBytes(key))) {
      foundIds.push(id);
    }
  }

  // Also check with lowercase prefix (in case of historical mismatch)
  for (let id: u64 = 1; id <= 100; id++) {
    const key = 'enrollment:' + id.toString();
    if (Storage.has(stringToBytes(key))) {
      generateEvent('FOUND_LOWERCASE_KEY:' + key);
    }
  }

  // Return the list of found IDs
  result.add(u32(foundIds.length));
  for (let i: u32 = 0; i < u32(foundIds.length); i++) {
    result.add(foundIds[i]);
  }

  return result.serialize();
}

/**
 * Get current enrollment counter value (debug function)
 * @param _bs - Empty arguments (unused)
 * @returns Current counter value
 */
export function debugGetEnrollmentCounter(_bs: StaticArray<u8>): StaticArray<u8> {
  const counterKey = stringToBytes(ENROLLMENT_COUNTER_KEY);

  if (!Storage.has(counterKey)) {
    return u64ToBytes(0);
  }

  const data = Storage.get(counterKey);
  return data;
}
