import { Args, Result, Serializable } from '@massalabs/as-types';
import { ContentType } from '../helpers/enums';

export class Module implements Serializable {
  constructor(
    public moduleId: u8 = 0,
    public title: string = '',
    public description: string = '',
    public content: string = '', // Markdown content of the module
    public contentHash: string = '', // IPFS hash of the content (video, text, etc.)
    public contentType: ContentType = ContentType.Video,
    public estimatedDuration: u64 = 0, // In minutes
    public unlockDelay: u64 = 0, // Delay before auto-unlock in days
    public questionCount: u8 = 0, // Number of questions in quiz (stored separately)
    public requiredScore: u8 = 60, // Minimum score to pass (0-100)
    public maxAttempts: u8 = 0, // Max quiz attempts (0 = unlimited)
    public resources: string[] = [], // IPFS hashes of additional resources (PDFs, etc.)
  ) {}

  serialize(): StaticArray<u8> {
    const resourcesArgs = new Args();
    for (let i: i32 = 0; i < i32(this.resources.length); i++) {
      resourcesArgs.add(this.resources[i]);
    }

    return new Args()
      .add(this.moduleId)
      .add(this.title)
      .add(this.description)
      .add(this.content)
      .add(this.contentHash)
      .add(this.contentType as u8)
      .add(this.estimatedDuration)
      .add(this.unlockDelay)
      .add(this.questionCount)
      .add(this.requiredScore)
      .add(this.maxAttempts)
      .add(u32(this.resources.length))
      .add(resourcesArgs.serialize())
      .serialize();
  }

  deserialize(data: StaticArray<u8>, offset: i32): Result<i32> {
    const args = new Args(data, offset);

    this.moduleId = args.nextU8().unwrap();
    this.title = args.nextString().unwrap();
    this.description = args.nextString().unwrap();
    this.content = args.nextString().unwrap();
    this.contentHash = args.nextString().unwrap();
    this.contentType = args.nextU8().unwrap() as ContentType;
    this.estimatedDuration = args.nextU64().unwrap();
    this.unlockDelay = args.nextU64().unwrap();
    this.questionCount = args.nextU8().unwrap();
    this.requiredScore = args.nextU8().unwrap();
    this.maxAttempts = args.nextU8().unwrap();

    const resourcesLength = args.nextU32().unwrap();
    this.resources = [];
    if (resourcesLength > 0) {
      const resourcesData = args.nextBytes().unwrap();
      const resourcesArgs = new Args(resourcesData);
      for (let i: i32 = 0; i < i32(resourcesLength); i++) {
        this.resources.push(resourcesArgs.nextString().unwrap());
      }
    }

    return new Result(args.offset);
  }
}
