import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AlertProvider } from './contexts/AlertContext';
import { Web3Provider } from './contexts/Web3Context';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import Governance from './pages/Governance';
import Alerts from './pages/Alerts';
import WalletAnalysis from './pages/WalletAnalysis';
import AIChat from './pages/AIChat';
import './index.css';

function App() {
  return (
    <Web3Provider>
      <AlertProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/governance" element={<Governance />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/wallet-analysis" element={<WalletAnalysis />} />
              <Route path="/ai-chat" element={<AIChat />} />
            </Routes>
          </Layout>
        </Router>
      </AlertProvider>
    </Web3Provider>
  );
}

export default App;