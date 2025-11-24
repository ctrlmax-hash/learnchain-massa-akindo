import { Storage } from '@massalabs/massa-as-sdk';
import { Args, bytesToU64, u64ToBytes, stringToBytes, bytesToString } from '@massalabs/as-types';
import { Course } from '../structs/Course';
import { Enrollment } from '../structs/Enrollment';
import { Quiz } from '../structs/Quiz';
import {
  COURSE_KEY_PREFIX,
  ENROLLMENT_KEY_PREFIX,
  QUIZ_KEY_PREFIX,
  CREATOR_INDEX_PREFIX,
  CATEGORY_INDEX_PREFIX,
  STUDENT_INDEX_PREFIX,
  QUIZ_ATTEMPTS_PREFIX,
  COURSE_ENROLLMENTS_PREFIX,
  COMPLETED_COURSES_PREFIX,
  COURSE_COUNTER_KEY,
  ENROLLMENT_COUNTER_KEY,
} from '../helpers/constants';

// ==========================================
// COURSE STORAGE
// ==========================================

export function buildCourseKey(courseId: u64): string {
  return COURSE_KEY_PREFIX + courseId.toString();
}

export function getCourse(courseId: u64): Course {
  const key = buildCourseKey(courseId);
  assert(Storage.has(stringToBytes(key)), 'Course not found');
  const data = Storage.get(stringToBytes(key));
  const course = new Course();
  course.deserialize(data, 0);
  return course;
}

export function saveCourse(course: Course): void {
  const key = buildCourseKey(course.courseId);
  Storage.set(stringToBytes(key), course.serialize());
}

export function deleteCourse(courseId: u64): void {
  const key = buildCourseKey(courseId);
  Storage.del(stringToBytes(key));
}

export function generateCourseId(): u64 {
  let counter: u64 = 0;
  const keyBytes = stringToBytes(COURSE_COUNTER_KEY);
  if (Storage.has(keyBytes)) {
    counter = bytesToU64(Storage.get(keyBytes));
  }
  counter++;
  Storage.set(keyBytes, u64ToBytes(counter));
  return counter;
}

// ==========================================
// ENROLLMENT STORAGE
// ==========================================

export function buildEnrollmentKey(enrollmentId: u64): string {
  return ENROLLMENT_KEY_PREFIX + enrollmentId.toString();
}

export function getEnrollment(enrollmentId: u64): Enrollment {
  const key = buildEnrollmentKey(enrollmentId);
  assert(Storage.has(stringToBytes(key)), 'Enrollment not found');
  const data = Storage.get(stringToBytes(key));
  const enrollment = new Enrollment();
  enrollment.deserialize(data, 0);
  return enrollment;
}

export function saveEnrollment(enrollment: Enrollment): void {
  const key = buildEnrollmentKey(enrollment.enrollmentId);
  Storage.set(stringToBytes(key), enrollment.serialize());
}

export function deleteEnrollment(enrollmentId: u64): void {
  const key = buildEnrollmentKey(enrollmentId);
  Storage.del(stringToBytes(key));
}

export function generateEnrollmentId(): u64 {
  let counter: u64 = 0;
  const keyBytes = stringToBytes(ENROLLMENT_COUNTER_KEY);
  if (Storage.has(keyBytes)) {
    counter = bytesToU64(Storage.get(keyBytes));
  }
  counter++;
  Storage.set(keyBytes, u64ToBytes(counter));
  return counter;
}

// ==========================================
// QUIZ ATTEMPTS TRACKING
// ==========================================

export function buildQuizAttemptsKey(enrollmentId: u64, moduleId: u8): string {
  return QUIZ_ATTEMPTS_PREFIX + enrollmentId.toString() + ':' + moduleId.toString();
}

export function getQuizAttempts(enrollmentId: u64, moduleId: u8): u8 {
  const key = buildQuizAttemptsKey(enrollmentId, moduleId);
  const keyBytes = stringToBytes(key);
  if (!Storage.has(keyBytes)) return 0;
  const data = Storage.get(keyBytes);
  return data[0]; // First byte is the count
}

