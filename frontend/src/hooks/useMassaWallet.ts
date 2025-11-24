import { useWallet } from '../contexts/WalletContext'

export interface WalletState {
  address: string | null
  isConnected: boolean
  isLoading: boolean
  error: string | null
}

/**
 * Hook for Massa wallet integration (wrapper around WalletContext)
 *
 * This hook provides backward compatibility while using the new multi-wallet system.
 * It wraps the WalletContext to maintain the same API as before.
 */
export const useMassaWallet = () => {
  const {
    address,
    isConnected,
    isConnecting,
    isDetecting,
    error,
    selectedWallet,
    account,
    availableWallets,
    selectWallet,
    disconnect,
    clearError,
  } = useWallet()

  // For backward compatibility, provide connectWallet that shows a modal
  // The actual modal should be handled by the component using this hook
  const connectWallet = async () => {
    // This is now handled by the WalletModal in the Header component
    // This function exists for API compatibility but doesn't do anything
    console.warn(
      'connectWallet() is deprecated. Use WalletModal for wallet selection instead.'
    )
  }

  const disconnectWallet = () => {
    disconnect()
  }

  return {
    // Wallet state
    address,
    isConnected,
    isLoading: isConnecting || isDetecting,
    error,

    // Wallet object
    provider: selectedWallet,
    account,

    // Available wallets
    availableWallets,

    // Actions
    connectWallet, // Deprecated, kept for compatibility
    disconnectWallet,
    selectWallet, // New: direct wallet selection
    clearError,
  }
}

// Re-export types for convenience
export type { Wallet } from '@massalabs/wallet-provider'
export type { Provider } from '@massalabs/massa-web3'
