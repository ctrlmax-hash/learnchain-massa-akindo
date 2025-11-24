import { useState } from "react";
import { Link } from "react-router-dom";
import { useWallet } from "../../contexts/WalletContext";
import { WalletModal } from "../ui/WalletModal";
import { AccountSelectionModal } from "../ui/AccountSelectionModal";
import { getWalletInfo, formatAddress } from "../../config/wallets";
import type { Wallet } from "@massalabs/wallet-provider";
import type { Provider } from "@massalabs/massa-web3";

type ModalStep = "wallet" | "account" | null;

export const Header = () => {
  const {
    address,
    isConnected,
    isConnecting,
    isDetecting,
    error,
    selectedWallet,
    availableWallets,
    availableAccounts,
    selectedAccountIndex,
    selectWallet,
    selectAccount,
    disconnect,
    clearError,
  } = useWallet();

  const [modalStep, setModalStep] = useState<ModalStep>(null);
  const [pendingWallet, setPendingWallet] = useState<Wallet | null>(null);
  const [pendingAccounts, setPendingAccounts] = useState<Provider[] | null>(
    null
  );
  const [tempSelectedAccountIndex, setTempSelectedAccountIndex] = useState<
    number | null
  >(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleSelectWallet = async (wallet: Wallet) => {
    try {
      const accounts = await selectWallet(wallet);

      // If only one account, auto-select it and close modal
      if (accounts.length === 1) {
        selectAccount(0);
        setModalStep(null);
        clearError();
      } else {
        // Multiple accounts: show account selection
        setPendingWallet(wallet);
        setPendingAccounts(accounts);
        setTempSelectedAccountIndex(null);
        setModalStep("account");
      }
    } catch (err) {
      // Error is handled by context
      console.error("Failed to connect:", err);
    }
  };

  const handleSelectAccount = (index: number) => {
    setTempSelectedAccountIndex(index);
    selectAccount(index);
  };

  const handleAccountModalClose = () => {
    if (tempSelectedAccountIndex !== null) {
      // User selected an account, close modal
      setModalStep(null);
      setPendingWallet(null);
      setPendingAccounts(null);
      setTempSelectedAccountIndex(null);
      clearError();
    }
  };

  const handleBackToWalletSelection = () => {
    setModalStep("wallet");
    setPendingWallet(null);
    setPendingAccounts(null);
    setTempSelectedAccountIndex(null);
  };

  const handleOpenSwitchAccount = () => {
    if (availableAccounts && availableAccounts.length > 1) {
      setPendingWallet(selectedWallet);
      setPendingAccounts(availableAccounts);
      setTempSelectedAccountIndex(selectedAccountIndex);
      setModalStep("account");
      setShowDropdown(false);
    }
  };

  const handleDisconnect = () => {
    disconnect();
    setShowDropdown(false);
  };

  const walletInfo = selectedWallet
    ? getWalletInfo(selectedWallet.name())
    : null;

  return (
    <>
      <header className="bg-white border-gray-200 border-b">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="flex justify-center items-center bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg w-8 h-8">
                <span className="font-bold text-white text-xl">L</span>
              </div>
              <span className="font-bold text-gray-900 text-xl">
                LearnChain
              </span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link
                to="/"
                className="font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                Marketplace
              </Link>
              <Link
                to="/my-courses"
                className="font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                My Courses
              </Link>
              <Link
                to="/create"
                className="font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                Create Course
              </Link>
              <Link
                to="/certificates"
                className="font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                Certificates
              </Link>
            </nav>

            {/* Wallet Connection */}
            <div className="flex items-center space-x-4">
              {isDetecting ? (
                <div className="flex items-center space-x-2 bg-gray-100 px-4 py-2 rounded-lg">
                  <div className="border-gray-600 border-b-2 rounded-full w-4 h-4 animate-spin"></div>
                  <span className="text-gray-600 text-sm">
                    Detecting wallets...
                  </span>
                </div>
              ) : isConnected && address && walletInfo ? (
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center space-x-3 bg-gradient-to-r from-blue-50 to-purple-50 px-4 py-2 border border-blue-200 hover:border-blue-300 rounded-lg transition-all"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{walletInfo.icon}</span>
                      <div className="bg-green-500 rounded-full w-2 h-2"></div>
                    </div>
                    <span className="font-mono text-gray-700 text-sm">
                      {formatAddress(address)}
                    </span>
                    <svg
                      className={`w-4 h-4 text-gray-500 transition-transform ${
                        showDropdown ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {/* Dropdown */}
                  {showDropdown && (
                    <>
                      <div
                        className="z-10 fixed inset-0"
                        onClick={() => setShowDropdown(false)}
                      ></div>
                      <div className="right-0 z-20 absolute bg-white shadow-xl mt-2 py-2 border border-gray-200 rounded-lg w-64">
                        <div className="px-4 py-3 border-gray-100 border-b">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">{walletInfo.icon}</span>
                            <span className="font-semibold text-gray-900 text-sm">
                              {walletInfo.name}
                            </span>
                          </div>
                          <p className="font-mono text-gray-500 text-xs truncate">
                            {address}
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(address);
                            setShowDropdown(false);
                          }}
                          className="flex items-center gap-2 hover:bg-gray-50 px-4 py-2 w-full text-gray-700 text-sm text-left"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                            />
                          </svg>
                          Copy Address
                        </button>

                        {availableAccounts && availableAccounts.length > 1 && (
                          <button
                            onClick={handleOpenSwitchAccount}
                            className="flex items-center gap-2 hover:bg-gray-50 px-4 py-2 w-full text-gray-700 text-sm text-left"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                              />
                            </svg>
                            Switch Account
                          </button>
                        )}

                        <button
                          onClick={handleDisconnect}
                          className="flex items-center gap-2 hover:bg-red-50 px-4 py-2 w-full text-red-600 text-sm text-left"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                            />
                          </svg>
                          Disconnect
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setModalStep("wallet")}
                  disabled={isConnecting}
                  className="bg-gradient-to-r from-blue-500 hover:from-blue-600 to-purple-600 hover:to-purple-700 disabled:opacity-50 shadow-sm hover:shadow-md px-4 py-2 rounded-lg font-medium text-white transition-all disabled:cursor-not-allowed"
                >
                  {isConnecting ? (
                    <div className="flex items-center space-x-2">
                      <div className="border-white border-b-2 rounded-full w-4 h-4 animate-spin"></div>
                      <span>Connecting...</span>
                    </div>
                  ) : (
                    "Connect Wallet"
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Wallet Selection Modal */}
      {modalStep === "wallet" && (
        <WalletModal
          wallets={availableWallets}
          onSelectWallet={handleSelectWallet}
          onClose={() => {
            setModalStep(null);
            clearError();
          }}
          isConnecting={isConnecting}
          error={error}
        />
      )}

      {/* Account Selection Modal */}
      {modalStep === "account" && pendingAccounts && pendingWallet && (
        <AccountSelectionModal
          accounts={pendingAccounts}
          selectedIndex={tempSelectedAccountIndex}
          onSelectAccount={handleSelectAccount}
          onBack={handleBackToWalletSelection}
          onClose={handleAccountModalClose}
          walletName={getWalletInfo(pendingWallet.name()).name}
        />
      )}
    </>
  );
};
