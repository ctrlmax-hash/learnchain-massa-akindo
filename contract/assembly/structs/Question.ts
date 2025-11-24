import { Args, Result, Serializable } from '@massalabs/as-types';
import { QuestionType } from '../helpers/enums';

export class Question implements Serializable {
  constructor(
    public questionId: u64 = 0,
    public questionText: string = '',
    public questionType: QuestionType = QuestionType.MultipleChoice,
    public correctAnswerIndex: u8 = 0, // Index of correct answer in options array (0-based)
    public points: u8 = 1,
    public explanation: string = '', // Shown after answering
    public options: string[] = [], // For multiple choice questions
  ) {}

  serialize(): StaticArray<u8> {
    const optionsArgs = new Args();
    for (let i: i32 = 0; i < i32(this.options.length); i++) {
      optionsArgs.add(this.options[i]);
    }

    return new Args()
      .add(this.questionId)
      .add(this.questionText)
      .add(this.questionType as u8)
      .add(this.correctAnswerIndex)
      .add(this.points)
      .add(this.explanation)
      .add(u32(this.options.length))
      .add(optionsArgs.serialize())
      .serialize();
  }

  deserialize(data: StaticArray<u8>, offset: i32): Result<i32> {
    const args = new Args(data, offset);

    this.questionId = args.nextU64().unwrap();
    this.questionText = args.nextString().unwrap();
    this.questionType = args.nextU8().unwrap() as QuestionType;
    this.correctAnswerIndex = args.nextU8().unwrap();
    this.points = args.nextU8().unwrap();
    this.explanation = args.nextString().unwrap();

    const optionsLength = args.nextU32().unwrap();
    this.options = [];
    if (optionsLength > 0) {
      const optionsData = args.nextBytes().unwrap();
      const optionsArgs = new Args(optionsData);
      for (let i: i32 = 0; i < i32(optionsLength); i++) {
        this.options.push(optionsArgs.nextString().unwrap());
      }
    }

    return new Result(args.offset);
  }
}
