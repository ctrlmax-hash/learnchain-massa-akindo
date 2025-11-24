import { Args, Result, Serializable } from '@massalabs/as-types';
import { Address } from '@massalabs/massa-as-sdk';
import { u256 } from 'as-bignum/assembly/integer/u256';
import { Module } from './Module';
import { CourseCategory, CourseLevel } from '../helpers/enums';

export class Course implements Serializable {
  constructor(
    public courseId: u64 = 0,
    public creator: Address = new Address(),
    public title: string = '',
    public description: string = '',
    public imageHash: string = '', // IPFS hash
    public category: CourseCategory = CourseCategory.Other,
    public level: CourseLevel = CourseLevel.Beginner,
    public price: u256 = u256.Zero, // Price in MAS
    public modules: Module[] = [],
    public totalDuration: u64 = 0, // In hours
    public prerequisites: u64[] = [], // Course IDs required before enrolling
    public certificateTemplateHash: string = '', // IPFS hash of certificate template
    public createdAt: u64 = 0,
    // Stats
    public totalEnrollments: u64 = 0,
    public totalRevenue: u256 = u256.Zero, // Keep as u256 for storage compatibility
    public averageRating: u8 = 0, // 0-100
    public completionRate: u8 = 0, // Percentage
  ) {}

  serialize(): StaticArray<u8> {
    const modulesArgs = new Args();
    for (let i: i32 = 0; i < i32(this.modules.length); i++) {
      modulesArgs.add(this.modules[i].serialize());
    }

    const prerequisitesArgs = new Args();
    for (let i: i32 = 0; i < i32(this.prerequisites.length); i++) {
      prerequisitesArgs.add(this.prerequisites[i]);
    }

    return new Args()
      .add(this.courseId)
      .add(this.creator.toString())
      .add(this.title)
      .add(this.description)
      .add(this.imageHash)
      .add(this.category as u8)
      .add(this.level as u8)
      .add(this.price)
      .add(u32(this.modules.length))
      .add(modulesArgs.serialize())
      .add(this.totalDuration)
      .add(u32(this.prerequisites.length))
      .add(prerequisitesArgs.serialize())
      .add(this.certificateTemplateHash)
      .add(this.createdAt)
      .add(this.totalEnrollments)
      .add(this.totalRevenue) // u256
      .add(this.averageRating)
      .add(this.completionRate)
      .serialize();
  }

  deserialize(data: StaticArray<u8>, offset: i32): Result<i32> {
    const args = new Args(data, offset);

    this.courseId = args.nextU64().unwrap();
    this.creator = new Address(args.nextString().unwrap());
    this.title = args.nextString().unwrap();
    this.description = args.nextString().unwrap();
    this.imageHash = args.nextString().unwrap();
    this.category = args.nextU8().unwrap() as CourseCategory;
    this.level = args.nextU8().unwrap() as CourseLevel;
    this.price = args.nextU256().unwrap();

    const modulesLength = args.nextU32().unwrap();
    this.modules = [];
    if (modulesLength > 0) {
      const modulesData = args.nextBytes().unwrap();
      const modulesArgs = new Args(modulesData);
      for (let i: i32 = 0; i < i32(modulesLength); i++) {
        const moduleData = modulesArgs.nextBytes().unwrap();
        const module = new Module();
        module.deserialize(moduleData, 0);
        this.modules.push(module);
      }
    }

    this.totalDuration = args.nextU64().unwrap();

    const prerequisitesLength = args.nextU32().unwrap();
    this.prerequisites = [];
    if (prerequisitesLength > 0) {
      const prerequisitesData = args.nextBytes().unwrap();
      const prerequisitesArgs = new Args(prerequisitesData);
      for (let i: i32 = 0; i < i32(prerequisitesLength); i++) {
        this.prerequisites.push(prerequisitesArgs.nextU64().unwrap());
      }
    }

    this.certificateTemplateHash = args.nextString().unwrap();
    this.createdAt = args.nextU64().unwrap();
    this.totalEnrollments = args.nextU64().unwrap();
    this.totalRevenue = args.nextU256().unwrap(); // Read as u256
    this.averageRating = args.nextU8().unwrap();
    this.completionRate = args.nextU8().unwrap();

    return new Result(args.offset);
  }
}
