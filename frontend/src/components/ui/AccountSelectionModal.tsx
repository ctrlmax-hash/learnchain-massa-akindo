import type { Provider } from '@massalabs/massa-web3'
import { formatAddress } from '../../config/wallets'

interface AccountSelectionModalProps {
  accounts: Provider[]
  selectedIndex: number | null
  onSelectAccount: (index: number) => void
  onBack: () => void
  onClose: () => void
  walletName: string
}

export const AccountSelectionModal = ({
  accounts,
  selectedIndex,
  onSelectAccount,
  onBack,
  onClose,
  walletName,
}: AccountSelectionModalProps) => {
  const handleSelectAccount = (index: number) => {
    onSelectAccount(index)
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
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Account</h2>
        <p className="text-sm text-gray-600 mb-6">
          Choose which account to connect from {walletName}
        </p>

        {/* Accounts list */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {accounts.map((account, index) => {
            const isSelected = selectedIndex === index
            const accountName = account.accountName || `Account ${index + 1}`

            return (
              <button
                key={account.address}
                onClick={() => handleSelectAccount(index)}
                className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-900 mb-1">
                      {accountName}
                    </div>
                    <div className="text-sm font-mono text-gray-500">
                      {formatAddress(account.address)}
                    </div>
                  </div>
                  {isSelected && (
                    <div className="ml-3 flex-shrink-0">
                      <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* Footer buttons */}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onBack}
            className="flex-1 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Back
          </button>
          <button
            onClick={() => selectedIndex !== null && onClose()}
            disabled={selectedIndex === null}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
          >
            Connect
          </button>
        </div>
      </div>
    </div>
  )
}
