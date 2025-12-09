
import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import DrugAnalysis from './components/DrugAnalysis';
import MapNavigator from './components/MapNavigator';
import Advocacy from './components/Advocacy';
import Reports from './components/Reports';
import LandingPage from './components/LandingPage';
import ReceiptAnalysis from './components/ReceiptAnalysis';
import NetworkChecker from './components/NetworkChecker';
import { ViewState, AdvocacyContextType, DrugAnalysisResult, PharmacyEstimate, Pharmacy, AnalysisMode } from './types';

const App: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.SEARCH);
  const [isDark, setIsDark] = useState(false);
  const [searchContext, setSearchContext] = useState({ drug: '', location: '', mode: 'DRUG' as AnalysisMode | undefined });
  const [analysisData, setAnalysisData] = useState<DrugAnalysisResult | null>(null);
  const [drugImage, setDrugImage] = useState<string | null>(null);
  const [foundPharmacies, setFoundPharmacies] = useState<PharmacyEstimate[]>([]);
  const [mapResults, setMapResults] = useState<Pharmacy[]>([]);
  const [advocacyContext, setAdvocacyContext] = useState<AdvocacyContextType>({});

  useEffect(() => {
    if (isDark) { document.documentElement.classList.add('dark'); } 
    else { document.documentElement.classList.remove('dark'); }
  }, [isDark]);

  const handleNavigateToMap = (drug: string, location: string, pharmacies: PharmacyEstimate[]) => {
    if (drug !== searchContext.drug || location !== searchContext.location) { setMapResults([]); }
    setSearchContext({ drug, location, mode: searchContext.mode });
    setFoundPharmacies(pharmacies);
    setCurrentView(ViewState.MAP);
  };

  const handleNavigateToAdvocacy = (drug: string, price: number, pharmacy: string) => {
    setAdvocacyContext({ contextType: 'DRUG', drug, price, pharmacy });
    setCurrentView(ViewState.ADVOCACY);
  };

  const handleDisputeBill = (facility: string, amount: number, issues: string) => {
      setAdvocacyContext({ contextType: 'BILL', facility, price: amount, billingIssues: issues });
      setCurrentView(ViewState.ADVOCACY);
  }

  const handleAnalyzeItem = (name: string, mode: AnalysisMode) => {
      setSearchContext({ drug: name, location: searchContext.location || '', mode });
      setAnalysisData(null); 
      setDrugImage(null);
      setCurrentView(ViewState.SEARCH);
  };

  const handleGoHome = () => {
    setHasStarted(false);
    setCurrentView(ViewState.SEARCH);
  };

  if (!hasStarted) {
    return <LandingPage onStart={() => setHasStarted(true)} isDark={isDark} toggleTheme={() => setIsDark(!isDark)} />;
  }

  return (
    <div className={`min-h-screen font-sans antialiased flex flex-col fade-in transition-colors duration-300 ${isDark ? 'bg-black text-white' : 'bg-white text-black'}`}>
      <Navigation 
        currentView={currentView} 
        setView={setCurrentView} 
        isDark={isDark} 
        toggleTheme={() => setIsDark(!isDark)} 
        onGoHome={handleGoHome}
      />
      
      <main className="flex-1 overflow-hidden flex flex-col">
        {currentView === ViewState.SEARCH && (
            <DrugAnalysis 
                onNavigateToMap={handleNavigateToMap} 
                onNavigateToAdvocacy={handleNavigateToAdvocacy}
                initialDrug={searchContext.drug}
                initialLocation={searchContext.location}
                initialMode={searchContext.mode}
                analysisData={analysisData}
                setAnalysisData={setAnalysisData}
                imageUrl={drugImage}
                setImageUrl={setDrugImage}
            />
        )}
        {currentView === ViewState.MAP && (
            <MapNavigator 
                initialDrug={searchContext.drug} 
                initialLocation={searchContext.location} 
                foundPharmacies={foundPharmacies}
                mapPharmacies={mapResults}
                setMapPharmacies={setMapResults}
            />
        )}
        {currentView === ViewState.RECEIPT && (
            <ReceiptAnalysis 
                onDisputeBill={handleDisputeBill} 
                onAnalyzeItem={handleAnalyzeItem}
            />
        )}
        {currentView === ViewState.NETWORK && (
            <NetworkChecker />
        )}
        {currentView === ViewState.ADVOCACY && (
            <Advocacy initialContext={advocacyContext} />
        )}
        {currentView === ViewState.DASHBOARD && <Reports />}
      </main>
    </div>
  );
};

export default App;
