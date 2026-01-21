
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Upload, 
  Calendar, 
  Search,
  Plus,
  Table as TableIcon,
  ChevronDown,
  FileText,
  Filter,
  RefreshCcw,
  CheckCircle,
  Briefcase,
  TrendingUp,
  Clock
} from 'lucide-react';
import { RekapRecord } from '../types';

const RAW_CSV_DATA = `2026-01-21 11:25:30.428;2026-01-21 11:25:31;WO043908392;1-42968416389_1-6BI3WO1_1-6BINDOK_DELIVER;5347270_2320;;Recover NTE;Disconnect;TIF NON FBB FFM DISTRICT BOGOR;STARTWORK;ASTINET;;BOGOR;;BOO;REG-2;2026-01-21 11:25:30;2026-01-21 11:25:29;;;;;WORKORDER;- | - | - | -;ENTERPRISE;
2026-01-21 11:31:23.505;2026-01-21 11:31:24;WO043909409;1-42966910706_1-4KAP84T_1-4KG5HBE_DELIVER;5339685_2320;;Recover NTE;Disconnect;TIF NON FBB FFM DISTRICT BOGOR;STARTWORK;ASTINET;;BOGOR;;CTR;REG-2;2026-01-21 11:31:23;2026-01-21 11:31:22;;;;;WORKORDER;- | - | - | -;ENTERPRISE;
2026-01-21 11:29:50.461;2026-01-21 11:29:53;WO043909081;1-42979566338_1-IMNR0KT_1-IMQUPO8_TSQ;7073160_605;;Validate Data AN;Modify;TIF NON FBB FFM DISTRICT BOGOR;STARTWORK;ASTINET;JL.RAYA SEGOG RT003/003|(XB70) KEL.CIBENING KAB.BOGOR. BOGOR Indonesia TOKO ALFAMART SEGOG PAMIJAHAN /F  PAMIJAHAN;BOGOR;CV WIRELESSINDO;DMG;REG-2;2026-01-21 11:29:50;2026-01-21 11:29:49;;;;;WORKORDER;- | - | - | -;ENTERPRISE;
2026-01-21 11:16:45.072;2026-01-21 11:16:45;WO043906877;1-42972479385_1-IB21OYE_1-IPHMJ0T_DELIVER;5339642_2320;;Recover NTE;Disconnect;TIF NON FBB FFM DISTRICT BOGOR;STARTWORK;ASTINET;;BOGOR;;DMG;REG-2;2026-01-21 11:16:45;2026-01-21 11:16:40;;;;;WORKORDER;- | - | - | -;ENTERPRISE;
2026-01-21 11:09:37.877;2026-01-21 11:09:40;WO043905612;1-42979350726_1-IP6L4JH_1-IP9BQJ0_TSQ;5342170_605;;Validate Data AN;Modify;TIF NON FBB FFM DISTRICT BOGOR;STARTWORK;ASTINET;"KP. CIBANTENG RT.004, RW.004|KEC.CIAMPEA KEL.CIBANTENG BOGOR Indonesia TOKO ALFAMART CIBANTENG SETU (XB77)  CIAMPEA";BOGOR;CV WIRELESSINDO;DMG;REG-2;2026-01-21 11:09:37;2026-01-21 11:09:37;;;;;WORKORDER;- | - | - | -;ENTERPRISE;
2026-01-21 11:09:33.042;2026-01-21 11:09:33;WO043905583;1-42946836307_1-DSOKCNV_1-DXLJJP6_DELIVER;5325787_3427;;Service Testing Modify Package;Modify;TIF NON FBB FFM DISTRICT BOGOR;STARTWORK;ASTINET;PERUM. CITRA INDAH BUKIT MAHONI BLOK T00 NO. 01|RT. 03 RW. 10 KEL. SUKAMAJU KEC. JONGGOL KABUPATEN BOGOR Indonesia TOKO ALFAMART - CITRA INDAH 6  JONGGOL;BOGOR;CV WIRELESSINDO;JGL;REG-2;2026-01-21 11:09:33;2026-01-21 11:09:32;;;;;WORKORDER;- | - | - | -;ENTERPRISE;
2026-01-21 11:20:34.973;2026-01-21 11:20:35;WO043907442;1-42946851849_1-DSOKCO8_1-DXLJK00_DELIVER;5325686_3427;;Service Testing Modify Package;Modify;TIF NON FBB FFM DISTRICT BOGOR;STARTWORK;ASTINET;JL. RY CILEUNGSI - JONGGOL|RT. 08 /- KEC.CILEUNGSI BOGOR Indonesia TOKO ALFAMART - RAYA CIPEUCANG [RAPI]  CILEUNGSI;BOGOR;CV WIRELESSINDO;JGL;REG-2;2026-01-21 11:20:34;2026-01-21 11:20:34;;;;;WORKORDER;- | - | - | -;ENTERPRISE;
2026-01-21 11:15:39.598;2026-01-21 11:15:41;WO043906677;1-42979351413_1-IMNR0JJ_1-IMQTSO6_TSQ;7072929_605;;Validate Data AN;Modify;TIF NON FBB FFM DISTRICT BOGOR;STARTWORK;ASTINET;KP CILENGKONG RT003/05|(XB69) KEL.PAMIJAHAN - KAB BOGOR BOGOR Indonesia TOKO ALFAMART CILENGKONG PAMIJAHAN  PAMIJAHAN;BOGOR;CV WIRELESSINDO;LWL;REG-2;2026-01-21 11:15:39;2026-01-21 11:15:39;;;;;WORKORDER;- | - | - | -;ENTERPRISE;
2026-01-21 11:08:58.356;2026-01-21 11:08:59;WO043905489;1-42965157958_1-IP76B4P_1-IP9ASY6_DELIVER;5330403_3427;;Service Testing Modify Package;Modify;TIF NON FBB FFM DISTRICT BOGOR;STARTWORK;ASTINET;JL. KARET ATAS RT.004 RW.005|KEC SAWANGAN KEL PENGASINAN DEPOK Indonesia TOKO ALFAMART KARET ATAS (1M6W)  SAWANGAN;BOGOR;CV WIRELESSINDO;PAR;REG-2;2026-01-21 11:08:58;2026-01-21 11:08:57;;;;;WORKORDER;- | - | - | -;ENTERPRISE;
2026-01-21 11:27:07.695;2026-01-21 11:27:10;WO043908645;1-42979499320_1-IMNR0IW_1-IMQTSDH_TSQ;7073137_605;;Validate Data AN;Modify;TIF NON FBB FFM DISTRICT BOGOR;STARTWORK;ASTINET;JL.KH.AHMAD SAYANI NO.28 RT003/005|KEL MEKARWANGI - KOTA BOGOR BOGOR Indonesia TOKO ALFAMART (XB71)  MEKARWANGI KEC.TANAH SAREAL;BOGOR;CV WIRELESSINDO;SPL;REG-2;2026-01-21 11:27:07;2026-01-21 11:27:07;;;;;WORKORDER;- | - | - | -;ENTERPRISE;`;

