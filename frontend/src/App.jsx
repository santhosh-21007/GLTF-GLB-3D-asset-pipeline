import React, { useState } from 'react';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import AssetsPage from './pages/AssetsPage';
import AssetDetailsPage from './pages/AssetDetailsPage';
import ReportsPage from './pages/ReportsPage';
import PipelinePage from './pages/PipelinePage';
import Home from './pages/Home';
import UploadPanel from './components/UploadPanel';
import WelcomeLanding from './pages/WelcomeLanding';
import ClickSpark from './components/ClickSpark';
import { getCurrentUser, DEMO_USERS } from './services/auth';

export default function App() {
  // First page opened is the Welcome Landing screen
  const [activeTab, setActiveTab] = useState('welcome');
  const [currentUser, setAuthUser] = useState(getCurrentUser() || DEMO_USERS[0]);
  const [selectedAsset, setSelectedAsset] = useState(null);

  const handleSelectAsset = (asset, subAction) => {
    setSelectedAsset(asset);
    setActiveTab('details');
  };

  const handleUploadSuccess = (uploadedAsset) => {
    setSelectedAsset(uploadedAsset);
    setActiveTab('details');
  };

  const handleUpdateAsset = (updatedAsset) => {
    setSelectedAsset(updatedAsset);
  };

  const handleLogout = () => {
    setActiveTab('welcome');
  };

  // Determine active view
  const renderActiveView = () => {
    // 1. First Page: Welcome Landing with Particle Text animation & Enter button
    if (activeTab === 'welcome') {
      return (
        <WelcomeLanding
          onEnter={() => setActiveTab('dashboard')}
        />
      );
    }

    // 2. Main Application Workspace: Dashboard, Pipeline, Asset Library, Viewer & Reports
    return (
      <div className="app-container" style={{ flexDirection: 'column', minHeight: '100vh' }}>
        {/* Top Navbar: Navigation only at top of the page for all roles */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentUser={currentUser}
          onLogout={handleLogout}
        />

        {/* Main Content Area */}
        <div className="main-content" style={{ width: '100%' }}>
          <main className="page-body">
            {activeTab === 'home' && (
              <Home onGetStarted={(tab) => setActiveTab(tab)} />
            )}

            {activeTab === 'dashboard' && (
              <DashboardPage
                onNavigate={(tab) => setActiveTab(tab)}
                onSelectAsset={handleSelectAsset}
              />
            )}

            {activeTab === 'upload' && (
              <UploadPanel onUploadSuccess={handleUploadSuccess} />
            )}

            {activeTab === 'assets' && (
              <AssetsPage
                onSelectAsset={handleSelectAsset}
                onUploadClick={() => setActiveTab('upload')}
              />
            )}

            {activeTab === 'details' && selectedAsset && (
              <AssetDetailsPage
                asset={selectedAsset}
                onBack={() => setActiveTab('assets')}
                onUpdateAsset={handleUpdateAsset}
              />
            )}

            {activeTab === 'reports' && <ReportsPage />}

            {activeTab === 'pipeline' && (
              <PipelinePage onSelectAsset={handleSelectAsset} />
            )}
          </main>
        </div>
      </div>
    );
  };

  return (
    <ClickSpark
      sparkColor={activeTab === 'welcome' ? '#ffffff' : '#38bdf8'}
      sparkSize={10}
      sparkRadius={15}
      sparkCount={8}
      duration={400}
    >
      {renderActiveView()}
    </ClickSpark>
  );
}
