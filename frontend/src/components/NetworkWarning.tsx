import { useWallet } from '../contexts/WalletContext'
import { NETWORK_CONFIG } from '../config/contract'

export const NetworkWarning = () => {
  const { isConnected, isCorrectNetwork, networkError } = useWallet()

  if (!isConnected || isCorrectNetwork) {
    return null
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-white px-4 py-3 shadow-lg">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <svg
            className="w-6 h-6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p className="font-semibold">Wrong Network</p>
            <p className="text-sm">
              {networkError || `Please switch to BuildNet (ChainID: ${NETWORK_CONFIG.chainId})`}
            </p>
          </div>
        </div>
        <div className="text-sm">
          <a
            href="https://docs.massa.net"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-yellow-100"
          >
            Need help?
          </a>
        </div>
      </div>
    </div>
  )
}
