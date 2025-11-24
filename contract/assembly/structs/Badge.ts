import { Args, Result, Serializable } from '@massalabs/as-types';
import { BadgeRarity } from '../helpers/enums';

export class Badge implements Serializable {
  constructor(
    public badgeId: u64 = 0,
    public name: string = '',
    public description: string = '',
    public iconHash: string = '', // IPFS hash
    public rarity: BadgeRarity = BadgeRarity.Common,
  ) {}

  serialize(): StaticArray<u8> {
    return new Args()
      .add(this.badgeId)
      .add(this.name)
      .add(this.description)
      .add(this.iconHash)
      .add(this.rarity as u8)
      .serialize();
  }

  deserialize(data: StaticArray<u8>, offset: i32): Result<i32> {
    const args = new Args(data, offset);

    this.badgeId = args.nextU64().unwrap();
    this.name = args.nextString().unwrap();
    this.description = args.nextString().unwrap();
    this.iconHash = args.nextString().unwrap();
    this.rarity = args.nextU8().unwrap() as BadgeRarity;

    return new Result(args.offset);
  }
}
