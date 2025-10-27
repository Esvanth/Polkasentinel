import React, { createContext, useContext, useState } from 'react';

const Web3Context = createContext();

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

export const Web3Provider = ({ children }) => {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  const connectWallet = async () => {
    // Mock wallet connection for demo
    const mockAccounts = [
      {
        address: '15Xy8C4QEft6c6KJExD8PwGQTGwpmcZ4Q8QjJ5Uq7GqUkLpV',
        name: 'Main Wallet',
        balance: 124.56
      },
      {
        address: '14KqQk1mniS8spSHUZqCq3cYYtYedBKdGQJLGhtuR9SgqWvE',
        name: 'Staking Wallet',
        balance: 89.12
      }
    ];

    setAccounts(mockAccounts);
    setSelectedAccount(mockAccounts[0]);
    setIsConnected(true);
  };

  const disconnectWallet = () => {
    setAccounts([]);
    setSelectedAccount(null);
    setIsConnected(false);
  };

  const selectAccount = (account) => {
    setSelectedAccount(account);
  };

  const value = {
    accounts,
    selectedAccount,
    isConnected,
    connectWallet,
    disconnectWallet,
    selectAccount
  };

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  );
};