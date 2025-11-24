import { Args, Result, Serializable } from '@massalabs/as-types';
import { Question } from './Question';

export class Quiz implements Serializable {
  constructor(
    public quizId: u64 = 0,
    public questions: Question[] = [],
    public passingScore: u8 = 60, // Percentage (0-100)
    public timeLimit: u64 = 0, // In seconds, 0 means no limit
    public maxAttempts: u8 = 0, // 0 means unlimited
  ) {}

  serialize(): StaticArray<u8> {
    const questionsArgs = new Args();
    for (let i: i32 = 0; i < i32(this.questions.length); i++) {
      questionsArgs.add(this.questions[i].serialize());
    }

    return new Args()
      .add(this.quizId)
      .add(u32(this.questions.length))
      .add(questionsArgs.serialize())
      .add(this.passingScore)
      .add(this.timeLimit)
      .add(this.maxAttempts)
      .serialize();
  }

  deserialize(data: StaticArray<u8>, offset: i32): Result<i32> {
    const args = new Args(data, offset);

    this.quizId = args.nextU64().unwrap();
    const questionsLength = args.nextU32().unwrap();
    this.questions = [];
    if (questionsLength > 0) {
      const questionsData = args.nextBytes().unwrap();
      const questionsArgs = new Args(questionsData);
      for (let i: i32 = 0; i < i32(questionsLength); i++) {
        const questionData = questionsArgs.nextBytes().unwrap();
        const question = new Question();
        question.deserialize(questionData, 0);
        this.questions.push(question);
      }
    }

    this.passingScore = args.nextU8().unwrap();
    this.timeLimit = args.nextU64().unwrap();
    this.maxAttempts = args.nextU8().unwrap();

    return new Result(args.offset);
  }

  getTotalPoints(): u8 {
    let total: u8 = 0;
    for (let i: i32 = 0; i < i32(this.questions.length); i++) {
      total += this.questions[i].points;
    }
    return total;
  }
}
