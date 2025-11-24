import type { Wallet } from '@massalabs/wallet-provider'
import { getWalletInfo } from '../../config/wallets'

interface WalletModalProps {
  wallets: Wallet[]
  onSelectWallet: (wallet: Wallet) => Promise<void>
  onClose: () => void
  isConnecting: boolean
  error: string | null
}

export const WalletModal = ({
  wallets,
  onSelectWallet,
  onClose,
  isConnecting,
  error,
}: WalletModalProps) => {
  const handleSelectWallet = async (wallet: Wallet) => {
    try {
      await onSelectWallet(wallet)
      // Modal will close on success (parent handles it)
    } catch (err) {
      // Error is handled by context, just log
      console.error('Wallet selection failed:', err)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          disabled={isConnecting}
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Header */}
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect Wallet</h2>
        <p className="text-sm text-gray-600 mb-6">
          Choose how you want to connect to LearnChain
        </p>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Wallets list */}
        {wallets.length > 0 ? (
          <div className="space-y-3">
            {wallets.map((wallet, index) => {
              const info = getWalletInfo(wallet.name())
              return (
                <button
                  key={index}
                  onClick={() => handleSelectWallet(wallet)}
                  disabled={isConnecting}
                  className="w-full flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ backgroundColor: info.color + '20' }}
                  >
                    {info.icon}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {info.name}
                    </div>
                    <div className="text-sm text-gray-500">{info.description}</div>
                  </div>
                  {isConnecting && (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                  )}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">💼</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Massa Wallets Detected
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Please install one of the supported wallets to continue
            </p>

            <div className="space-y-3">
              <a
                href="https://bearby.io"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full p-4 border-2 border-gray-200 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="text-2xl">🐻</div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-gray-900">Bearby Wallet</div>
                    <div className="text-sm text-gray-500">
                      Browser extension (Recommended)
                    </div>
                  </div>
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                </div>
              </a>

              <a
                href="https://station.massa"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full p-4 border-2 border-gray-200 rounded-xl hover:border-teal-500 hover:bg-teal-50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="text-2xl">🚉</div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-gray-900">Massa Station</div>
                    <div className="text-sm text-gray-500">Desktop application</div>
                  </div>
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                </div>
              </a>

              <a
                href="https://snaps.metamask.io/snap/npm/massalabs/metamask-snap/"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full p-4 border-2 border-gray-200 rounded-xl hover:border-orange-600 hover:bg-orange-50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="text-2xl">🦊</div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-gray-900">MetaMask Snap</div>
                    <div className="text-sm text-gray-500">
                      Use MetaMask with Massa
                    </div>
                  </div>
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                </div>
              </a>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-500 text-center">
            By connecting a wallet, you agree to LearnChain's Terms of Service
          </p>
        </div>
      </div>
    </div>
  )
}
