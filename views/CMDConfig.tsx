
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Terminal as TerminalIcon, ShieldCheck, Sparkles, Wand2, Play, Hash, Activity, Copy, Check, Layout, Wifi, Info } from 'lucide-react';
import { getAICommandSuggestion } from '../services/geminiService';

interface LogEntry {
  type: 'input' | 'output' | 'error' | 'ai' | 'script';
  content: string;
}

const CMDConfig: React.FC = () => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<LogEntry[]>([
    { type: 'output', content: '******************************************************************************' },
    { type: 'output', content: '*  Welcome to GPON Network Operation System (NOS) v4.2.0                    *' },
    { type: 'output', content: '*  User: gpon_admin | Mode: Superuser | Session: 10.224.51.9                *' },
    { type: 'output', content: '******************************************************************************' },
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // --- VPN CONFIG STATE ---
  const [vlan, setVlan] = useState('3053');
  const [customerName, setCustomerName] = useState('BANK JABAR BANTEN');
  const [serviceName, setServiceName] = useState('VPN');
  const [sspRack, setSspRack] = useState('13');
  const [sspShelf, setSspShelf] = useState('1');
  const [sspSlot, setSspSlot] = useState('1');
  const [speedy, setSpeedy] = useState('1');
  const [bwUp, setBwUp] = useState('UP-10M');
  const [bwDown, setBwDown] = useState('DOWN-10M');

  // --- WMS CONFIG STATE ---
  const [wmsVlanVoip, setWmsVlanVoip] = useState('200');
  const [wmsSsp1, setWmsSsp1] = useState('1');
  const [wmsSsp2, setWmsSsp2] = useState('2');
  const [wmsSsp3, setWmsSsp3] = useState('3');
  const [wmsTcontWms, setWmsTcontWms] = useState('1');
  const [wmsTcontVoip, setWmsTcontVoip] = useState('2');
  const [wmsInputPaket, setWmsInputPaket] = useState('20MB');
  const [wmsNoInet, setWmsNoInet] = useState('123123123');
  const [wmsPassword, setWmsPassword] = useState('123123');
  const [wmsNamaWifi, setWmsNamaWifi] = useState('123123123');

  // Calculate Bandwidth Profiles for WMS based on formulas provided
  const wmsProfiles = useMemo(() => {
    const paket = wmsInputPaket;
    let up = "UP-564KB0"; 
    let down = "DOWN-512K"; 

    if (paket === "20MB") { up = "UP-22528KB0"; down = "DOWN-22528KB0"; }
    else if (paket === "30MB") { up = "UP-33792KB0"; down = "DOWN-33792KB0"; }
    else if (paket === "40MB") { up = "UP-45056KB0"; down = "DOWN-45056KB0"; }
    else if (paket === "50MB") { up = "UP-56320KB0"; down = "DOWN-56320KB0"; }
    else if (paket === "100MB") { up = "UP-112640KB0"; down = "DOWN-112640KB0"; }

    return { up, down };
  }, [wmsInputPaket]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const generateVpnConfig = () => {
    const sspFull = `${sspRack}/${sspShelf}/${sspSlot}`;
    const script = `interface gpon-onu_1/${sspFull}:1
name ${serviceName}  ${customerName}
tcont 1 name ${serviceName} profile ${bwUp}
gemport 1 name ${serviceName} tcont 1
gemport 1 traffic-limit downstream ${bwDown}
switchport mode hybrid vport 1
service-port 1 vport 1 user-vlan ${vlan} vlan ${vlan}
service-port 1 description ${serviceName}
$
pon-onu-mng gpon-onu_1/${sspFull}:1
service ${serviceName} gemport 1 vlan ${vlan}
vlan port eth_0/1 mode tag vlan ${vlan}
vlan port eth_0/2 mode tag vlan ${vlan}
vlan port eth_0/3 mode tag vlan ${vlan}
vlan port eth_0/4 mode tag vlan ${vlan}
dhcp-ip ethuni eth_0/1 from-internet
dhcp-ip ethuni eth_0/2 from-internet
dhcp-ip ethuni eth_0/3 from-internet
dhcp-ip ethuni eth_0/4 from-internet
$
>>>>>> liat xgei
show vlan 111
interface  xgei_1/19/1
switchport mode hybrid
witchport vlan ${vlan} tag
cek vlan 3049`;

    setHistory(prev => [...prev, 
      { type: 'input', content: `gpon_admin# provision --type vpn --customer "${customerName}"` },
      { type: 'script', content: script }
    ]);
  };

  const generateWmsConfig = () => {
    const script = `interface gpon-onu_1/${wmsSsp1}/1/${wmsSsp2}:${wmsSsp3}
tcont 1 name WMS profile FALSE
tcont 2 name ACS profile ${wmsProfiles.up}
gemport 1 name WMS tcont 1
gemport 1 traffic-limit downstream FALSE
gemport 2 name ACS tcont 2
gemport 2 traffic-limit downstream ${wmsProfiles.down}
service-port 1 vport 1 user-vlan 700 vlan 700 svlan 4090
service-port 1 description WMS
service-port 2 vport 2 user-vlan 100 vlan ${wmsVlanVoip}
service-port 2 description ACS
port-identification format WMS vport 1
dhcpv4-l2-relay-agent enable vport 1
dhcpv4-l2-relay-agent trust true replace vport 1
dhcpv4-l2-relay-agent enable vport 2
dhcpv4-l2-relay-agent trust true replace vport 2
$
pon-onu-mng gpon-onu_1/${wmsSsp1}/1/${wmsSsp2}:${wmsSsp3}
service WMS gemport 1 vlan 700
service ACS gemport 2 vlan 100
voip protocol sip
voip-ip mode dhcp vlan-profile batchVlan${wmsVlanVoip} host  2
wan-ip 1 mode pppoe username ${wmsNoInet}@wms.fit password ${wmsPassword} vlan-profile wan700 host 1
vlan port wifi_0/8 mode trunk
vlan port wifi_0/8 vlan 4090
ssid ctrl wifi_0/1 name ${wmsNamaWifi}
ssid ctrl wifi_0/2 name ${wmsNamaWifi}
$`;

    setHistory(prev => [...prev, 
      { type: 'input', content: `gpon_admin# provision --type wms --ssid "${wmsNamaWifi}"` },
      { type: 'script', content: script }
    ]);
  };

  const handleCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    const userCmd = input.trim();
    setHistory(prev => [...prev, { type: 'input', content: `gpon_admin# ${userCmd}` }]);
    setInput('');
    setIsProcessing(true);

    let response: LogEntry = { type: 'output', content: '' };
    
    if (userCmd.toLowerCase() === 'help') {
      response.content = 'GPON Admin Help:\n- show olt [id]\n- display ont info\n- clear\n- ai [prompt]';
    } else if (userCmd.toLowerCase() === 'clear') {
      setHistory([{ type: 'output', content: 'Terminal cleared.' }]);
      setIsProcessing(false);
      return;
    } else if (userCmd.toLowerCase().startsWith('ai ')) {
      const prompt = userCmd.substring(3);
      const aiResponse = await getAICommandSuggestion(prompt);
      response = { type: 'ai', content: aiResponse };
    } else {
      const aiSuggestion = await getAICommandSuggestion(userCmd);
      response = { type: 'ai', content: `Command unrecognized. Tip: ${aiSuggestion}` };
    }

    setHistory(prev => [...prev, response]);
    setIsProcessing(false);
  };

  const copyLatestScript = () => {
    const scripts = history.filter(h => h.type === 'script');
    if (scripts.length > 0) {
      navigator.clipboard.writeText(scripts[scripts.length - 1].content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <TerminalIcon size={24} className="text-blue-600" />
            Terminal Konfigurasi
          </h1>
          <p className="text-slate-500 text-sm font-medium italic">Command Prompt: gpon_admin</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={copyLatestScript}
            className="flex items-center gap-2 bg-white border border-slate-300 px-4 py-2 rounded-lg text-xs font-black text-slate-700 hover:bg-slate-50 shadow-sm transition-all active:scale-95"
          >
            {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
            {copied ? 'BERHASIL' : 'SALIN SCRIPT'}
          </button>
          <div className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-2 rounded-lg border border-green-200">
            <ShieldCheck size={16} />
            <span className="text-[10px] font-black uppercase">Superuser</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* Terminal Area */}
        <div className="flex-[3] bg-white rounded-xl overflow-hidden shadow-xl flex flex-col border-2 border-slate-300">
          <div className="bg-slate-900 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
              </div>
              <span className="text-slate-400 text-[9px] font-mono font-bold tracking-[0.2em] ml-2">GPON_ADMIN CONSOLE</span>
            </div>
          </div>

          <div 
            ref={scrollRef}
            className="flex-1 p-6 font-mono text-sm overflow-y-auto bg-white custom-scrollbar"
          >
            {history.map((log, i) => (
              <div 
                key={i} 
                className={`mb-3 whitespace-pre-wrap leading-relaxed ${
                  log.type === 'input' ? 'text-black font-black border-l-4 border-slate-900 pl-3' : 
                  log.type === 'error' ? 'text-red-700 bg-red-50 p-2 border-l-4 border-red-700 font-bold' : 
                  log.type === 'ai' ? 'text-blue-900 italic bg-blue-50/50 p-4 rounded-lg border border-blue-200 flex items-start gap-3 shadow-inner' : 
                  log.type === 'script' ? 'text-slate-900 bg-slate-50 p-6 rounded-lg border-2 border-dashed border-slate-300 my-4 shadow-inner font-bold text-xs' :
                  'text-slate-800'
                }`}
              >
                {log.type === 'ai' && <Sparkles size={16} className="mt-1 flex-shrink-0 text-blue-600" />}
                {log.content}
              </div>
            ))}
            {isProcessing && (
              <div className="text-slate-400 italic animate-pulse flex items-center gap-2 font-mono font-bold uppercase text-xs">
                <Activity size={14} className="animate-spin" /> Sedang memproses...
              </div>
            )}
          </div>

          <form onSubmit={handleCommand} className="p-4 bg-slate-100 border-t-2 border-slate-300 flex items-center">
            <span className="text-slate-900 font-mono mr-3 font-black text-lg">gpon_admin#</span>
            <input
              autoFocus
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isProcessing}
              className="flex-1 bg-transparent border-none outline-none text-black font-mono text-base font-bold"
              placeholder="..."
            />
          </form>
        </div>

        {/* Visual Assistant Sidebar - SPLIT INTO TWO TABLES */}
        <div className="flex-[2] flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2">
          
          {/* TABLE 1: VPN CONFIGURATION */}
          <div className="bg-white rounded-xl border-2 border-slate-300 shadow-xl overflow-hidden flex flex-col flex-shrink-0">
            <div className="bg-blue-600 text-white p-3 flex items-center justify-between border-b-2 border-blue-700">
              <div className="flex items-center gap-2">
                <Layout size={18} className="text-blue-100" />
                <span className="font-black uppercase text-xs tracking-widest">TABLE: VPN CONFIG</span>
              </div>
              <Info size={14} className="opacity-50" />
            </div>
            
            <div className="p-5 space-y-5 bg-slate-50/30">
              {/* VLAN Row */}
              <div className="group">
                <div className="bg-orange-400 border border-orange-500 p-1.5 text-center font-black text-white text-[9px] uppercase tracking-widest rounded-t shadow-sm">vlan</div>
                <input type="text" value={vlan} onChange={(e) => setVlan(e.target.value)} className="w-full text-center bg-white border-x border-b border-slate-200 rounded-b px-2 py-2 text-xl font-black text-slate-900 focus:border-blue-500 outline-none shadow-inner" />
              </div>

              {/* Port & SSP Row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded border border-slate-200 overflow-hidden shadow-sm">
                  <div className="bg-yellow-400 p-1.5 text-center font-black text-slate-800 text-[9px] uppercase">PORT</div>
                  <input type="text" value={speedy} onChange={(e) => setSpeedy(e.target.value)} className="w-full text-center p-2 text-base font-black text-slate-900 outline-none bg-white" />
                </div>
                <div className="rounded border border-slate-200 overflow-hidden shadow-sm">
                  <div className="bg-yellow-400 p-1.5 text-center font-black text-slate-800 text-[9px] uppercase tracking-tighter text-nowrap">SSP (R/S/S)</div>
                  <div className="grid grid-cols-3 divide-x divide-slate-100 bg-white">
                    <input type="text" value={sspRack} onChange={(e)=>setSspRack(e.target.value)} className="w-full text-center py-2 text-xs font-black text-slate-900 outline-none"/>
                    <input type="text" value={sspShelf} onChange={(e)=>setSspShelf(e.target.value)} className="w-full text-center py-2 text-xs font-black text-slate-900 outline-none"/>
                    <input type="text" value={sspSlot} onChange={(e)=>setSspSlot(e.target.value)} className="w-full text-center py-2 text-xs font-black text-slate-900 outline-none"/>
                  </div>
                </div>
              </div>

              {/* Customer Row */}
              <div className="rounded border border-slate-200 overflow-hidden shadow-sm">
                <div className="bg-yellow-400 p-1.5 text-center font-black text-slate-800 text-[9px] uppercase tracking-tighter">NAMA PELANGGAN / SERVICE</div>
                <textarea rows={2} value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full text-center bg-white p-2 text-xs font-black text-slate-900 outline-none resize-none" />
              </div>

              <button onClick={generateVpnConfig} className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white font-black py-3 rounded-lg shadow-lg transition-all transform hover:-translate-y-0.5">
                <Play size={14} fill="white" /> GENERATE VPN
              </button>
            </div>
          </div>

          {/* TABLE 2: WMS CONFIGURATION */}
          <div className="bg-white rounded-xl border-2 border-slate-300 shadow-xl overflow-hidden flex flex-col flex-shrink-0">
            <div className="bg-green-700 text-white p-3 flex items-center justify-between border-b-2 border-green-800">
              <div className="flex items-center gap-2">
                <Wifi size={18} className="text-green-100" />
                <span className="font-black uppercase text-xs tracking-widest">TABLE: WMS (WiFi Managed)</span>
              </div>
              <Wand2 size={14} className="opacity-50" />
            </div>
            
            <div className="p-5 space-y-5 bg-slate-50/30">
              {/* VLAN VOIP Row */}
              <div className="group">
                <div className="bg-orange-400 border border-orange-500 p-1.5 text-center font-black text-white text-[9px] uppercase tracking-widest rounded-t shadow-sm">vlan voip</div>
                <input type="text" value={wmsVlanVoip} onChange={(e) => setWmsVlanVoip(e.target.value)} className="w-full text-center bg-white border-x border-b border-slate-200 rounded-b px-2 py-2 text-xl font-black text-slate-900 focus:border-green-600 outline-none shadow-inner" />
              </div>

              {/* SSP Row */}
              <div className="rounded border border-slate-200 overflow-hidden shadow-sm">
                <div className="bg-yellow-400 p-1.5 text-center font-black text-slate-800 text-[9px] uppercase tracking-widest">SSP</div>
                <div className="grid grid-cols-3 divide-x divide-slate-100 bg-white">
                  <input type="text" value={wmsSsp1} onChange={(e)=>setWmsSsp1(e.target.value)} className="w-full text-center py-3 text-base font-black text-slate-900 outline-none"/>
                  <input type="text" value={wmsSsp2} onChange={(e)=>setWmsSsp2(e.target.value)} className="w-full text-center py-3 text-base font-black text-slate-900 outline-none"/>
                  <input type="text" value={wmsSsp3} onChange={(e)=>setWmsSsp3(e.target.value)} className="w-full text-center py-3 text-base font-black text-slate-900 outline-none"/>
                </div>
              </div>

              {/* Input Paket Dropdown */}
              <div className="rounded border border-slate-200 overflow-hidden shadow-md">
                <div className="bg-yellow-400 p-1.5 text-center font-black text-slate-800 text-[9px] uppercase tracking-widest">INPUT PAKET</div>
                <div className="grid grid-cols-3 divide-x divide-slate-100 bg-white items-center">
                  <select 
                    value={wmsInputPaket} 
                    onChange={(e)=>setWmsInputPaket(e.target.value)} 
                    className="w-full text-center py-3 text-xs font-black text-slate-900 outline-none bg-white cursor-pointer hover:bg-slate-50"
                  >
                    <option value="20MB">20MB</option>
                    <option value="30MB">30MB</option>
                    <option value="40MB">40MB</option>
                    <option value="50MB">50MB</option>
                    <option value="100MB">100MB</option>
                  </select>
                  <div className="flex flex-col items-center justify-center p-1 bg-slate-50/50">
                    <span className="text-[6px] font-black text-slate-400 uppercase">UP</span>
                    <span className="text-[8px] font-black text-green-700 truncate w-full text-center">{wmsProfiles.up}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center p-1 bg-slate-50/50">
                    <span className="text-[6px] font-black text-slate-400 uppercase">DOWN</span>
                    <span className="text-[8px] font-black text-green-700 truncate w-full text-center">{wmsProfiles.down}</span>
                  </div>
                </div>
              </div>

              {/* SSID / WiFi Name Row */}
              <div className="rounded border border-slate-200 overflow-hidden shadow-sm">
                <div className="bg-yellow-400 p-1.5 text-center font-black text-slate-800 text-[9px] uppercase tracking-widest">NAMA WIFI (SSID)</div>
                <input type="text" value={wmsNamaWifi} onChange={(e)=>setWmsNamaWifi(e.target.value)} className="w-full text-center p-2 text-xs font-black text-slate-900 outline-none bg-white" />
              </div>

              <button onClick={generateWmsConfig} className="w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white font-black py-3 rounded-lg shadow-lg transition-all transform hover:-translate-y-0.5">
                <Play size={14} fill="white" /> GENERATE WMS
              </button>
            </div>
          </div>

          <div className="p-4 bg-slate-900 rounded-xl border-2 border-slate-700 shadow-xl mt-auto">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center font-black text-slate-900 text-[10px] flex-shrink-0">!</div>
              <p className="text-[9px] text-slate-300 font-bold leading-tight uppercase tracking-tight py-0.5">
                Tiap table config menghasilkan script independen sesuai profil layanan masing-masing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CMDConfig;