const parseSemicolonCSV = (text: string): RekapRecord[] => {
  const rows = text.split('\n');
  return rows.filter(row => row.trim() !== '').map(row => {
    const cols: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const char = row[i];
      if (char === '"') inQuotes = !inQuotes;
      else if (char === ';' && !inQuotes) {
        cols.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    cols.push(current.trim());

    return {
      dateCrea: cols[0] || '',
      dateMod: cols[1] || '',
      workOrder: cols[2] || '',
      scOrderId: cols[3] || '',
      ossOrderId: cols[4] || '',
      serviceName: cols[6] || '',
      description: cols[7] || '',
      crmOrder: cols[8] || '',
      ownerGroup: cols[9] || '',
      status: cols[10] || '',
      productName: cols[10] || '',
      address: cols[11] || '',
      witel: cols[12] || '',
      customer: cols[13] || '',
      workzone: cols[14] || '',
      region: cols[15] || '',
      statusDate: cols[16] || '',
      schedStart: cols[17] || '',
      contactNo: cols[18] || '',
      woClass: cols[22] || '',
      noKontrak: cols[23] || '',
      productType: cols[24] || '',
      bookingDate: cols[25] || '-'
    };
  });
};

const INITIAL_DATA = parseSemicolonCSV(RAW_CSV_DATA);

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

const RekapData: React.FC = () => {
  const [data, setData] = useState<RekapRecord[]>(INITIAL_DATA);
  const [selectedMonth, setSelectedMonth] = useState('Januari');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(new Date().toLocaleTimeString());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const startIdx = lines[0].toLowerCase().includes('date') ? 1 : 0;
      const rows = lines.slice(startIdx);
      const newRecords = parseSemicolonCSV(rows.join('\n'));
      setData(prev => [...newRecords, ...prev]);
    };
    reader.readAsText(file);
  };

  const triggerFileUpload = () => fileInputRef.current?.click();

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setLastSync(new Date().toLocaleTimeString());
    }, 1500);
  };

  const filteredData = useMemo(() => {
    return data.filter(item => 
      // Fix: cast val to string to avoid 'unknown' type error in strict TypeScript
      Object.values(item).some(val => 
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [data, searchTerm]);

  // Mini summary calculations
  const totalOrders = filteredData.length;
  const modifyOrders = filteredData.filter(d => d.description === 'Modify').length;
  const disconnectOrders = filteredData.filter(d => d.description === 'Disconnect').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-10">
      {/* Top Banner & Main Controls */}
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 p-8 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/30 transform transition-transform hover:scale-110">
              <FileSpreadsheet size={40} className="text-white" />
            </div>
            <div className="space-y-1">
              <h1 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">REKAP OPERASIONAL</h1>
              <div className="flex items-center gap-3 text-blue-400 text-xs font-black tracking-widest uppercase">
                <span className="bg-blue-900/50 px-2 py-1 rounded border border-blue-500/30 flex items-center gap-1.5">
                  <Calendar size={12} /> TAHUN 2026
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock size={12} /> LAST SYNC: {lastSync}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={handleSync}
              className={`flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-blue-400 border border-slate-700 px-4 py-3 rounded-xl text-xs font-black transition-all active:scale-95 ${isSyncing ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              <RefreshCcw size={16} className={isSyncing ? 'animate-spin' : ''} />
              {isSyncing ? 'SYNCING...' : 'SYNC DATA'}
            </button>

            <div className="h-12 w-[1px] bg-slate-800 mx-2 hidden lg:block"></div>

            <button 
              onClick={triggerFileUpload}
              className="group flex items-center gap-3 bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-6 py-3 rounded-xl text-sm font-black transition-all shadow-xl shadow-emerald-500/20 active:scale-95"
            >
              <Upload size={18} />
              IMPORT CSV
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".csv" />
            
            <button className="flex items-center gap-3 bg-white hover:bg-slate-50 text-slate-900 px-6 py-3 rounded-xl text-sm font-black transition-all shadow-xl active:scale-95 border border-slate-200">
              <Download size={18} />
              EXPORT REPORT
            </button>
          </div>
        </div>

        {/* Mini Summary Widgets (Menu Kecil) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-slate-50 border-b border-slate-200">
           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-blue-300 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                <Briefcase size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Order Dikerjakan</p>
                <p className="text-xl font-black text-slate-900 leading-tight">{totalOrders}</p>
              </div>
           </div>

           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-green-300 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0">
                <CheckCircle size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Bulan Ini</p>
                <p className="text-xl font-black text-slate-900 leading-tight">{totalOrders}</p>
              </div>
           </div>

           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-yellow-300 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-yellow-50 text-yellow-600 flex items-center justify-center flex-shrink-0">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Modify Tasks</p>
                <p className="text-xl font-black text-slate-900 leading-tight">{modifyOrders}</p>
              </div>
           </div>

           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 hover:border-red-300 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0">
                <TrendingUp size={20} className="rotate-180" />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Disconnects</p>
                <p className="text-xl font-black text-slate-900 leading-tight">{disconnectOrders}</p>
              </div>
           </div>
        </div>

        {/* Search & Filter Row */}
        <div className="p-4 bg-white border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative group">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Calendar size={16} />
              </div>
              <select 
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer hover:bg-slate-100 transition-all uppercase tracking-tighter"
              >
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <ChevronDown size={14} />
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-widest bg-slate-50 px-3 py-2.5 rounded-xl border border-slate-100">
              <FileText size={14} className="text-blue-500" />
              Rekap_Workorder.csv
            </div>
          </div>

          <div className="relative w-full md:w-[450px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Cari Workorder, Alamat, atau Pelanggan..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-inner"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Main Spreadsheet Table */}
        <div className="overflow-x-auto custom-scrollbar bg-slate-100 border-t border-slate-200">
          <table className="w-full text-left table-fixed border-separate border-spacing-0">
            <thead className="bg-slate-200 text-slate-600 text-[9px] font-black uppercase tracking-tighter sticky top-0 z-20 shadow-sm">
              <tr>
                <th className="px-3 py-3 border-b border-r border-slate-300 sticky left-0 bg-slate-200 z-30 w-12 text-center">#</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-44">Date Created</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-36">Workorder No</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-64">Order ID (SC/CSRM)</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-40">OSS ID</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-48">Service N</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-28 text-center">Type</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-32">Witel</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-24 text-center">Zone</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-80">Full Address Details</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-56">Customer Name</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-32">WO Class</th>
                <th className="px-4 py-3 border-b border-r border-slate-300 w-32 text-center">Product</th>
                <th className="px-4 py-3 border-b w-44">Status Date</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {filteredData.length > 0 ? filteredData.map((row, idx) => (
                <tr key={idx} className="hover:bg-blue-50/50 transition-colors group">
                  <td className="px-3 py-2.5 border-b border-r border-slate-100 text-center font-bold text-slate-400 text-[10px] sticky left-0 bg-white group-hover:bg-blue-50/50">{idx + 1}</td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100 font-mono text-[9px] text-slate-500 tabular-nums">
                    {row.dateCrea}
                  </td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100 font-black text-blue-700 text-xs tracking-tighter">
                    {row.workOrder}
                  </td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100 text-[9px] font-medium text-slate-500 truncate" title={row.scOrderId}>
                    {row.scOrderId}
                  </td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100 text-[10px] font-mono text-slate-600">
                    {row.ossOrderId}
                  </td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100">
                    <span className="text-[10px] font-black uppercase text-slate-800 leading-tight block">
                      {row.serviceName || 'N/A'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100 text-center">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase inline-block ${
                      row.description === 'Disconnect' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'
                    }`}>
                      {row.description}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100 text-xs font-black text-slate-700">
                    {row.witel}
                  </td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100 text-[10px] font-bold text-slate-500 text-center">
                    {row.workzone}
                  </td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100 text-[9px] text-slate-500 leading-snug italic" title={row.address}>
                    <div className="line-clamp-2">{row.address || '-'}</div>
                  </td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100 text-xs font-black text-slate-900 truncate" title={row.customer}>
                    {row.customer || '-'}
                  </td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100 text-[9px] font-bold text-slate-400 uppercase">
                    {row.woClass}
                  </td>
                  <td className="px-4 py-2.5 border-b border-r border-slate-100 text-center">
                    <span className="text-[9px] bg-slate-100 px-2 py-0.5 rounded-lg font-black text-slate-600 whitespace-nowrap">
                      {row.productType}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 border-b font-mono text-[9px] text-slate-400 tabular-nums">
                    {row.statusDate}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={14} className="py-32 text-center bg-white">
                    <div className="flex flex-col items-center gap-4 text-slate-300">
                       <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center animate-pulse">
                         <FileSpreadsheet size={48} className="opacity-20" />
                       </div>
                       <div className="space-y-1">
                        <p className="text-xl font-black uppercase tracking-widest opacity-30">NO DATA RECORDS</p>
                        <p className="text-sm font-medium opacity-40">Import file CSV untuk melihat data operasional</p>
                       </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Spreadsheet Footer Stats */}
        <div className="bg-slate-900 px-6 py-4 flex flex-col md:flex-row items-center justify-between border-t border-slate-800 gap-4">
           <div className="flex flex-wrap items-center gap-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500 shadow-sm shadow-blue-500"></div>
                TOTAL BARIS: {filteredData.length}
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500"></div>
                MONTH: {selectedMonth}
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-slate-500"></div>
                FILTER: {searchTerm || 'NONE'}
              </div>
           </div>
           
           <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl text-[10px] font-black transition-all border border-slate-700">
                <Filter size={14} /> FILTER LANJUTAN
              </button>
              <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-[10px] font-black transition-all shadow-lg shadow-blue-500/10">
                <Plus size={14} /> TAMBAH MANUALLY
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default RekapData;
