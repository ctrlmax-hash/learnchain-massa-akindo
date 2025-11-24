import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { getWallets } from "@massalabs/wallet-provider";
import type { Wallet } from "@massalabs/wallet-provider";
import type { Provider } from "@massalabs/massa-web3";
import { walletSupportsFeature } from "../config/wallets";
import { NETWORK_CONFIG } from "../config/contract";

interface WalletContextType {
  // Available wallets
  availableWallets: Wallet[];
  isDetecting: boolean;

  // Selected wallet & account
  selectedWallet: Wallet | null;
  availableAccounts: Provider[] | null;
  selectedAccountIndex: number | null;
  account: Provider | null;
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;

  // Network validation
  isCorrectNetwork: boolean;
  networkError: string | null;

  // Actions
  selectWallet: (wallet: Wallet) => Promise<Provider[]>;
  selectAccount: (index: number) => Promise<void>;
  disconnect: () => void;

  // Error
  error: string | null;
  clearError: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const WALLET_STORAGE_KEY = "learnchain_selected_wallet";
const ACCOUNT_STORAGE_KEY = "learnchain_selected_account";

// Reconnection retry configuration
const WALLET_DETECTION_MAX_ATTEMPTS = 3;
const WALLET_DETECTION_INTERVAL_MS = 200;
const RECONNECT_MAX_ATTEMPTS = 2;
const RECONNECT_RETRY_DELAYS = [300, 800];

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [availableWallets, setAvailableWallets] = useState<Wallet[]>([]);
  const [isDetecting, setIsDetecting] = useState(true);
  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(null);
  const [availableAccounts, setAvailableAccounts] = useState<Provider[] | null>(
    null
  );
  const [selectedAccountIndex, setSelectedAccountIndex] = useState<
    number | null
  >(null);
  const [account, setAccount] = useState<Provider | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCorrectNetwork, setIsCorrectNetwork] = useState<boolean>(true);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [hasAttemptedReconnect, setHasAttemptedReconnect] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);

  // Refs to avoid circular dependencies in useEffect
  const selectWalletRef = useRef<((wallet: Wallet) => Promise<Provider[]>) | null>(null);
  const selectAccountRef = useRef<((index: number) => Promise<void>) | null>(null);

  // Validate network chainId
  const validateNetwork = useCallback(async (provider: Provider) => {
    try {
      // Check if provider has chainId property
      if ("chainId" in provider && provider.chainId !== undefined && provider.chainId !== null) {
        const providerChainId = BigInt(provider.chainId as string | number | bigint);
        const expectedChainId = NETWORK_CONFIG.chainId;

        if (providerChainId !== expectedChainId) {
          setIsCorrectNetwork(false);
          setNetworkError(
            `Wrong network! Please switch to BuildNet (chainId: ${expectedChainId}). Current: ${providerChainId}`
          );
          return false;
        }
      }

      setIsCorrectNetwork(true);
      setNetworkError(null);
      return true;
    } catch (err) {
      console.warn("Could not validate network:", err);
      // Don't block if validation fails
      setIsCorrectNetwork(true);
      setNetworkError(null);
      return true;
    }
  }, []);

  // Select wallet function
  const selectWallet = useCallback(
    async (wallet: Wallet): Promise<Provider[]> => {
      try {
        setIsConnecting(true);
        setError(null);

        // Connect if wallet supports it
        if (walletSupportsFeature(wallet.name(), "connect")) {
          const connected = await wallet.connect();
          if (!connected) {
            throw new Error("Connection rejected by user");
          }
        }

        // Get accounts
        const accounts = await wallet.accounts();
        if (accounts.length === 0) {
          throw new Error("No accounts found in wallet");
        }

        // Set wallet and available accounts
        setSelectedWallet(wallet);
        setAvailableAccounts(accounts);

        // Save wallet preference
        localStorage.setItem(WALLET_STORAGE_KEY, wallet.name());

        // Setup listeners if supported
        if (walletSupportsFeature(wallet.name(), "listenAccountChanges")) {
          try {
            wallet.listenAccountChanges(async (newAddress: string) => {
              console.log("Account changed:", newAddress);
              // Reload accounts
              const newAccounts = await wallet.accounts();
              setAvailableAccounts(newAccounts);

              // Find the account with the new address
              const accountIndex = newAccounts.findIndex(
                (acc) => acc.address === newAddress
              );
              if (accountIndex !== -1 && selectAccountRef.current) {
                await selectAccountRef.current(accountIndex);
              }
            });
          } catch (err) {
            console.warn("Failed to setup account listener:", err);
          }
        }

        if (walletSupportsFeature(wallet.name(), "listenNetworkChanges")) {
          try {
            wallet.listenNetworkChanges((network: any) => {
              console.log("Network changed:", network);
              // Could add network state management here
            });
          } catch (err) {
            console.warn("Failed to setup network listener:", err);
          }
        }

        return accounts;
      } catch (err) {
        console.error("Failed to select wallet:", err);
        const errorMessage =
          err instanceof Error ? err.message : "Failed to connect wallet";
        setError(errorMessage);
        throw err;
      } finally {
        setIsConnecting(false);
      }
    },
    []
  );

  const selectAccount = useCallback(
    async (index: number) => {
      if (
        !availableAccounts ||
        index < 0 ||
        index >= availableAccounts.length
      ) {
        return;
      }

      const selectedAccount = availableAccounts[index];
      const accountAddress = selectedAccount.address;

      setSelectedAccountIndex(index);
      setAccount(selectedAccount);
      setAddress(accountAddress);

      // Validate network
      await validateNetwork(selectedAccount);

      // Save account preference
      const accountData = {
        accountIndex: index,
        address: accountAddress,
      };
      localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(accountData));
    },
    [availableAccounts, validateNetwork]
  );

  // Keep refs updated with latest callback versions
  useEffect(() => {
    selectWalletRef.current = selectWallet;
    selectAccountRef.current = selectAccount;
  });

  // Detect available wallets on mount with retry
  useEffect(() => {
    let isMounted = true;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const detectWalletsWithRetry = async (attemptNumber: number = 0) => {
      if (!isMounted) return;

      try {
        console.log(
          `[WalletContext] Detecting wallets (attempt ${attemptNumber + 1}/${WALLET_DETECTION_MAX_ATTEMPTS})...`
        );

        const wallets = await getWallets();

        if (!isMounted) return;

        console.log(
          "[WalletContext] Found wallets:",
          wallets.length > 0 ? wallets.map((w) => w.name()) : "none"
        );

        // Si on a trouvé des wallets OU si on a épuisé les tentatives
        if (wallets.length > 0 || attemptNumber >= WALLET_DETECTION_MAX_ATTEMPTS - 1) {
          setAvailableWallets(wallets);
          setIsDetecting(false);

          if (wallets.length === 0) {
            console.warn(
              "[WalletContext] No wallets detected after",
              attemptNumber + 1,
              "attempts"
            );
          }
          return;
        }

        // Retry après un délai
        console.log(
          `[WalletContext] No wallets found, retrying in ${WALLET_DETECTION_INTERVAL_MS}ms...`
        );
        timeoutId = setTimeout(() => {
          detectWalletsWithRetry(attemptNumber + 1);
        }, WALLET_DETECTION_INTERVAL_MS);

      } catch (err) {
        if (!isMounted) return;

        console.error(
          `[WalletContext] Error detecting wallets (attempt ${attemptNumber + 1}):`,
          err
        );

        // Retry même en cas d'erreur, sauf si dernière tentative
        if (attemptNumber < WALLET_DETECTION_MAX_ATTEMPTS - 1) {
          timeoutId = setTimeout(() => {
            detectWalletsWithRetry(attemptNumber + 1);
          }, WALLET_DETECTION_INTERVAL_MS);
        } else {
          setIsDetecting(false);
          setError("Failed to detect wallets");
        }
      }
    };

    detectWalletsWithRetry(0);

    // Cleanup
    return () => {
      isMounted = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, []);

  // Auto-reconnect to last used wallet after detection with retry
  useEffect(() => {
    // Conditions de base pour tenter la reconnexion
    if (hasAttemptedReconnect || isDetecting || selectedWallet) {
      return;
    }

    let isMounted = true;

    const attemptReconnectWithRetry = async () => {
      const savedWalletName = localStorage.getItem(WALLET_STORAGE_KEY);
      const savedAccountData = localStorage.getItem(ACCOUNT_STORAGE_KEY);

      // Pas de wallet sauvegardé = abandon
      if (!savedWalletName) {
        console.log("[WalletContext] No saved wallet found, skipping reconnect");
        setHasAttemptedReconnect(true);
        return;
      }

      // Boucle de retry interne (ne dépend PAS d'un state externe)
      for (let attemptNumber = 0; attemptNumber < RECONNECT_MAX_ATTEMPTS; attemptNumber++) {
        if (!isMounted) return;

        console.log(
          `[WalletContext] Auto-reconnect attempt ${attemptNumber + 1}/${RECONNECT_MAX_ATTEMPTS}`
        );

        // Attendre que des wallets soient disponibles (max 1s)
        let waitAttempts = 0;
        while (availableWallets.length === 0 && waitAttempts < 5 && isMounted) {
          console.log("[WalletContext] Waiting for wallets to be detected...");
          await new Promise((resolve) => setTimeout(resolve, 200));
          waitAttempts++;
        }

        if (!isMounted) return;

        // Si toujours pas de wallets après attente, abandonner
        if (availableWallets.length === 0) {
          console.warn("[WalletContext] No wallets available for reconnection");
          setHasAttemptedReconnect(true);
          return;
        }

        console.log(
          "[WalletContext] Searching for saved wallet:",
          savedWalletName,
          "in",
          availableWallets.map((w) => w.name())
        );

        const lastWallet = availableWallets.find(
          (w) => w.name().toUpperCase() === savedWalletName.toUpperCase()
        );

        // Wallet pas trouvé
        if (!lastWallet) {
          // Si c'est pas la dernière tentative, attendre avant retry
          if (attemptNumber < RECONNECT_MAX_ATTEMPTS - 1) {
            const delay = RECONNECT_RETRY_DELAYS[attemptNumber] || 800;
            console.log(
              `[WalletContext] Saved wallet "${savedWalletName}" not found yet, retrying in ${delay}ms... (${availableWallets.length} wallets available)`
            );
            await new Promise((resolve) => setTimeout(resolve, delay));
            continue;
          }

          // Dernière tentative échouée
          console.warn(
            `[WalletContext] Saved wallet "${savedWalletName}" not found after ${attemptNumber + 1} attempts. Available wallets:`,
            availableWallets.map((w) => w.name())
          );
          setHasAttemptedReconnect(true);
          return;
        }

        // Wallet trouvé, tenter la connexion
        try {
          setIsReconnecting(true);
          console.log(
            `[WalletContext] Reconnecting to wallet: ${lastWallet.name()}...`
          );

          // Vérifier que la ref est valide
          if (!selectWalletRef.current) {
            throw new Error("selectWalletRef is not initialized");
          }

          const accounts = await selectWalletRef.current(lastWallet);

          if (!isMounted) return;

          if (!accounts || accounts.length === 0) {
            throw new Error("No accounts returned from wallet");
          }

          console.log(
            "[WalletContext] Successfully reconnected with",
            accounts.length,
            "accounts"
          );

          // Restaurer le compte sauvegardé
          if (savedAccountData) {
            try {
              const { accountIndex, address: savedAddress } =
                JSON.parse(savedAccountData);

              console.log("[WalletContext] Attempting to restore account:", {
                accountIndex,
                savedAddress,
                availableAccounts: accounts.length,
              });

              if (
                accountIndex >= 0 &&
                accountIndex < accounts.length &&
                accounts[accountIndex].address === savedAddress
              ) {
                console.log(
                  `[WalletContext] Restoring saved account at index ${accountIndex}`
                );

                if (!selectAccountRef.current) {
                  throw new Error("selectAccountRef is not initialized");
                }

                await selectAccountRef.current(accountIndex);
              } else {
                console.warn(
                  "[WalletContext] Saved account mismatch, using first account"
                );
                // Fallback au premier compte si unique
                if (accounts.length === 1 && selectAccountRef.current) {
                  await selectAccountRef.current(0);
                }
              }
            } catch (parseErr) {
              console.error(
                "[WalletContext] Failed to parse saved account data:",
                parseErr
              );
              if (accounts.length === 1 && selectAccountRef.current) {
                await selectAccountRef.current(0);
              }
            }
          } else {
            // Auto-sélection si un seul compte
            if (accounts.length === 1 && selectAccountRef.current) {
              console.log("[WalletContext] Auto-selecting single account");
              await selectAccountRef.current(0);
            }
          }

          // Succès!
          setHasAttemptedReconnect(true);
          setIsReconnecting(false);
          return;

        } catch (err) {
          if (!isMounted) return;

          console.error(
            `[WalletContext] Reconnect attempt ${attemptNumber + 1} failed:`,
            err
          );

          // Retry si pas dernière tentative
          if (attemptNumber < RECONNECT_MAX_ATTEMPTS - 1) {
            const delay = RECONNECT_RETRY_DELAYS[attemptNumber] || 800;
            console.log(`[WalletContext] Retrying reconnect in ${delay}ms...`);
            setIsReconnecting(false);
            await new Promise((resolve) => setTimeout(resolve, delay));
            continue;
          }

          // Échec définitif après tous les retries
          console.error(
            `[WalletContext] Failed to reconnect after ${attemptNumber + 1} attempts, clearing saved wallet`
          );
          localStorage.removeItem(WALLET_STORAGE_KEY);
          localStorage.removeItem(ACCOUNT_STORAGE_KEY);
          setHasAttemptedReconnect(true);
          setIsReconnecting(false);
        }
      }
    };

    attemptReconnectWithRetry();

    // Cleanup
    return () => {
      isMounted = false;
    };
  }, [availableWallets, isDetecting, selectedWallet, hasAttemptedReconnect]);

  const disconnect = useCallback(() => {
    if (
      selectedWallet &&
      walletSupportsFeature(selectedWallet.name(), "disconnect")
    ) {
      try {
        selectedWallet.disconnect?.();
      } catch (err) {
        console.warn("Failed to disconnect:", err);
      }
    }

    setSelectedWallet(null);
    setAvailableAccounts(null);
    setSelectedAccountIndex(null);
    setAccount(null);
    setAddress(null);
    localStorage.removeItem(WALLET_STORAGE_KEY);
    localStorage.removeItem(ACCOUNT_STORAGE_KEY);
  }, [selectedWallet]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: WalletContextType = {
    availableWallets,
    isDetecting,
    selectedWallet,
    availableAccounts,
    selectedAccountIndex,
    account,
    address,
    isConnected: (!!selectedWallet && !!account) || isReconnecting,
    isConnecting,
    isCorrectNetwork,
    networkError,
    selectWallet,
    selectAccount,
    disconnect,
    error,
    clearError,
  };

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
};
