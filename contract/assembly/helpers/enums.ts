// Course categories
export enum CourseCategory {
  SmartContracts = 0,
  DeFi = 1,
  NFT = 2,
  Security = 3,
  Frontend = 4,
  Backend = 5,
  GameDev = 6,
  Other = 7,
}

// Course difficulty levels
export enum CourseLevel {
  Beginner = 0,
  Intermediate = 1,
  Advanced = 2,
  Expert = 3,
}

// Content types for modules
export enum ContentType {
  Video = 0,
  Text = 1,
  Interactive = 2,
  LiveCoding = 3,
}

// Question types for quizzes
export enum QuestionType {
  MultipleChoice = 0,
  TrueFalse = 1,
  CodeSubmission = 2,
}

// Enrollment status
export enum EnrollmentStatus {
  Active = 0,
  Paused = 1,
  Completed = 2,
  Dropped = 3,
  Refunded = 4,
}

// Certificate ranks
export enum CertificateRank {
  Pass = 0,      // 60-74%
  Merit = 1,     // 75-89%
  Distinction = 2, // 90-100%
}

// Badge rarity
export enum BadgeRarity {
  Common = 0,
  Rare = 1,
  Epic = 2,
  Legendary = 3,
}
