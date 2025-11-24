import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useMassaWallet } from '../hooks/useMassaWallet'

describe('useMassaWallet hook', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  it('should initialize with disconnected state', () => {
    const { result } = renderHook(() => useMassaWallet())

    expect(result.current.address).toBe(null)
    expect(result.current.isConnected).toBe(false)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBe(null)
  })

  it('should connect wallet', async () => {
    const { result } = renderHook(() => useMassaWallet())

    act(() => {
      result.current.connectWallet()
    })

    // Wait for loading state
    expect(result.current.isLoading).toBe(true)

    // Wait for connection to complete
    await waitFor(() => {
      expect(result.current.isConnected).toBe(true)
    })

    expect(result.current.address).toBeTruthy()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBe(null)
  })

  it('should disconnect wallet', async () => {
    const { result } = renderHook(() => useMassaWallet())

    // First connect
    await act(async () => {
      await result.current.connectWallet()
    })

    await waitFor(() => {
      expect(result.current.isConnected).toBe(true)
    })

    // Then disconnect
    act(() => {
      result.current.disconnectWallet()
    })

    expect(result.current.address).toBe(null)
    expect(result.current.isConnected).toBe(false)
  })

  it('should persist connection in localStorage', async () => {
    const { result } = renderHook(() => useMassaWallet())

    await act(async () => {
      await result.current.connectWallet()
    })

    await waitFor(() => {
      expect(result.current.isConnected).toBe(true)
    })

    // Check localStorage
    expect(localStorage.getItem('massaWalletConnected')).toBe('true')
    expect(localStorage.getItem('massaWalletAddress')).toBeTruthy()
  })

  it('should restore connection from localStorage', () => {
    // Setup localStorage
    const mockAddress = 'AU12CzoKRPHSwe4mSuF7CeJYagNwY2FmXJjD8EH4fFRHNEJQg57zv'
    localStorage.setItem('massaWalletConnected', 'true')
    localStorage.setItem('massaWalletAddress', mockAddress)

    // Render hook
    const { result } = renderHook(() => useMassaWallet())

    // Should restore from localStorage
    expect(result.current.isConnected).toBe(true)
    expect(result.current.address).toBe(mockAddress)
  })

  it('should clear localStorage on disconnect', async () => {
    const { result } = renderHook(() => useMassaWallet())

    await act(async () => {
      await result.current.connectWallet()
    })

    await waitFor(() => {
      expect(result.current.isConnected).toBe(true)
    })

    act(() => {
      result.current.disconnectWallet()
    })

    expect(localStorage.getItem('massaWalletConnected')).toBe(null)
    expect(localStorage.getItem('massaWalletAddress')).toBe(null)
  })
})
