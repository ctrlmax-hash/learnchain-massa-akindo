import { Args, Result, Serializable, bytesToU64 } from '@massalabs/as-types';
import { Address } from '@massalabs/massa-as-sdk';
import { EnrollmentStatus } from '../helpers/enums';

export class Enrollment implements Serializable {
  constructor(
    public enrollmentId: u64 = 0,
    public student: Address = new Address(),
    public courseId: u64 = 0,
    // Progression
    public currentModuleIndex: u8 = 0,
    public modulesCompleted: u8[] = [],
    public quizModuleIds: u8[] = [], // Module IDs that have quiz scores
    public quizScoresValues: u8[] = [], // Corresponding quiz scores (0-100)
    // Timing
    public enrolledAt: u64 = 0,
    public lastActivityAt: u64 = 0,
    public nextUnlockAt: u64 = 0,
    public completedAt: u64 = 0, // 0 if not completed
    // Scheduling
    public unlockSchedule: u64[] = [], // Timestamps of unlocks for each module
    public deferredCallIds: string[] = [], // IDs of deferred calls
    // Status
    public status: EnrollmentStatus = EnrollmentStatus.Active,
    public certificateTokenId: u64 = 0, // 0 if not yet issued
    // Refund policy
    public refundEligible: boolean = true, // True if < 7 days and < 20% completed
  ) {}

  serialize(): StaticArray<u8> {
    const modulesCompletedArgs = new Args();
    for (let i: i32 = 0; i < i32(this.modulesCompleted.length); i++) {
      modulesCompletedArgs.add(this.modulesCompleted[i]);
    }

    const quizScoresArgs = new Args();
    for (let i: i32 = 0; i < i32(this.quizModuleIds.length); i++) {
      quizScoresArgs.add(this.quizModuleIds[i]);
      quizScoresArgs.add(this.quizScoresValues[i]);
    }

    const unlockScheduleArgs = new Args();
    for (let i: i32 = 0; i < i32(this.unlockSchedule.length); i++) {
      unlockScheduleArgs.add(this.unlockSchedule[i]);
    }

    const deferredCallIdsArgs = new Args();
    for (let i: i32 = 0; i < i32(this.deferredCallIds.length); i++) {
      deferredCallIdsArgs.add(this.deferredCallIds[i]);
    }

    const result = new Args()
      .add(this.enrollmentId)
      .add(this.student.toString())
      .add(this.courseId)
      .add(this.currentModuleIndex)
      .add(u32(this.modulesCompleted.length));

    if (this.modulesCompleted.length > 0) {
      result.add(modulesCompletedArgs.serialize());
    }

    result.add(u32(this.quizModuleIds.length));

    if (this.quizModuleIds.length > 0) {
      result.add(quizScoresArgs.serialize());
    }

    result
      .add(this.enrolledAt)
      .add(this.lastActivityAt)
      .add(this.nextUnlockAt)
      .add(this.completedAt)
      .add(u32(this.unlockSchedule.length));

    if (this.unlockSchedule.length > 0) {
      result.add(unlockScheduleArgs.serialize());
    }

    result.add(u32(this.deferredCallIds.length));

    if (this.deferredCallIds.length > 0) {
      result.add(deferredCallIdsArgs.serialize());
    }

    result
      .add(this.status as u8)
      .add(this.certificateTokenId)
      .add(this.refundEligible);

    return result.serialize();
  }

  deserialize(data: StaticArray<u8>, offset: i32): Result<i32> {
    const args = new Args(data, offset);

    this.enrollmentId = args.nextU64().unwrap();
    this.student = new Address(args.nextString().unwrap());
    this.courseId = args.nextU64().unwrap();
    this.currentModuleIndex = args.nextU8().unwrap();

    const modulesCompletedLength = args.nextU32().unwrap();
    this.modulesCompleted = [];
    if (modulesCompletedLength > 0) {
      const modulesCompletedData = args.nextBytes().unwrap();
      const modulesCompletedArgs = new Args(modulesCompletedData);
      for (let i: i32 = 0; i < i32(modulesCompletedLength); i++) {
        this.modulesCompleted.push(modulesCompletedArgs.nextU8().unwrap());
      }
    }

    const quizScoresLength = args.nextU32().unwrap();
    this.quizModuleIds = [];
    this.quizScoresValues = [];
    if (quizScoresLength > 0) {
      const quizScoresData = args.nextBytes().unwrap();
      const quizScoresArgs = new Args(quizScoresData);
      for (let i: i32 = 0; i < i32(quizScoresLength); i++) {
        const moduleId = quizScoresArgs.nextU8().unwrap();
        const score = quizScoresArgs.nextU8().unwrap();
        this.quizModuleIds.push(moduleId);
        this.quizScoresValues.push(score);
      }
    }

    this.enrolledAt = args.nextU64().unwrap();
    this.lastActivityAt = args.nextU64().unwrap();
    this.nextUnlockAt = args.nextU64().unwrap();
    this.completedAt = args.nextU64().unwrap();

    const unlockScheduleLength = args.nextU32().unwrap();
    this.unlockSchedule = [];
    if (unlockScheduleLength > 0) {
      const unlockScheduleData = args.nextBytes().unwrap();
      const unlockScheduleArgs = new Args(unlockScheduleData);
      for (let i: i32 = 0; i < i32(unlockScheduleLength); i++) {
        this.unlockSchedule.push(unlockScheduleArgs.nextU64().unwrap());
      }
    }

    const deferredCallIdsLength = args.nextU32().unwrap();
    this.deferredCallIds = [];
    if (deferredCallIdsLength > 0) {
      const deferredCallIdsData = args.nextBytes().unwrap();
      const deferredCallIdsArgs = new Args(deferredCallIdsData);
      for (let i: i32 = 0; i < i32(deferredCallIdsLength); i++) {
        this.deferredCallIds.push(deferredCallIdsArgs.nextString().unwrap());
      }
    }

    this.status = args.nextU8().unwrap() as EnrollmentStatus;
    this.certificateTokenId = args.nextU64().unwrap();
    this.refundEligible = args.nextBool().unwrap();

    return new Result(args.offset);
  }

  getCompletionPercentage(totalModules: u8): u8 {
    if (totalModules == 0) return 0;
    return ((u32(this.modulesCompleted.length) * 100) / u32(totalModules)) as u8;
  }

  // Helper method to set quiz score for a module
  setQuizScore(moduleId: u8, score: u8): void {
    // Check if module already has a score
    for (let i: i32 = 0; i < i32(this.quizModuleIds.length); i++) {
      if (this.quizModuleIds[i] == moduleId) {
        // Update existing score
        this.quizScoresValues[i] = score;
        return;
      }
    }
    // Add new score
    this.quizModuleIds.push(moduleId);
    this.quizScoresValues.push(score);
  }

  // Helper method to get quiz score for a module
  getQuizScore(moduleId: u8): u8 {
    for (let i: i32 = 0; i < i32(this.quizModuleIds.length); i++) {
      if (this.quizModuleIds[i] == moduleId) {
        return this.quizScoresValues[i];
      }
    }
    // Return 0 if not found (not attempted yet)
    return 0;
  }
}
