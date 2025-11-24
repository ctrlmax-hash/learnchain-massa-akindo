import {
  bytesToHex,
  daysToMilliseconds,
  millisecondsToDays,
  arrayContains,
  calculatePercentage,
} from '../assembly/helpers/utils';

import { ONE_DAY } from '../assembly/helpers/constants';

describe('Utility Functions Tests', () => {

  it('should convert bytes to hex string', () => {
    const bytes = new StaticArray<u8>(3);
    bytes[0] = 0x12;
    bytes[1] = 0xab;
    bytes[2] = 0xcd;

    const hex = bytesToHex(bytes);
    expect(hex).toBe('12abcd');
  });

  it('should convert bytes with leading zeros to hex', () => {
    const bytes = new StaticArray<u8>(2);
    bytes[0] = 0x00;
    bytes[1] = 0x0f;

    const hex = bytesToHex(bytes);
    expect(hex).toBe('000f');
  });

  it('should convert days to milliseconds', () => {
    const days: u64 = 1;
    const ms = daysToMilliseconds(days);
    expect(ms).toBe(ONE_DAY);

    const days7: u64 = 7;
    const ms7 = daysToMilliseconds(days7);
    expect(ms7).toBe(ONE_DAY * 7);
  });

  it('should convert milliseconds to days', () => {
    const ms: u64 = ONE_DAY;
    const days = millisecondsToDays(ms);
    expect(days).toBe(1);

    const ms7: u64 = ONE_DAY * 7;
    const days7 = millisecondsToDays(ms7);
    expect(days7).toBe(7);
  });

  it('should check if array contains value', () => {
    const arr: u8[] = [1, 2, 3, 4, 5];

    expect(arrayContains(arr, 3)).toBe(true);
    expect(arrayContains(arr, 1)).toBe(true);
    expect(arrayContains(arr, 5)).toBe(true);
    expect(arrayContains(arr, 6)).toBe(false);
    expect(arrayContains(arr, 0)).toBe(false);
  });

  it('should check if string array contains value', () => {
    const arr: string[] = ['hello', 'world', 'test'];

    expect(arrayContains(arr, 'hello')).toBe(true);
    expect(arrayContains(arr, 'world')).toBe(true);
    expect(arrayContains(arr, 'missing')).toBe(false);
  });

  it('should calculate percentage correctly', () => {
    // 50 out of 100 = 50%
    expect(calculatePercentage(50, 100)).toBe(50);

    // 1 out of 10 = 10%
    expect(calculatePercentage(1, 10)).toBe(10);

    // 3 out of 5 = 60%
    expect(calculatePercentage(3, 5)).toBe(60);

    // 99 out of 100 = 99%
    expect(calculatePercentage(99, 100)).toBe(99);
  });

  it('should handle edge cases in percentage calculation', () => {
    // 0 out of anything = 0%
    expect(calculatePercentage(0, 100)).toBe(0);

    // Division by zero = 0%
    expect(calculatePercentage(10, 0)).toBe(0);

    // More than 255% should cap at 255
    expect(calculatePercentage(300, 100)).toBe(255);
  });
});