export function incrementQuizAttempts(enrollmentId: u64, moduleId: u8): void {
  const key = buildQuizAttemptsKey(enrollmentId, moduleId);
  const currentAttempts = getQuizAttempts(enrollmentId, moduleId);
  const newAttempts = currentAttempts + 1;
  const data = new StaticArray<u8>(1);
  data[0] = newAttempts;
  Storage.set(stringToBytes(key), data);
}

// ==========================================
// QUIZ STORAGE (SEPARATE FROM MODULES)
// ==========================================

export function buildQuizKey(courseId: u64, moduleId: u8): string {
  return QUIZ_KEY_PREFIX + courseId.toString() + ':' + moduleId.toString();
}

export function getQuiz(courseId: u64, moduleId: u8): Quiz {
  const key = buildQuizKey(courseId, moduleId);
  assert(Storage.has(stringToBytes(key)), 'Quiz not found');
  const data = Storage.get(stringToBytes(key));
  const quiz = new Quiz();
  quiz.deserialize(data, 0);
  return quiz;
}

export function saveQuiz(courseId: u64, moduleId: u8, quiz: Quiz): void {
  const key = buildQuizKey(courseId, moduleId);
  Storage.set(stringToBytes(key), quiz.serialize());
}

export function hasQuiz(courseId: u64, moduleId: u8): bool {
  const key = buildQuizKey(courseId, moduleId);
  return Storage.has(stringToBytes(key));
}

// ==========================================
// INDEXING FOR QUERIES
// ==========================================

export function addToCreatorIndex(creator: string, courseId: u64): void {
  const key = CREATOR_INDEX_PREFIX + creator;
  const keyBytes = stringToBytes(key);
  let courseIds: u64[] = [];

  if (Storage.has(keyBytes)) {
    const data = Storage.get(keyBytes);
    const args = new Args(data);
    const length = args.nextU32().unwrap();
    for (let i: u32 = 0; i < length; i++) {
      courseIds.push(args.nextU64().unwrap());
    }
  }

  courseIds.push(courseId);

  const newArgs = new Args();
  newArgs.add(u32(courseIds.length));
  for (let i: u32 = 0; i < u32(courseIds.length); i++) {
    newArgs.add(courseIds[i]);
  }
  Storage.set(keyBytes, newArgs.serialize());
}

export function addToCategoryIndex(category: u8, courseId: u64): void {
  const key = CATEGORY_INDEX_PREFIX + category.toString();
  const keyBytes = stringToBytes(key);
  let courseIds: u64[] = [];

  if (Storage.has(keyBytes)) {
    const data = Storage.get(keyBytes);
    const args = new Args(data);
    const length = args.nextU32().unwrap();
    for (let i: u32 = 0; i < length; i++) {
      courseIds.push(args.nextU64().unwrap());
    }
  }

  courseIds.push(courseId);

  const newArgs = new Args();
  newArgs.add(u32(courseIds.length));
  for (let i: u32 = 0; i < u32(courseIds.length); i++) {
    newArgs.add(courseIds[i]);
  }
  Storage.set(keyBytes, newArgs.serialize());
}

export function addToStudentIndex(student: string, enrollmentId: u64): void {
  const key = STUDENT_INDEX_PREFIX + student;
  const keyBytes = stringToBytes(key);
  let enrollmentIds: u64[] = [];

  if (Storage.has(keyBytes)) {
    const data = Storage.get(keyBytes);
    const args = new Args(data);
    const length = args.nextU32().unwrap();
    for (let i: u32 = 0; i < length; i++) {
      enrollmentIds.push(args.nextU64().unwrap());
    }
  }

  enrollmentIds.push(enrollmentId);

  const newArgs = new Args();
  newArgs.add(u32(enrollmentIds.length));
  for (let i: u32 = 0; i < u32(enrollmentIds.length); i++) {
    newArgs.add(enrollmentIds[i]);
  }
  Storage.set(keyBytes, newArgs.serialize());
}

export function getStudentEnrollments(student: string): u64[] {
  const key = STUDENT_INDEX_PREFIX + student;
  const keyBytes = stringToBytes(key);
  if (!Storage.has(keyBytes)) return [];

  const data = Storage.get(keyBytes);
  const args = new Args(data);
  const length = args.nextU32().unwrap();

  const enrollmentIds: u64[] = [];
  for (let i: u32 = 0; i < length; i++) {
    enrollmentIds.push(args.nextU64().unwrap());
  }

  return enrollmentIds;
}

