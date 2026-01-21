
import React, { useState } from 'react';
import { 
  Home, 
  Terminal, 
  BarChart3, 
  AlertTriangle, 
  Database, 
  Settings2, 
  Menu, 
  X,
  Search,
  Bell,
  User
} from 'lucide-react';
import { AppView } from './types';
import Dashboard from './views/Dashboard';
import CMDConfig from './views/CMDConfig';
import RekapData from './views/RekapData';
import FalloutManager from './views/FalloutManager';
import DataGpon from './views/DataGpon';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: AppView.HOME, label: 'Beranda', icon: <Home size={20} /> },
    { id: AppView.CMD_CONFIG, label: 'Konfig seperti CMD', icon: <Terminal size={20} /> },
    { id: AppView.REKAP_DATA, label: 'Rekap Data', icon: <BarChart3 size={20} /> },
    { id: AppView.ALTER_FALLOUT, label: 'Alter Fallout', icon: <Settings2 size={20} /> },
    { id: AppView.DATA_GPON, label: 'Data Gpon', icon: <Database size={20} /> },
    { id: AppView.FALLOUT, label: 'Data Fallout', icon: <AlertTriangle size={20} /> },
  ];

  const renderView = () => {
    switch (currentView) {
      case AppView.HOME: return <Dashboard />;
      case AppView.CMD_CONFIG: return <CMDConfig />;
      case AppView.REKAP_DATA: return <RekapData />;
      case AppView.ALTER_FALLOUT: 
      case AppView.FALLOUT: return <FalloutManager viewType={currentView} />;
      case AppView.DATA_GPON: return <DataGpon />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside 
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-[#2c3e50] text-slate-300 transition-all duration-300 flex flex-col z-50`}
      >
        <div className="p-6 flex items-center justify-between">
          <h1 className={`font-bold text-xl text-white truncate ${!sidebarOpen && 'hidden'}`}>
            NETOPS HUB
          </h1>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 hover:bg-slate-700 rounded transition-colors"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          <div className={`text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2 ${!sidebarOpen && 'hidden'}`}>
            Menu Utama
          </div>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center gap-4 px-3 py-3 rounded-lg transition-all ${
                currentView === item.id 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'hover:bg-slate-700 text-slate-400'
              }`}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              <span className={`font-medium truncate ${!sidebarOpen && 'hidden'}`}>
                {item.label}
              </span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
              JD
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-white truncate">John Doe</p>
                <p className="text-xs text-slate-400 truncate">Senior Engineer</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center bg-slate-100 rounded-full px-4 py-2 w-96 max-md:hidden">
            <Search size={18} className="text-slate-400 mr-2" />
            <input 
              type="text" 
              placeholder="Cari data, ID, atau perintah..."
              className="bg-transparent border-none outline-none text-sm w-full"
            />
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <button className="flex items-center gap-2 p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <User size={20} className="text-slate-500" />
              <span className="text-sm font-medium text-slate-700 max-sm:hidden">Admin Console</span>
            </button>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-auto p-8">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
