import { describe, it, expect } from 'vitest'
import {
  CATEGORY_LABELS,
  LEVEL_LABELS,
  RANK_LABELS,
  RARITY_LABELS,
  fromNanoMAS,
  toNanoMAS,
} from '../config/contract'

describe('Config utilities', () => {
  describe('Category labels', () => {
    it('should have correct category labels', () => {
      expect(CATEGORY_LABELS[0]).toBe('Smart Contracts')
      expect(CATEGORY_LABELS[1]).toBe('DeFi')
      expect(CATEGORY_LABELS[2]).toBe('NFT')
      expect(CATEGORY_LABELS[3]).toBe('Game Development')
      expect(CATEGORY_LABELS[4]).toBe('Security')
      expect(CATEGORY_LABELS[5]).toBe('Data Science')
      expect(CATEGORY_LABELS[6]).toBe('Other')
    })
  })

  describe('Level labels', () => {
    it('should have correct level labels', () => {
      expect(LEVEL_LABELS[0]).toBe('Beginner')
      expect(LEVEL_LABELS[1]).toBe('Intermediate')
      expect(LEVEL_LABELS[2]).toBe('Advanced')
      expect(LEVEL_LABELS[3]).toBe('Expert')
    })
  })

  describe('Rank labels', () => {
    it('should have correct rank labels', () => {
      expect(RANK_LABELS[0]).toBe('Pass')
      expect(RANK_LABELS[1]).toBe('Merit')
      expect(RANK_LABELS[2]).toBe('Distinction')
    })
  })

  describe('Rarity labels', () => {
    it('should have correct rarity labels', () => {
      expect(RARITY_LABELS[0]).toBe('Common')
      expect(RARITY_LABELS[1]).toBe('Rare')
      expect(RARITY_LABELS[2]).toBe('Epic')
      expect(RARITY_LABELS[3]).toBe('Legendary')
    })
  })

  describe('Currency conversion', () => {
    it('should convert nanoMAS to MAS', () => {
      expect(fromNanoMAS(10_000_000_000n)).toBe('10.00')
      expect(fromNanoMAS('10000000000')).toBe('10.00')
      expect(fromNanoMAS(1_000_000_000n)).toBe('1.00')
      expect(fromNanoMAS(500_000_000n)).toBe('0.50')
    })

    it('should convert MAS to nanoMAS', () => {
      expect(toNanoMAS(10)).toBe(10_000_000_000n)
      expect(toNanoMAS(1)).toBe(1_000_000_000n)
      expect(toNanoMAS(0.5)).toBe(500_000_000n)
      expect(toNanoMAS(0.1)).toBe(100_000_000n)
    })

    it('should handle edge cases in conversion', () => {
      expect(fromNanoMAS(0n)).toBe('0.00')
      expect(toNanoMAS(0)).toBe(0n)

      // Large numbers
      expect(fromNanoMAS(1_000_000_000_000n)).toBe('1000.00')
      expect(toNanoMAS(1000)).toBe(1_000_000_000_000n)
    })

    it('should round-trip correctly', () => {
      const original = 42
      const nanoMAS = toNanoMAS(original)
      const back = parseFloat(fromNanoMAS(nanoMAS))
      expect(back).toBe(original)
    })
  })
})
