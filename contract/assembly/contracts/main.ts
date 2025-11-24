// LearnChain - Main Entry Point
// This file re-exports all public functions from LearnChain contract

export {
  // Contract Initialization
  constructor,

  // Course Management
  createCourse,

  // Enrollment
  enrollInCourse,

  // Quiz & Progression
  submitQuiz,
  completeCourseManually,

  // Autonomous Functions (ASCs)
  unlockNextModule,
  sendInactivityReminder,
  checkRefundEligibility,

  // Query Functions (Read-only)
  getCourseInfo,
  getEnrollmentInfo,
  getStudentCourses,
  getStudentCompletedCourses,
  getCreatorCourses,
  getCoursesByCategory,
  getCourseStudentCount,

  // Refund Management
  requestRefund,

  // Debug Functions
  debugEnrollmentExists,
  debugGetRawEnrollmentData,
  debugListEnrollmentKeys,
  debugGetEnrollmentCounter,
} from './LearnChain';
