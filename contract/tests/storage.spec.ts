import {
  buildCourseKey,
  buildEnrollmentKey,
  buildCertificateKey,
  buildQuizAttemptsKey,
} from '../assembly/storage/storage';

import {
  COURSE_KEY_PREFIX,
  ENROLLMENT_KEY_PREFIX,
  CERTIFICATE_KEY_PREFIX,
  QUIZ_ATTEMPTS_PREFIX,
  CREATOR_INDEX_PREFIX,
  CATEGORY_INDEX_PREFIX,
  STUDENT_INDEX_PREFIX,
} from '../assembly/helpers/constants';

describe('Storage Key Builders', () => {

  it('should build correct course key', () => {
    const courseId: u64 = 1;
    const key = buildCourseKey(courseId);
    expect(key).toBe(COURSE_KEY_PREFIX + '1');

    const courseId2: u64 = 12345;
    const key2 = buildCourseKey(courseId2);
    expect(key2).toBe(COURSE_KEY_PREFIX + '12345');
  });

  it('should build correct enrollment key', () => {
    const enrollmentId: u64 = 1;
    const key = buildEnrollmentKey(enrollmentId);
    expect(key).toBe(ENROLLMENT_KEY_PREFIX + '1');

    const enrollmentId2: u64 = 99999;
    const key2 = buildEnrollmentKey(enrollmentId2);
    expect(key2).toBe(ENROLLMENT_KEY_PREFIX + '99999');
  });

  it('should build correct certificate key', () => {
    const tokenId: u64 = 1;
    const key = buildCertificateKey(tokenId);
    expect(key).toBe(CERTIFICATE_KEY_PREFIX + '1');

    const tokenId2: u64 = 777;
    const key2 = buildCertificateKey(tokenId2);
    expect(key2).toBe(CERTIFICATE_KEY_PREFIX + '777');
  });

  it('should build correct quiz attempts key', () => {
    const enrollmentId: u64 = 1;
    const moduleId: u8 = 0;
    const key = buildQuizAttemptsKey(enrollmentId, moduleId);
    expect(key).toBe(QUIZ_ATTEMPTS_PREFIX + '1:0');

    const enrollmentId2: u64 = 100;
    const moduleId2: u8 = 5;
    const key2 = buildQuizAttemptsKey(enrollmentId2, moduleId2);
    expect(key2).toBe(QUIZ_ATTEMPTS_PREFIX + '100:5');
  });

  it('should create unique keys for different IDs', () => {
    const key1 = buildCourseKey(1);
    const key2 = buildCourseKey(2);
    expect(key1).not.toBe(key2);

    const key3 = buildEnrollmentKey(1);
    const key4 = buildEnrollmentKey(1);
    expect(key3).toBe(key4); // Same ID = same key
  });

  it('should have correct key prefixes', () => {
    expect(COURSE_KEY_PREFIX).toBe('COURSE:');
    expect(ENROLLMENT_KEY_PREFIX).toBe('ENROLLMENT:');
    expect(CERTIFICATE_KEY_PREFIX).toBe('CERTIFICATE:');
    expect(QUIZ_ATTEMPTS_PREFIX).toBe('QUIZ_ATTEMPTS:');
    expect(CREATOR_INDEX_PREFIX).toBe('CREATOR_INDEX:');
    expect(CATEGORY_INDEX_PREFIX).toBe('CATEGORY_INDEX:');
    expect(STUDENT_INDEX_PREFIX).toBe('STUDENT_INDEX:');
  });
});
