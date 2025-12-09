
import React from 'react';
import { ViewState } from '../types';
import { Search, Map, ShieldAlert, BarChart3, Activity, Sun, Moon, ScanLine, Network } from 'lucide-react';

interface Props {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  isDark: boolean;
  toggleTheme: () => void;
  onGoHome: () => void;
}

const Navigation: React.FC<Props> = ({ currentView, setView, isDark, toggleTheme, onGoHome }) => {
  const navItems = [
    { id: ViewState.SEARCH, label: 'Analysis', icon: Search },
    { id: ViewState.MAP, label: 'Geo-Nav', icon: Map },
    { id: ViewState.NETWORK, label: 'Network', icon: Network },
    { id: ViewState.RECEIPT, label: 'Bill Parser', icon: ScanLine },
    { id: ViewState.ADVOCACY, label: 'Advocacy', icon: ShieldAlert },
    { id: ViewState.DASHBOARD, label: 'Reports', icon: BarChart3 },
  ];

  return (
    <nav className="w-full bg-white dark:bg-black text-black dark:text-white border-b border-black dark:border-white sticky top-0 z-50">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="flex items-center cursor-pointer gap-2 group" 
            onClick={onGoHome}
          >
            <Activity className="h-6 w-6" strokeWidth={2.5} />
            <span className="text-lg font-bold tracking-tighter group-hover:opacity-70 transition-opacity">
                OPEN_HEALTH
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className={`flex items-center px-4 py-2 text-xs font-bold uppercase tracking-wide transition-all ${
                    currentView === item.id
                      ? 'bg-black dark:bg-white text-white dark:text-black'
                      : 'text-neutral-500 hover:text-black dark:hover:text-white'
                  }`}
                >
                  <item.icon className="h-4 w-4 mr-2" strokeWidth={2} />
                  {item.label}
                </button>
              ))}
            </div>
            
            <div className="h-4 w-px bg-neutral-300 dark:bg-neutral-700 hidden md:block"></div>

            <button 
                onClick={toggleTheme}
                className="hover:opacity-60 transition-opacity"
            >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Nav */}
      <div className="md:hidden flex border-t border-black dark:border-white">
         {navItems.map((item) => (
            <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex-1 flex flex-col items-center justify-center p-3 text-[10px] font-bold uppercase border-r border-black dark:border-white last:border-r-0 ${
                  currentView === item.id
                    ? 'bg-black dark:bg-white text-white dark:text-black'
                    : 'text-neutral-500'
                }`}
            >
                <item.icon className="h-4 w-4 mb-1" strokeWidth={2} />
                {item.label}
            </button>
        ))}
      </div>
    </nav>
  );
};

export default Navigation;
