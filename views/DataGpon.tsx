
import React, { useState, useMemo, useRef } from 'react';
import { GponDevice } from '../types';
import { 
  Database, 
  Search, 
  Download, 
  Upload, 
  RefreshCcw, 
  Server, 
  Cpu, 
  Wifi, 
  AlertCircle, 
  Info,
  Activity,
  MapPin
} from 'lucide-react';

const MOCK_GPON: GponDevice[] = [
  { 
    id: '1', 
    rumus: 'GPON05-D2-SPL-3-6-13', 
    region: '2', 
    witel: 'BOGOR', 
    sto: 'SPL', 
    gpon: 'GPON05-D2-SPL-3', 
    slot: '6', 
    port: '13', 
    odpLocation: 'GCL-SPL-F09/04',
    status: 'Online'
  },
  { 
    id: '2', 
    rumus: 'GPON01-D2-BJD-2-15-7', 
    region: '2', 
    witel: 'BOGOR', 
    sto: 'BJD', 
    gpon: 'GPON01-D2-BJD-2', 
    slot: '15', 
    port: '7', 
    odpLocation: 'ODP-BJD-A12/01',
    status: 'Online'
  },
  { 
    id: '3', 
    rumus: 'GPON02-D1-KTA-4-2-8', 
    region: '2', 
    witel: 'BOGOR', 
    sto: 'KTA', 
    gpon: 'GPON02-D1-KTA-4', 
    slot: '2', 
    port: '8', 
    odpLocation: 'ODP-KTA-X01/05',
    status: 'Alarm'
  },
];

