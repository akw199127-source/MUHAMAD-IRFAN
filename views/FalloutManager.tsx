
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { AppView } from '../types';
import { 
  Search, 
  RefreshCw, 
  ShieldAlert, 
  Wrench, 
  Zap, 
  Upload, 
  Activity,
  Server,
  Cpu,
  Layers,
  Info,
  Download,
  AlertTriangle,
  Link as LinkIcon,
  CheckCircle2
} from 'lucide-react';

interface TechnicalFalloutRecord {
  id: string;
  rumus: string;
  ipOlt: string;
  oltName: string;
  slot: string;
  port: string;
  vlan: string;
  portId: string;
}

const INITIAL_TECHNICAL_FALLOUT: TechnicalFalloutRecord[] = [
  { id: '1', rumus: 'GPON05-D2-SPL-3-6-13', ipOlt: '172.28.114.56', oltName: 'GPON05-D2-SPL-3', slot: '6', port: '13', vlan: '2806', portId: '2603304-5222584' },
  { id: '2', rumus: 'GPON01-D2-BJD-2-15-7', ipOlt: '172.28.114.60', oltName: 'GPON01-D2-BJD-2', slot: '15', port: '7', vlan: '1257', portId: '2603304-5222585' },
  { id: '3', rumus: 'GPON02-D1-KTA-4-2-8', ipOlt: '172.28.114.65', oltName: 'GPON02-D1-KTA-4', slot: '2', port: '8', vlan: '3053', portId: '2603304-5222586' },
];

interface Props {
  viewType: AppView;
}