export function getCreatorIndex(creator: string): u64[] {
  const key = CREATOR_INDEX_PREFIX + creator;
  const keyBytes = stringToBytes(key);
  if (!Storage.has(keyBytes)) return [];

  const data = Storage.get(keyBytes);
  const args = new Args(data);
  const length = args.nextU32().unwrap();

  const courseIds: u64[] = [];
  for (let i: u32 = 0; i < length; i++) {
    courseIds.push(args.nextU64().unwrap());
  }

  return courseIds;
}

export function getCategoryIndex(category: u8): u64[] {
  const key = CATEGORY_INDEX_PREFIX + category.toString();
  const keyBytes = stringToBytes(key);
  if (!Storage.has(keyBytes)) return [];

  const data = Storage.get(keyBytes);
  const args = new Args(data);
  const length = args.nextU32().unwrap();

  const courseIds: u64[] = [];
  for (let i: u32 = 0; i < length; i++) {
    courseIds.push(args.nextU64().unwrap());
  }

  return courseIds;
}

// ==========================================
// COURSE ENROLLMENTS INDEX
// ==========================================

export function addToCourseEnrollmentsIndex(courseId: u64, enrollmentId: u64): void {
  const key = COURSE_ENROLLMENTS_PREFIX + courseId.toString();
  const keyBytes = stringToBytes(key);
  let enrollmentIds: u64[] = [];

  if (Storage.has(keyBytes)) {
    const data = Storage.get(keyBytes);
    const args = new Args(data);
    const length = args.nextU32().unwrap();
    for (let i: u32 = 0; i < length; i++) {
      enrollmentIds.push(args.nextU64().unwrap());
    }
  }

  enrollmentIds.push(enrollmentId);

  const newArgs = new Args();
  newArgs.add(u32(enrollmentIds.length));
  for (let i: u32 = 0; i < u32(enrollmentIds.length); i++) {
    newArgs.add(enrollmentIds[i]);
  }
  Storage.set(keyBytes, newArgs.serialize());
}

export function getCourseEnrollmentsCount(courseId: u64): u64 {
  const key = COURSE_ENROLLMENTS_PREFIX + courseId.toString();
  const keyBytes = stringToBytes(key);
  if (!Storage.has(keyBytes)) return 0;

  const data = Storage.get(keyBytes);
  const args = new Args(data);
  const length = args.nextU32().unwrap();

  return u64(length);
}

// ==========================================
// COMPLETED COURSES INDEX
// ==========================================

export function addToCompletedCoursesIndex(student: string, courseId: u64): void {
  const key = COMPLETED_COURSES_PREFIX + student;
  const keyBytes = stringToBytes(key);
  let courseIds: u64[] = [];

  if (Storage.has(keyBytes)) {
    const data = Storage.get(keyBytes);
    const args = new Args(data);
    const length = args.nextU32().unwrap();
    for (let i: u32 = 0; i < length; i++) {
      courseIds.push(args.nextU64().unwrap());
    }
  }

  // Check if course is already in the list
  for (let i: u32 = 0; i < u32(courseIds.length); i++) {
    if (courseIds[i] == courseId) {
      return; // Already completed, don't add again
    }
  }

  courseIds.push(courseId);

  const newArgs = new Args();
  newArgs.add(u32(courseIds.length));
  for (let i: u32 = 0; i < u32(courseIds.length); i++) {
    newArgs.add(courseIds[i]);
  }
  Storage.set(keyBytes, newArgs.serialize());
}

export function getCompletedCourses(student: string): u64[] {
  const key = COMPLETED_COURSES_PREFIX + student;
  const keyBytes = stringToBytes(key);
  if (!Storage.has(keyBytes)) return [];

  const data = Storage.get(keyBytes);
  const args = new Args(data);
  const length = args.nextU32().unwrap();

  const courseIds: u64[] = [];
  for (let i: u32 = 0; i < length; i++) {
    courseIds.push(args.nextU64().unwrap());
  }

  return courseIds;
}

export function hasCompletedCourse(student: string, courseId: u64): bool {
  const completedCourses = getCompletedCourses(student);
  for (let i: u32 = 0; i < u32(completedCourses.length); i++) {
    if (completedCourses[i] == courseId) {
      return true;
    }
  }
  return false;
}