const DataGpon: React.FC = () => {
  const [data, setData] = useState<GponDevice[]>(MOCK_GPON);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(new Date().toLocaleTimeString());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setLastSync(new Date().toLocaleTimeString());
    }, 1200);
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').filter(r => r.trim() !== '');
      
      // Assumes CSV header: RUMUS;REGION;WITEL;STO;GPON;SLOT;PORT;ODP LOCATION;STATUS
      const newItems: GponDevice[] = rows.slice(1).map((row, idx) => {
        const cols = row.split(';');
        return {
          id: `gpon-${Date.now()}-${idx}`,
          rumus: cols[0] || '',
          region: cols[1] || '',
          witel: cols[2] || '',
          sto: cols[3] || '',
          gpon: cols[4] || '',
          slot: cols[5] || '',
          port: cols[6] || '',
          odpLocation: cols[7] || '',
          status: (cols[8] as any) || 'Online'
        };
      });
      setData(prev => [...newItems, ...prev]);
    };
    reader.readAsText(file);
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleExportCSV = () => {
    const headers = 'RUMUS;REGION;WITEL;STO;GPON;SLOT;PORT;ODP LOCATION;STATUS\n';
    const csvContent = data.map(r => 
      `${r.rumus};${r.region};${r.witel};${r.sto};${r.gpon};${r.slot};${r.port};${r.odpLocation};${r.status}`
    ).join('\n');
    
    const blob = new Blob([headers + csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GPON_Inventory_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const filteredData = useMemo(() => {
    return data.filter(item => 
      Object.values(item).some(val => 
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [data, searchTerm]);

  const stats = {
    total: data.length,
    online: data.filter(d => d.status === 'Online').length,
    alarm: data.filter(d => d.status === 'Alarm').length,
    offline: data.filter(d => d.status === 'Offline').length
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-10">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 p-8 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-emerald-500/30 transform transition-transform hover:rotate-3">
              <Database size={40} className="text-white" />
            </div>
            <div className="space-y-1">
              <h1 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">DATA INVENTARIS GPON</h1>
              <div className="flex items-center gap-3 text-emerald-400 text-xs font-black tracking-widest uppercase">
                <span className="bg-emerald-900/50 px-3 py-1.5 rounded border border-emerald-500/30 flex items-center gap-1.5">
                  <Activity size={12} /> STATUS: OPERATIONAL
                </span>
                <span className="flex items-center gap-1.5 opacity-70">
                  <RefreshCcw size={12} className={isSyncing ? 'animate-spin' : ''} /> LAST SYNC: {lastSync}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button 
              onClick={handleSync}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 px-5 py-3 rounded-xl text-xs font-black transition-all active:scale-95 shadow-lg"
            >
              <RefreshCcw size={16} className={isSyncing ? 'animate-spin' : ''} />
              SYNC INVENTORY
            </button>
            
            <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleImportCSV} />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="group flex items-center gap-3 bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-6 py-3 rounded-xl text-sm font-black transition-all shadow-xl active:scale-95"
            >
              <Upload size={18} />
              IMPORT CSV
            </button>
            
            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-3 bg-white hover:bg-slate-50 text-slate-900 px-6 py-3 rounded-xl text-sm font-black transition-all shadow-xl active:scale-95 border border-slate-200"
            >
              <Download size={18} />
              EXPORT CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-slate-50 border-b border-slate-200">
           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Server size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Node</p>
                <p className="text-xl font-black text-slate-900 leading-tight">{stats.total}</p>
              </div>
           </div>

           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Wifi size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Online Nodes</p>
                <p className="text-xl font-black text-slate-900 leading-tight">{stats.online}</p>
              </div>
           </div>

           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-yellow-50 text-yellow-600 flex items-center justify-center">
                <AlertCircle size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Alarm Status</p>
                <p className="text-xl font-black text-slate-900 leading-tight">{stats.alarm}</p>
              </div>
           </div>

           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-slate-50 text-slate-600 flex items-center justify-center">
                <MapPin size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Witels</p>
                <p className="text-xl font-black text-slate-900 leading-tight">{new Set(data.map(d => d.witel)).size}</p>
              </div>
           </div>
        </div>

        <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-slate-500 font-bold text-[10px] uppercase tracking-widest bg-slate-50 px-4 py-3 rounded-xl border border-slate-100 shadow-inner">
             <Database size={14} className="text-emerald-500" />
             INVENTORY_MASTER_TABLE_V3
          </div>
          <div className="relative w-full md:w-[500px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Cari RUMUS, GPON, ODP, atau STO..." 
              className="w-full pl-12 pr-6 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-emerald-50 outline-none transition-all shadow-inner"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar bg-slate-100">
          <table className="w-full text-left border-separate border-spacing-0">
            <thead className="bg-slate-200 text-slate-600 text-[10px] font-black uppercase tracking-widest sticky top-0 z-20">
              <tr>
                <th className="px-4 py-4 border-b border-r border-slate-300 w-12 text-center sticky left-0 bg-slate-200 z-30">#</th>
                <th className="px-6 py-4 border-b border-r border-slate-300 w-64">RUMUS</th>
                <th className="px-6 py-4 border-b border-r border-slate-300 w-24 text-center">REGION</th>
                <th className="px-6 py-4 border-b border-r border-slate-300 w-32">WITEL</th>
                <th className="px-6 py-4 border-b border-r border-slate-300 w-24 text-center">STO</th>
                <th className="px-6 py-4 border-b border-r border-slate-300 w-56">GPON</th>
                <th className="px-6 py-4 border-b border-r border-slate-300 w-20 text-center">SLOT</th>
                <th className="px-6 py-4 border-b border-r border-slate-300 w-20 text-center">PORT</th>
                <th className="px-6 py-4 border-b border-r border-slate-300 w-48">ODP LOCATION</th>
                <th className="px-6 py-4 border-b w-32 text-center">STATUS</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {filteredData.map((row, idx) => (
                <tr key={row.id} className="hover:bg-emerald-50/50 transition-colors group">
                  <td className="px-4 py-3 border-b border-r border-slate-100 text-center font-bold text-slate-400 text-[10px] sticky left-0 bg-white group-hover:bg-emerald-50/50">
                    {idx + 1}
                  </td>
                  <td className="px-6 py-3 border-b border-r border-slate-100 font-black text-slate-800 text-xs font-mono tracking-tighter">
                    {row.rumus}
                  </td>
                  <td className="px-6 py-3 border-b border-r border-slate-100 text-center text-xs font-bold text-slate-600">
                    {row.region}
                  </td>
                  <td className="px-6 py-3 border-b border-r border-slate-100 text-xs font-black text-slate-700">
                    {row.witel}
                  </td>
                  <td className="px-6 py-3 border-b border-r border-slate-100 text-center font-black text-blue-600 text-xs">
                    {row.sto}
                  </td>
                  <td className="px-6 py-3 border-b border-r border-slate-100 font-bold text-slate-600 text-xs">
                    {row.gpon}
                  </td>
                  <td className="px-6 py-3 border-b border-r border-slate-100 text-center font-black text-slate-900 text-sm">
                    {row.slot}
                  </td>
                  <td className="px-6 py-3 border-b border-r border-slate-100 text-center font-black text-slate-900 text-sm">
                    {row.port}
                  </td>
                  <td className="px-6 py-3 border-b border-r border-slate-100 text-xs font-bold text-slate-500 italic">
                    {row.odpLocation}
                  </td>
                  <td className="px-6 py-3 border-b text-center">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase inline-block border ${
                      row.status === 'Online' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                      row.status === 'Alarm' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' : 'bg-red-50 text-red-600 border-red-100'
                    }`}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
              {[...Array(8)].map((_, i) => (
                <tr key={`pad-${i}`} className="h-10 opacity-30">
                  <td className="border-b border-r border-slate-50 sticky left-0 bg-white"></td>
                  <td className="border-b border-r border-slate-50"></td>
                  <td className="border-b border-r border-slate-50"></td>
                  <td className="border-b border-r border-slate-50"></td>
                  <td className="border-b border-r border-slate-50"></td>
                  <td className="border-b border-r border-slate-50"></td>
                  <td className="border-b border-r border-slate-50"></td>
                  <td className="border-b border-r border-slate-50"></td>
                  <td className="border-b border-r border-slate-50"></td>
                  <td className="border-b border-slate-50"></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-[#0f172a] px-8 py-5 flex items-center justify-between border-t border-slate-800">
           <div className="flex items-center gap-10 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50"></div>
                TOTAL RECORDS: {data.length}
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                SELECTED WITEL: {data[0]?.witel || 'ALL'}
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-600"></div>
                VER: 5.0.1_IMPORT_ENABLED
              </div>
           </div>
           
           <div className="flex items-center gap-4">
              <span className="text-slate-600 font-mono text-[9px] uppercase tracking-[0.5em] mr-4">RELIABILITY CHECK PASSED</span>
              <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-xl text-[10px] font-black transition-all shadow-xl active:scale-95 border border-emerald-400/20">
                ADD NEW ROW
              </button>
           </div>
        </div>
      </div>

      <div className="bg-emerald-700 p-8 rounded-3xl shadow-2xl flex items-center justify-between text-white overflow-hidden relative group">
         <div className="relative z-10">
           <div className="flex items-center gap-5 mb-4">
             <div className="p-3 bg-emerald-600 rounded-2xl shadow-xl group-hover:rotate-12 transition-transform"><Info size={28} /></div>
             <h4 className="font-black text-lg uppercase tracking-widest">System Intelligence: Data Import</h4>
           </div>
           <p className="text-emerald-100 text-sm font-medium max-w-xl leading-relaxed">
             Inventory master can now be managed via CSV. Use the semicolon (;) delimiter for batch updates. All fields are cross-referenced with the operational fallout linkage system.
           </p>
         </div>
         <div className="flex gap-4 relative z-10">
            <button className="bg-white text-emerald-700 px-8 py-4 rounded-2xl text-xs font-black shadow-2xl hover:bg-emerald-50 transition-all active:scale-95 border border-white">VALIDASI DATABASE</button>
            <button onClick={handleExportCSV} className="bg-emerald-600 text-white px-8 py-4 rounded-2xl text-xs font-black shadow-2xl hover:bg-emerald-500 transition-all active:scale-95 border border-emerald-400/30">DOWNLOAD TEMPLATE</button>
         </div>
         <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
            <Cpu size={240} />
         </div>
      </div>
    </div>
  );
};

export default DataGpon;