const FalloutManager: React.FC<Props> = ({ viewType }) => {
  const [falloutData, setFalloutData] = useState<TechnicalFalloutRecord[]>(INITIAL_TECHNICAL_FALLOUT);
  const [filter, setFilter] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(new Date().toLocaleTimeString());
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [headerConfig, setHeaderConfig] = useState({
    service: 'TIF2025121814458-ARTHANET_122373231930_INTERNET_OLO',
    ipOlt: '172.28.114.56',
    slot: '6',
    port: '13'
  });

  const [matchedRecord, setMatchedRecord] = useState<TechnicalFalloutRecord | null>(null);

  const isAlterView = viewType === AppView.ALTER_FALLOUT;

  useEffect(() => {
    if (isAlterView) {
      const match = falloutData.find(item => 
        item.ipOlt === headerConfig.ipOlt && 
        item.slot === headerConfig.slot && 
        item.port === headerConfig.port
      );
      
      if (match) {
        setMatchedRecord(match);
      } else {
        setMatchedRecord(null);
      }
    }
  }, [headerConfig.ipOlt, headerConfig.slot, headerConfig.port, falloutData, isAlterView]);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setLastSync(new Date().toLocaleTimeString());
    }, 1200);
  };

  const updateHeader = (field: keyof typeof headerConfig, value: string) => {
    setHeaderConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').filter(r => r.trim() !== '');
      
      const newItems: TechnicalFalloutRecord[] = rows.slice(1).map((row, idx) => {
        const cols = row.split(';');
        return {
          id: `new-${Date.now()}-${idx}`,
          rumus: cols[0] || '',
          ipOlt: cols[1] || '',
          oltName: cols[2] || '',
          slot: cols[3] || '',
          port: cols[4] || '',
          vlan: cols[5] || '',
          portId: cols[6] || ''
        };
      });
      setFalloutData(prev => [...newItems, ...prev]);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleExport = () => {
    const headers = 'RUMUS;IP OLT;OLT NAME;SLOT;PORT;VLAN;Port ID\n';
    const csvContent = falloutData.map(r => 
      `${r.rumus};${r.ipOlt};${r.oltName};${r.slot};${r.port};${r.vlan};${r.portId}`
    ).join('\n');
    
    const blob = new Blob([headers + csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Fallout_Report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const dynamicResourceData = useMemo(() => {
    const baseId = matchedRecord ? matchedRecord.portId : '2603304-5222584';
    const vlan = matchedRecord ? matchedRecord.vlan : '2806';
    
    // Split service name logic: If there's a comma, first part stays top, second part goes "down" (kebawah)
    const serviceParts = headerConfig.service.split(',').map(s => s.trim());
    const serviceTop = serviceParts[0] || '';
    const serviceBottom = serviceParts[1] || serviceTop;

    const targetResourceId = `13${baseId}05`;

    return [
      { resourceId: targetResourceId, serviceName: serviceTop, targetId: '', configItemName: 'Service_Port' },
      { resourceId: targetResourceId, serviceName: '', targetId: '', configItemName: 'Service_Port' },
      { resourceId: targetResourceId, serviceName: '', targetId: '', configItemName: 'Service_Port' },
      { resourceId: vlan, serviceName: serviceBottom, targetId: '', configItemName: 'S-Vlan' },
      { resourceId: '1257', serviceName: '', targetId: '', configItemName: 'S-Vlan' },
    ];
  }, [matchedRecord, headerConfig.service]);

  const filteredData = useMemo(() => {
    return falloutData.filter(item => 
      Object.values(item).some(val => 
        String(val).toLowerCase().includes(filter.toLowerCase())
      )
    );
  }, [falloutData, filter]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-10">
      {/* Top Header UI */}
      <div className="bg-[#0f172a] rounded-2xl shadow-2xl overflow-hidden border border-slate-800">
        <div className="p-8 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className={`w-20 h-20 ${isAlterView ? 'bg-[#f97316]' : 'bg-red-600'} rounded-2xl flex items-center justify-center shadow-2xl shadow-orange-500/20 transform transition-transform hover:rotate-3`}>
              {isAlterView ? <Wrench size={44} className="text-white" /> : <AlertTriangle size={44} className="text-white" />}
            </div>
            <div className="space-y-1">
              <h1 className="text-3xl font-black text-slate-400 tracking-tighter uppercase leading-none">
                {isAlterView ? 'ALTER CONFIGURATION' : 'DATA FALLOUT LOG'}
              </h1>
              <div className="flex items-center gap-3 text-slate-500 text-xs font-black tracking-widest uppercase">
                <span className="flex items-center gap-2 bg-slate-800/50 px-3 py-1.5 rounded border border-slate-700">
                  <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} /> 
                  SYNC: {lastSync}
                </span>
                <span className="text-blue-500 font-bold ml-2">NODE: {matchedRecord?.oltName || 'GPON_MASTER_NODE'}</span>
                <span className="bg-[#10b981] text-slate-900 px-3 py-1 rounded font-black text-[10px] ml-2 tracking-[0.2em]">KEREN</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button onClick={handleSync} className="flex items-center gap-2 bg-[#1e293b]/50 hover:bg-[#1e293b] text-white px-6 py-3 rounded-xl text-xs font-black transition-all border border-slate-700 shadow-lg active:scale-95">
              <RefreshCw size={16} className={isSyncing ? 'animate-spin' : ''} />
              UPDATE REFRESH
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 bg-[#10b981] hover:bg-[#059669] text-slate-900 px-6 py-3 rounded-xl text-xs font-black transition-all shadow-xl active:scale-95">
              <Upload size={18} />
              IMPORT CSV
            </button>
            <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" accept=".csv" />
            
            <button className="flex items-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-6 py-3 rounded-xl text-xs font-black transition-all shadow-lg border border-blue-400/20 active:scale-95">
              <Zap size={18} />
              FIX AUTOMATIC
            </button>
          </div>
        </div>

        {/* Technical Top Bar */}
        <div className="bg-black text-white px-8 py-3 flex items-center justify-between text-[11px] font-mono font-bold tracking-[0.2em] border-t border-slate-800 shadow-inner">
           <div className="flex gap-12">
              <span className="flex gap-2 uppercase"><span className="text-slate-500">IP:</span> {headerConfig.ipOlt}</span>
              <span className="flex gap-2 uppercase"><span className="text-slate-500">SLOT:</span> {headerConfig.slot}</span>
              <span className="flex gap-2 uppercase"><span className="text-slate-500">PORT:</span> {headerConfig.port}</span>
           </div>
           <div className="flex gap-12 items-center">
              {matchedRecord ? (
                <span className="text-emerald-400 flex items-center gap-2 animate-pulse">
                  <LinkIcon size={12} /> DATA LINKED: {matchedRecord.rumus}
                </span>
              ) : (
                <span className="opacity-40 italic">MANUAL INPUT MODE</span>
              )}
              <span className="text-blue-400">{matchedRecord?.vlan || '2806'}, 1257</span>
              <span className="text-[#22c55e] font-black text-sm">{matchedRecord?.portId || '2603304-5222584'}</span>
           </div>
        </div>
      </div>

      {isAlterView ? (
        /* ALTER FALLOUT VIEW - MATCHES THE USER SCREENSHOT STYLE */
        <div className="bg-white rounded-3xl shadow-2xl border-4 border-slate-300 overflow-hidden mt-4">
          <div className="bg-[#4472c4] text-white font-black text-xs space-y-2.5 p-6 border-b-4 border-slate-400">
             <div className="flex items-center justify-between">
                <div className="space-y-2.5 flex-1">
                   <div className="flex items-center gap-6">
                     <label className="w-32 text-blue-200 font-bold tracking-widest uppercase">SERVICE</label>
                     <input type="text" value={headerConfig.service} onChange={(e) => updateHeader('service', e.target.value)} placeholder="TIF..., 234234" className="bg-blue-800/30 border border-transparent focus:border-blue-300/50 outline-none text-white tracking-tight w-full rounded px-3 py-1.5 transition-all" />
                   </div>
                   <div className="flex items-center gap-6">
                     <label className="w-32 text-blue-200 font-bold tracking-widest uppercase">IP OLT</label>
                     <input type="text" value={headerConfig.ipOlt} onChange={(e) => updateHeader('ipOlt', e.target.value)} className="bg-blue-800/30 border border-transparent focus:border-blue-300/50 outline-none text-white font-mono text-base w-full rounded px-3 py-1.5 transition-all" />
                   </div>
                   <div className="flex items-center gap-6">
                     <label className="w-32 text-blue-200 font-bold tracking-widest uppercase">SLOT</label>
                     <input type="text" value={headerConfig.slot} onChange={(e) => updateHeader('slot', e.target.value)} className="bg-blue-800/30 border border-transparent focus:border-blue-300/50 outline-none text-white text-base w-full rounded px-3 py-1.5 transition-all" />
                   </div>
                   <div className="flex items-center gap-6">
                     <label className="w-32 text-blue-200 font-bold tracking-widest uppercase">PORT</label>
                     <input type="text" value={headerConfig.port} onChange={(e) => updateHeader('port', e.target.value)} className="bg-blue-800/30 border border-transparent focus:border-blue-300/50 outline-none text-white text-base w-full rounded px-3 py-1.5 transition-all" />
                   </div>
                </div>
                {matchedRecord && (
                  <div className="bg-white/10 p-4 rounded-xl border border-white/20 ml-8 animate-in slide-in-from-right duration-500">
                    <div className="flex items-center gap-3 text-emerald-300 mb-2">
                      <CheckCircle2 size={20} />
                      <span className="font-black uppercase tracking-widest text-[10px]">Fallout Match Found</span>
                    </div>
                    <p className="text-white text-[11px] font-bold opacity-80">RUMUS: {matchedRecord.rumus}</p>
                    <p className="text-white text-[11px] font-bold opacity-80">VLAN: {matchedRecord.vlan}</p>
                    <p className="text-white text-[11px] font-bold opacity-80">PORT_ID: {matchedRecord.portId}</p>
                  </div>
                )}
             </div>
          </div>

          <div className="bg-slate-50 py-2.5 px-4 text-center text-[11px] font-black text-slate-400 uppercase tracking-[0.5em] border-b border-slate-200 italic">JANGAN DI PAKE</div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse border-spacing-0 select-text">
              <thead>
                <tr className="bg-[#ff0000] text-white text-[13px] font-black uppercase tracking-[0.2em] border-b-2 border-black">
                  <th className="px-4 py-4 border-r border-black/10 w-[25%]">RESOURCE_ID</th>
                  <th className="px-4 py-4 border-r border-black/10 w-[45%]">SERVICE_NAME</th>
                  <th className="px-4 py-4 border-r border-black/10 w-[12%]">TARGET_ID</th>
                  <th className="px-4 py-4">CONFIG_ITEM_NAME</th>
                </tr>
              </thead>
              <tbody className="bg-[#ffff00] text-black font-black text-[14px] leading-tight">
                {dynamicResourceData.map((row, idx) => (
                  <tr key={idx} className="border-b border-black/20 hover:bg-yellow-200 transition-colors h-14">
                    <td className="px-4 py-1 border-r border-black/20 font-black text-right pr-4 tabular-nums text-base">
                      {row.resourceId}
                    </td>
                    <td className="px-4 py-1 border-r border-black/20 truncate max-w-[500px] text-[13px] tracking-tight">
                      {row.serviceName || ' '}
                    </td>
                    <td className="px-4 py-1 border-r border-black/20 text-center">
                      {row.targetId || ' '}
                    </td>
                    <td className="px-4 py-1 uppercase tracking-tighter font-black text-[14px]">
                      {row.configItemName}
                    </td>
                  </tr>
                ))}
                {[...Array(6)].map((_, i) => (
                  <tr key={`empty-${i}`} className="border-b border-black/10 h-14 opacity-5">
                    <td className="border-r border-black/10"></td><td className="border-r border-black/10"></td><td className="border-r border-black/10"></td><td></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-[#0f172a] p-6 flex items-center justify-between border-t border-slate-800">
             <div className="flex gap-8 items-center">
                <span className="bg-yellow-400 text-black px-4 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-widest shadow-xl">RESTRICTED_ACCESS_VIEW</span>
                <span className="text-slate-600 font-mono text-[10px] uppercase tracking-widest">VER: 5.5.0_STABLE_LINKED</span>
             </div>
             <span className="text-slate-700 font-black text-[11px] uppercase tracking-[1em] opacity-40">JANGAN DI PAKE</span>
          </div>
        </div>
      ) : (
        /* DATA FALLOUT LOG - SPREADSHEET STYLE */
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="p-6 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
             <div className="flex items-center gap-4">
               <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-red-600 shadow-sm">
                 <ShieldAlert size={24} />
               </div>
               <div>
                 <h3 className="font-black text-slate-800 text-base uppercase tracking-widest">Inventory Fallout Log</h3>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Real-time Technical Validation Table</p>
               </div>
             </div>
             <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:flex-initial">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search tech data..." className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-blue-100 outline-none w-full md:w-80 transition-all shadow-sm" value={filter} onChange={(e) => setFilter(e.target.value)} />
                </div>
                <button onClick={handleExport} className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl text-xs font-black shadow-lg hover:bg-black transition-all active:scale-95">
                  <Download size={16} /> EXPORT CSV
                </button>
             </div>
          </div>

          <div className="overflow-x-auto custom-scrollbar bg-slate-100">
            <table className="w-full text-left border-separate border-spacing-0">
              <thead className="sticky top-0 z-20">
                <tr className="bg-black text-[11px] font-black uppercase tracking-widest border-b-2 border-red-600">
                  <th className="px-6 py-5 border-l-4 border-red-600 text-blue-200 w-12 text-center">#</th>
                  <th className="px-6 py-5 text-blue-200 w-64">RUMUS</th>
                  <th className="px-6 py-5 text-orange-500 w-44">IP OLT</th>
                  <th className="px-6 py-5 text-blue-200 w-56">OLT NAME</th>
                  <th className="px-6 py-5 text-orange-500 w-20 text-center">SLOT</th>
                  <th className="px-6 py-5 text-orange-500 w-20 text-center">PORT</th>
                  <th className="px-6 py-5 text-blue-200 w-24 text-center">VLAN</th>
                  <th className="px-6 py-5 text-blue-200 w-48 text-center">Port ID</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {filteredData.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-blue-50/50 transition-colors group">
                    <td className="px-6 py-4 border-b border-r border-slate-100 text-center font-bold text-slate-400 text-[10px] sticky left-0 bg-white group-hover:bg-blue-50/50">{idx + 1}</td>
                    <td className="px-6 py-4 border-b border-r border-slate-100 font-black text-slate-800 text-xs font-mono tracking-tighter">{row.rumus}</td>
                    <td className="px-6 py-4 border-b border-r border-slate-100 text-xs font-mono text-slate-600 tabular-nums">{row.ipOlt}</td>
                    <td className="px-6 py-4 border-b border-r border-slate-100 text-xs font-black text-slate-700">{row.oltName}</td>
                    <td className="px-6 py-4 border-b border-r border-slate-100 text-center font-black text-slate-900 text-sm">{row.slot}</td>
                    <td className="px-6 py-4 border-b border-r border-slate-100 text-center font-black text-slate-900 text-sm">{row.port}</td>
                    <td className="px-6 py-4 border-b border-r border-slate-100 text-center font-black text-blue-600 text-xs">{row.vlan}</td>
                    <td className="px-6 py-4 border-b text-center font-mono text-xs text-slate-500">{row.portId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FalloutManager;
