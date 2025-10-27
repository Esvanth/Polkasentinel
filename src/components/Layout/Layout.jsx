import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAlerts } from '../../contexts/AlertContext';
import { useWeb3 } from '../../contexts/Web3Context';
import { 
  LayoutDashboard, 
  Shield, 
  Bell, 
  Wallet, 
  MessageSquare,
  AlertTriangle,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';

const Layout = ({ children }) => {
  const location = useLocation();
  const { unreadCount, criticalCount, wsConnected } = useAlerts();
  const { isConnected, selectedAccount, connectWallet, disconnectWallet } = useWeb3();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Governance', href: '/governance', icon: Shield },
    { name: 'Alerts', href: '/alerts', icon: Bell },
    { name: 'Wallet Analysis', href: '/wallet-analysis', icon: Wallet },
    { name: 'AI Chat', href: '/ai-chat', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar for desktop */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4">
          <div className="flex h-16 shrink-0 items-center">
            <div className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-purple-600" />
              <span className="text-xl font-bold text-gray-900">PolkaSentinel</span>
            </div>
          </div>
          <nav className="flex flex-1 flex-col">
            <ul role="list" className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul role="list" className="-mx-2 space-y-1">
                  {navigation.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.href;
                    
                    return (
                      <li key={item.name}>
                        <Link
                          to={item.href}
                          className={`group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold ${
                            isActive
                              ? 'bg-purple-50 text-purple-600'
                              : 'text-gray-700 hover:text-purple-600 hover:bg-gray-50'
                          }`}
                        >
                          <Icon className="h-6 w-6 shrink-0" />
                          {item.name}
                          {item.name === 'Alerts' && unreadCount > 0 && (
                            <span className="ml-auto bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                              {unreadCount}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
              
              {/* Connection Status */}
              <li className="mt-auto">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">WebSocket:</span>
                  <span className={`px-2 py-1 rounded ${
                    wsConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {wsConnected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
                
                {/* Critical Alerts Banner */}
                {criticalCount > 0 && (
                  <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="flex items-center">
                      <AlertTriangle className="h-4 w-4 text-red-500 mr-2" />
                      <span className="text-sm font-medium text-red-800">
                        {criticalCount} Critical Alert{criticalCount !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                )}
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden">
          <div className="fixed inset-0 z-50 bg-gray-900/80" />
          <div className="fixed inset-0 z-50 flex">
            <div className="relative mr-16 flex w-full max-w-xs flex-1">
              <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-4">
                <div className="flex h-16 shrink-0 items-center">
                  <Shield className="h-8 w-8 text-purple-600" />
                  <span className="text-xl font-bold text-gray-900 ml-2">PolkaSentinel</span>
                </div>
                <nav className="flex flex-1 flex-col">
                  <ul role="list" className="flex flex-1 flex-col gap-y-7">
                    <li>
                      <ul role="list" className="-mx-2 space-y-1">
                        {navigation.map((item) => {
                          const Icon = item.icon;
                          const isActive = location.pathname === item.href;
                          
                          return (
                            <li key={item.name}>
                              <Link
                                to={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold ${
                                  isActive
                                    ? 'bg-purple-50 text-purple-600'
                                    : 'text-gray-700 hover:text-purple-600 hover:bg-gray-50'
                                }`}
                              >
                                <Icon className="h-6 w-6 shrink-0" />
                                {item.name}
                                {item.name === 'Alerts' && unreadCount > 0 && (
                                  <span className="ml-auto bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                                    {unreadCount}
                                  </span>
                                )}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top header */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button 
            type="button" 
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6 justify-end">
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              {/* Wallet Connection */}
              {isConnected ? (
                <div className="flex items-center space-x-3">
                  <div className="text-sm text-gray-700">
                    {selectedAccount?.name}
                  </div>
                  <button
                    onClick={disconnectWallet}
                    className="rounded-md bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-900 hover:bg-gray-200"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <button
                  onClick={connectWallet}
                  className="rounded-md bg-purple-600 px-3 py-2 text-sm font-semibold text-white hover:bg-purple-500"
                >
                  Connect Wallet
                </button>
              )}
            </div>
          </div>
        </div>

        <main className="py-8">
          <div className="px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;