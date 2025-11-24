import { Course } from '../assembly/structs/Course';
import { Module } from '../assembly/structs/Module';
import { Quiz } from '../assembly/structs/Quiz';
import { Question } from '../assembly/structs/Question';
import { Enrollment } from '../assembly/structs/Enrollment';
import { Certificate } from '../assembly/structs/Certificate';
import { Badge } from '../assembly/structs/Badge';
import { Address } from '@massalabs/massa-as-sdk';
import { u256 } from 'as-bignum/assembly/integer/u256';
import { CourseCategory, CourseLevel, ContentType, EnrollmentStatus, CertificateRank, BadgeRarity } from '../assembly/helpers/enums';

describe('Struct Serialization Tests', () => {

  it('should serialize and deserialize Question', () => {
    const question = new Question(
      'What is 2+2?',
      ['3', '4', '5'],
      'hash-of-4',
      10
    );

    const serialized = question.serialize();
    const deserialized = new Question();
    deserialized.deserialize(serialized, 0);

    expect(deserialized.questionText).toBe(question.questionText);
    expect(deserialized.options.length).toBe(question.options.length);
    expect(deserialized.answerHash).toBe(question.answerHash);
    expect(deserialized.points).toBe(question.points);
  });

  it('should serialize and deserialize Quiz', () => {
    const question1 = new Question('Q1', ['A', 'B'], 'hash1', 5);
    const question2 = new Question('Q2', ['C', 'D'], 'hash2', 5);

    const quiz = new Quiz(
      [question1, question2],
      60,
      15,
      3
    );

    const serialized = quiz.serialize();
    const deserialized = new Quiz();
    deserialized.deserialize(serialized, 0);

    expect(deserialized.questions.length).toBe(2);
    expect(deserialized.passingScore).toBe(60);
    expect(deserialized.timeLimit).toBe(15);
    expect(deserialized.maxAttempts).toBe(3);
  });

  it('should serialize and deserialize Module', () => {
    const quiz = new Quiz([], 60, 10, 3);
    const module = new Module(
      0,
      'Introduction',
      'Learn the basics',
      'ipfs-hash',
      ContentType.Video,
      30,
      0,
      quiz,
      60,
      ['resource1', 'resource2']
    );

    const serialized = module.serialize();
    const deserialized = new Module();
    deserialized.deserialize(serialized, 0);

    expect(deserialized.moduleId).toBe(0);
    expect(deserialized.title).toBe('Introduction');
    expect(deserialized.description).toBe('Learn the basics');
    expect(deserialized.contentType).toBe(ContentType.Video);
    expect(deserialized.resources.length).toBe(2);
  });

  it('should serialize and deserialize Course', () => {
    const creator = new Address('AU12CzoKRPHSwe4mSuF7CeJYagNwY2FmXJjD8EH4fFRHNEJQg57zv');
    const quiz = new Quiz([], 60, 10, 3);
    const module = new Module(0, 'Module 1', 'Description', 'hash', ContentType.Video, 30, 0, quiz, 60, []);

    const course = new Course(
      1,
      creator,
      'Smart Contracts 101',
      'Learn smart contracts',
      'ipfs-image',
      CourseCategory.SmartContracts,
      CourseLevel.Beginner,
      u256.fromU64(10000000000), // 10 MAS
      [module],
      8,
      [],
      'cert-template',
      true,
      1234567890,
      0,
      u256.Zero,
      0,
      0
    );

    const serialized = course.serialize();
    const deserialized = new Course();
    deserialized.deserialize(serialized, 0);

    expect(deserialized.courseId).toBe(1);
    expect(deserialized.title).toBe('Smart Contracts 101');
    expect(deserialized.category).toBe(CourseCategory.SmartContracts);
    expect(deserialized.level).toBe(CourseLevel.Beginner);
    expect(deserialized.modules.length).toBe(1);
    expect(deserialized.isActive).toBe(true);
  });

  it('should serialize and deserialize Enrollment', () => {
    const student = new Address('AU12CzoKRPHSwe4mSuF7CeJYagNwY2FmXJjD8EH4fFRHNEJQg57zv');
    const quizScores = new Map<u8, u8>();
    quizScores.set(0, 85);
    quizScores.set(1, 92);

    const enrollment = new Enrollment(
      1,
      student,
      1,
      1,
      [0],
      quizScores,
      1234567890,
      1234567890,
      0,
      0,
      [1234567890, 1234567891],
      [],
      EnrollmentStatus.Active,
      0,
      true
    );

    const serialized = enrollment.serialize();
    const deserialized = new Enrollment();
    deserialized.deserialize(serialized, 0);

    expect(deserialized.enrollmentId).toBe(1);
    expect(deserialized.courseId).toBe(1);
    expect(deserialized.currentModuleIndex).toBe(1);
    expect(deserialized.modulesCompleted.length).toBe(1);
    expect(deserialized.quizScores.size).toBe(2);
    expect(deserialized.status).toBe(EnrollmentStatus.Active);
    expect(deserialized.refundEligible).toBe(true);
  });

  it('should serialize and deserialize Badge', () => {
    const badge = new Badge(
      1,
      'Perfect Score',
      'Achieved 100%',
      'badge-image',
      BadgeRarity.Legendary
    );

    const serialized = badge.serialize();
    const deserialized = new Badge();
    deserialized.deserialize(serialized, 0);

    expect(deserialized.badgeId).toBe(1);
    expect(deserialized.name).toBe('Perfect Score');
    expect(deserialized.rarity).toBe(BadgeRarity.Legendary);
  });

  it('should serialize and deserialize Certificate', () => {
    const student = new Address('AU12CzoKRPHSwe4mSuF7CeJYagNwY2FmXJjD8EH4fFRHNEJQg57zv');
    const badge = new Badge(1, 'Badge', 'Description', 'hash', BadgeRarity.Rare);

    const certificate = new Certificate(
      1,
      1,
      student,
      1,
      'Course Title',
      1234567890,
      95,
      7,
      'image-hash',
      'metadata-hash',
      'https://verify.learnchain.massa/abc',
      'credential-hash',
      CertificateRank.Distinction,
      [badge]
    );

    const serialized = certificate.serialize();
    const deserialized = new Certificate();
    deserialized.deserialize(serialized, 0);

    expect(deserialized.tokenId).toBe(1);
    expect(deserialized.enrollmentId).toBe(1);
    expect(deserialized.courseTitle).toBe('Course Title');
    expect(deserialized.finalScore).toBe(95);
    expect(deserialized.rank).toBe(CertificateRank.Distinction);
    expect(deserialized.badges.length).toBe(1);
  });

  it('should calculate completion percentage correctly', () => {
    const student = new Address('AU12CzoKRPHSwe4mSuF7CeJYagNwY2FmXJjD8EH4fFRHNEJQg57zv');
    const enrollment = new Enrollment(
      1,
      student,
      1,
      2,
      [0, 1], // 2 modules completed
      new Map<u8, u8>(),
      0,
      0,
      0,
      0,
      [],
      [],
      EnrollmentStatus.Active,
      0,
      true
    );

    // 2 out of 5 modules = 40%
    const percentage = enrollment.getCompletionPercentage(5);
    expect(percentage).toBe(40);

    // 2 out of 10 modules = 20%
    const percentage2 = enrollment.getCompletionPercentage(10);
    expect(percentage2).toBe(20);

    // Edge case: 0 modules
    const percentage3 = enrollment.getCompletionPercentage(0);
    expect(percentage3).toBe(0);
  });
});
