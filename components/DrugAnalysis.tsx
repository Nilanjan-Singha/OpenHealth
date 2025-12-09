
import React, { useState, useRef, useEffect } from 'react';
import { DrugAnalysisResult, PharmacyEstimate, AnalysisMode, SupplyChainAnalysis } from '../types';
import { getDrugDetails, getLabDetails, generateDrugImage, identifyDrugFromImage, getSupplyChainPrediction } from '../services/geminiService';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ReferenceLine, ComposedChart, Area, Line, Legend } from 'recharts';
import { AlertTriangle, MapPin, Search, ShieldAlert, Loader2, Camera, Shuffle, ArrowRight, TestTube2, Pill, RefreshCw, TrendingUp, AlertOctagon, Map, Sparkles } from 'lucide-react';

interface Props {
    onNavigateToMap: (drug: string, location: string, pharmacies: PharmacyEstimate[]) => void;
    onNavigateToAdvocacy: (drug: string, price: number, pharmacy: string) => void;
    initialDrug?: string;
    initialLocation?: string;
    initialMode?: AnalysisMode;
    analysisData: DrugAnalysisResult | null;
    setAnalysisData: (data: DrugAnalysisResult | null) => void;
    imageUrl: string | null;
    setImageUrl: (url: string | null) => void;
}

const DrugAnalysis: React.FC<Props> = ({ 
    onNavigateToMap, 
    onNavigateToAdvocacy, 
    initialDrug = '', 
    initialLocation = '',
    initialMode,
    analysisData,
    setAnalysisData,
    imageUrl,
    setImageUrl
}) => {
  const [mode, setMode] = useState<AnalysisMode | null>(initialMode || (initialDrug ? 'DRUG' : null));
  const [query, setQuery] = useState(initialDrug);
  const [location, setLocation] = useState(initialLocation);
  const [loading, setLoading] = useState(false);
  const [identifying, setIdentifying] = useState(false);
  const [supplyLoading, setSupplyLoading] = useState(false);
  const [supplyAnalysis, setSupplyAnalysis] = useState<SupplyChainAnalysis | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync props to state
  useEffect(() => {
      if (initialMode) setMode(initialMode);
      if (initialDrug) setQuery(initialDrug);
      if (initialLocation) setLocation(initialLocation);
  }, [initialMode, initialDrug, initialLocation]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query || !location || !mode) return;
    
    setLoading(true);
    setAnalysisData(null);
    setSupplyAnalysis(null);
    setImageUrl(null);

    try {
      let result;
      if (mode === 'DRUG') {
        result = await getDrugDetails(query, location);
      } else {
        result = await getLabDetails(query, location);
      }
      
      setAnalysisData(result);
      
      // Trigger side-effects independently
      const imgPrompt = mode === 'DRUG' 
        ? `${result.details?.commonName || query} ${result.details?.dosage || ''} pharmaceutical` 
        : `Medical lab test visualization for ${result.details?.name || query}, scientific microscope style`;
      generateDrugImage(imgPrompt).then(setImageUrl);

      // Trigger Predictive Analysis (Deep Thinking) if it's a drug
      if (mode === 'DRUG' && result.details?.averageNationalPrice) {
          setSupplyLoading(true);
          getSupplyChainPrediction(query, result.details.averageNationalPrice)
              .then(setSupplyAnalysis)
              .catch(console.error)
              .finally(() => setSupplyLoading(false));
      }

    } catch (err) {
      console.error(err);
      alert("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && mode === 'DRUG') {
        setIdentifying(true);
        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64 = (reader.result as string).split(',')[1];
            try {
                const drugName = await identifyDrugFromImage(base64);
                if (drugName && drugName !== 'Unknown') {
                    setQuery(drugName);
                } else {
                    alert("Could not identify drug. Please type manually.");
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIdentifying(false);
            }
        };
        reader.readAsDataURL(file);
    }
  };

  const getBarColor = (entry: any) => {
      if (!entry) return '#000';
      if (entry.region.includes('NADAC') || entry.region.includes('CMS')) return '#94a3b8';
      if (entry.isGouge) return '#000000'; 
      return '#22c55e';
  };

  const toggleMode = () => {
      setMode(prev => prev === 'DRUG' ? 'LAB' : 'DRUG');
      setAnalysisData(null);
      setImageUrl(null);
      setQuery('');
  };

  // ONBOARDING / MODE SELECTION
  if (!mode) {
      return (
          <div className="max-w-screen-xl mx-auto px-6 py-24 flex flex-col items-center">
              <h2 className="text-4xl font-bold tracking-tighter mb-12">SELECT INTELLIGENCE MODULE</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
                  <button 
                    onClick={() => setMode('DRUG')}
                    className="border border-black dark:border-white p-12 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors group flex flex-col items-center text-center"
                  >
                      <Pill size={64} strokeWidth={1} className="mb-6 group-hover:scale-110 transition-transform" />
                      <h3 className="text-2xl font-bold tracking-tight mb-2">PHARMACY</h3>
                      <p className="font-mono text-sm text-neutral-500 group-hover:text-neutral-300 dark:group-hover:text-neutral-700">
                          Analyze drug pricing, check NADAC data, and locate pharmacies.
                      </p>
                  </button>
                  <button 
                    onClick={() => setMode('LAB')}
                    className="border border-black dark:border-white p-12 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors group flex flex-col items-center text-center"
                  >
                      <TestTube2 size={64} strokeWidth={1} className="mb-6 group-hover:scale-110 transition-transform" />
                      <h3 className="text-2xl font-bold tracking-tight mb-2">LABORATORY</h3>
                      <p className="font-mono text-sm text-neutral-500 group-hover:text-neutral-300 dark:group-hover:text-neutral-700">
                          Convert Test Names to CPT, check CMS Fee Schedules, and find lab pricing.
                      </p>
                  </button>
              </div>
          </div>
      );
  }

  return (
    <div className="max-w-screen-2xl mx-auto px-4 md:px-6 py-8 overflow-y-auto">
      {/* Search Header */}
      <div className="border border-black dark:border-white p-1 mb-8 bg-white dark:bg-black">
        <div className="p-6 md:p-8 border border-black/10 dark:border-white/10 relative">
            <button 
                onClick={toggleMode}
                className="absolute top-4 right-4 text-[10px] font-bold uppercase border border-black dark:border-white px-3 py-1 flex items-center gap-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
            >
                <RefreshCw size={12} /> Mode: {mode} (Switch)
            </button>

            <h1 className="text-4xl font-bold tracking-tighter mb-6">{mode === 'DRUG' ? 'PHARMACY' : 'LABORATORY'} INTELLIGENCE</h1>
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1 group">
                    <div className="absolute top-0 left-0 bg-black dark:bg-white text-white dark:text-black text-[10px] font-mono px-2 py-0.5 z-10">
                        {mode === 'DRUG' ? 'DRUG NAME' : 'LAB TEST NAME'}
                    </div>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={mode === 'DRUG' ? "E.G. ADDERALL XR" : "E.G. LIPID PANEL OR CBC"}
                        className="w-full bg-transparent border-2 border-black dark:border-white h-14 pl-4 pr-12 font-mono text-sm focus:bg-neutral-50 dark:focus:bg-neutral-900 outline-none transition-colors placeholder:text-neutral-400 pt-3"
                    />
                    {mode === 'DRUG' && (
                        <button 
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute right-3 top-3 p-1.5 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-sm transition-colors"
                        >
                            {identifying ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
                        </button>
                    )}
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                </div>
                <div className="relative w-full md:w-64">
                    <div className="absolute top-0 left-0 bg-black dark:bg-white text-white dark:text-black text-[10px] font-mono px-2 py-0.5 z-10">REGION</div>
                    <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="ZIP CODE"
                        className="w-full bg-transparent border-2 border-black dark:border-white h-14 pl-4 font-mono text-sm focus:bg-neutral-50 dark:focus:bg-neutral-900 outline-none transition-colors placeholder:text-neutral-400 pt-3"
                    />
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="h-14 px-8 bg-black dark:bg-white text-white dark:text-black font-bold tracking-widest uppercase hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors disabled:opacity-50"
                >
                    {loading ? 'PROCESSING...' : 'RUN ANALYSIS'}
                </button>
            </form>
        </div>
      </div>

      {loading && (
          <div className="py-24 flex flex-col items-center justify-center font-mono">
              <Loader2 className="h-12 w-12 animate-spin mb-4" strokeWidth={1} />
              <div className="text-sm uppercase tracking-widest animate-pulse">
                  {mode === 'DRUG' ? 'Scanning pharmacy pricing APIs...' : 'Mapping CPT codes & checking CMS fees...'}
              </div>
          </div>
      )}

      {analysisData && analysisData.details && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 fade-in">
          
          {/* Main Info Card */}
          <div className="lg:col-span-12 border border-black dark:border-white flex flex-col md:flex-row bg-white dark:bg-black">
             <div className="md:w-80 border-b md:border-b-0 md:border-r border-black dark:border-white p-8 flex items-center justify-center bg-neutral-50 dark:bg-neutral-900 relative">
                 <div className="absolute top-4 left-4 font-mono text-xs text-neutral-400">FIG. 01</div>
                 {imageUrl ? (
                     <img src={imageUrl} alt="Visual" className="w-full h-48 object-contain mix-blend-multiply dark:mix-blend-normal" />
                 ) : (
                     <div className="font-mono text-xs animate-pulse">GENERATING VISUAL...</div>
                 )}
             </div>
             <div className="flex-1 p-8">
                 <div className="flex justify-between items-start mb-6">
                     <div>
                         <h2 className="text-4xl font-bold tracking-tighter mb-2">{analysisData.details.name}</h2>
                         <div className="font-mono text-sm text-neutral-500">
                             {mode === 'DRUG' ? 'DOSAGE: ' : 'CPT CODE: '}
                             {analysisData.details.dosage} / {analysisData.details.commonName}
                         </div>
                     </div>
                     <div className="text-right">
                         <div className="font-mono text-xs uppercase text-neutral-500 mb-1">GOUGE RISK</div>
                         <div className={`text-4xl font-bold font-mono ${analysisData.analysis?.riskScore > 50 ? 'text-rose-600' : 'text-emerald-600'}`}>
                             {analysisData.analysis?.riskScore || 0}<span className="text-lg">/100</span>
                         </div>
                     </div>
                 </div>
                 <p className="text-lg leading-relaxed font-light text-neutral-800 dark:text-neutral-200 mb-6 border-l-2 border-black dark:border-white pl-4">
                     {analysisData.details.description}
                 </p>
                 <div className="flex gap-2">
                     {analysisData.details.pros?.slice(0,3).map((p, i) => (
                         <span key={i} className="px-3 py-1 border border-black dark:border-white text-xs font-mono uppercase bg-neutral-100 dark:bg-neutral-900">{p}</span>
                     ))}
                 </div>
             </div>
          </div>

          {/* Analysis Column */}
          <div className="lg:col-span-5 space-y-8">
             <div className="border border-black dark:border-white p-8 bg-white dark:bg-black relative">
                 <div className="absolute top-0 right-0 bg-black dark:bg-white text-white dark:text-black text-[10px] font-mono px-2 py-1">ANALYSIS</div>
                 <h3 className="font-bold tracking-tight mb-4 text-lg">MARKET SENTIMENT</h3>
                 <p className="font-mono text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 mb-6">
                     {analysisData.analysis?.explanation}
                 </p>
                 <div className="grid grid-cols-2 gap-4">
                     <div className="border border-neutral-200 dark:border-neutral-800 p-4">
                         <div className="text-[10px] font-mono uppercase text-neutral-500 mb-1">STATUS</div>
                         <div className="font-bold">{analysisData.analysis?.marketStatus || 'Unknown'}</div>
                     </div>
                     <div className="border border-neutral-200 dark:border-neutral-800 p-4">
                         <div className="text-[10px] font-mono uppercase text-neutral-500 mb-1">VOLATILITY</div>
                         <div className="font-bold font-mono">{analysisData.analysis?.priceVolatility || 0}%</div>
                     </div>
                 </div>
             </div>

             {/* Price Chart */}
             <div className="border border-black dark:border-white p-8 bg-white dark:bg-black h-80">
                 <div className="font-mono text-xs text-neutral-500 mb-4">
                     {mode === 'DRUG' ? 'PRICE BENCHMARK (USD)' : 'CMS FEE vs LOCAL (USD)'}
                 </div>
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analysisData.priceHistory || []}>
                        <XAxis dataKey="region" stroke="#a3a3a3" fontSize={10} tickLine={false} axisLine={false} tick={{fontFamily: 'JetBrains Mono'}} />
                        <YAxis stroke="#a3a3a3" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} tick={{fontFamily: 'JetBrains Mono'}} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#000', borderColor: '#000', color: '#fff', borderRadius: '0px', fontFamily: 'JetBrains Mono', fontSize: '12px' }}
                            cursor={{fill: '#f5f5f5'}}
                        />
                        <ReferenceLine y={analysisData.details.averageNationalPrice} stroke="#000" strokeDasharray="3 3" />
                        <Bar dataKey="price" fill="#000" radius={[0, 0, 0, 0]}>
                             {analysisData.priceHistory?.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={getBarColor(entry)} />
                            ))}
                        </Bar>
                    </BarChart>
                 </ResponsiveContainer>
             </div>

             {/* Supply Chain Forecast (New) */}
             {mode === 'DRUG' && (
                 <div className="border border-black dark:border-white p-6 bg-neutral-50 dark:bg-neutral-900 min-h-[300px] relative">
                     <div className="absolute top-0 right-0 bg-black dark:bg-white text-white dark:text-black text-[10px] font-mono px-2 py-1 flex items-center gap-1">
                        <TrendingUp size={10} /> FORECAST MODEL
                     </div>
                     
                     <h3 className="font-bold text-sm mb-2 flex items-center gap-2">
                        SUPPLY CHAIN INTELLIGENCE
                     </h3>
                     
                     {supplyLoading ? (
                        <div className="h-full flex flex-col items-center justify-center space-y-3 opacity-50 pt-12">
                            <Loader2 size={24} className="animate-spin" />
                            <div className="text-[10px] font-mono uppercase text-center">
                                ANALYZING PROCUREMENT SIGNALS...<br/>THINKING BUDGET: 32K TOKENS
                            </div>
                        </div>
                     ) : supplyAnalysis ? (
                        <div className="fade-in">
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <div className="text-[10px] font-mono text-neutral-500">RISK LEVEL</div>
                                    <div className={`font-bold font-mono ${supplyAnalysis.riskLevel === 'CRITICAL' ? 'text-rose-600 animate-pulse' : supplyAnalysis.riskLevel === 'HIGH' ? 'text-amber-500' : 'text-emerald-600'}`}>
                                        {supplyAnalysis.riskLevel}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-mono text-neutral-500">SHORTAGE PROB</div>
                                    <div className="font-bold font-mono">{supplyAnalysis.shortageProbability}%</div>
                                </div>
                            </div>
                            
                            <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-4 border-l-2 border-black pl-2">
                                {supplyAnalysis.rootCause}
                            </p>

                            <div className="h-48 font-mono text-[10px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={supplyAnalysis.trends || []}>
                                        <XAxis dataKey="month" stroke="#a3a3a3" tickLine={false} axisLine={false} />
                                        <YAxis yAxisId="left" stroke="#a3a3a3" tickLine={false} axisLine={false} />
                                        <YAxis yAxisId="right" orientation="right" stroke="#000" tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#000', borderColor: '#000', color: '#fff', fontSize: '10px' }}
                                        />
                                        <Area yAxisId="left" type="monotone" dataKey="stockLevel" fill="#cbd5e1" stroke="none" fillOpacity={0.4} name="Stock Index" />
                                        <Line yAxisId="right" type="monotone" dataKey="projectedPrice" stroke="#000" strokeWidth={2} dot={false} name="Est. Price" />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                     ) : null}
                 </div>
             )}
             
             {/* Generic Options */}
             {mode === 'DRUG' && (analysisData.genericOptions?.length || 0) > 0 && (
                 <div className="border border-black dark:border-white p-6 bg-neutral-50 dark:bg-neutral-900">
                     <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                         <Shuffle size={16} /> GENERIC ALTERNATIVES
                     </h3>
                     <div className="space-y-2">
                        {analysisData.genericOptions?.map((opt, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-white dark:bg-black border border-neutral-200 dark:border-neutral-800 p-3">
                                <span className="font-mono text-sm">{opt.name}</span>
                                <span className="font-bold text-emerald-600 font-mono text-sm">~${(Number(opt.priceEstimate) || 0).toFixed(2)}</span>
                            </div>
                        ))}
                     </div>
                 </div>
             )}
          </div>

          {/* Pharmacy/Lab List */}
          <div className="lg:col-span-7">
              <div className="border border-black dark:border-white bg-white dark:bg-black h-full flex flex-col">
                  <div className="p-6 border-b border-black dark:border-white flex justify-between items-center bg-neutral-50 dark:bg-neutral-900">
                      <div>
                          <h3 className="font-bold tracking-tight">
                              {mode === 'DRUG' ? 'LIVE PHARMACY DATA' : 'AVAILABLE LABS & CLINICS'}
                          </h3>
                          <div className="font-mono text-xs text-neutral-500 mt-1">SOURCE: SEARCH • {location}</div>
                      </div>
                      <button 
                         onClick={() => onNavigateToMap(query, location, analysisData.localPharmacies || [])}
                         className="flex items-center gap-2 text-xs font-bold uppercase border border-black dark:border-white px-4 py-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                      >
                          <MapPin size={14} /> Open Geo-View
                      </button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                      {analysisData.localPharmacies?.map((facility, idx) => (
                          <div key={idx} className="border border-neutral-200 dark:border-neutral-800 p-4 hover:border-black dark:hover:border-white transition-colors group">
                              <div className="flex justify-between items-start mb-2">
                                  <div>
                                      <div className="font-bold text-lg">{facility.name}</div>
                                      <div className="text-xs font-mono text-neutral-500">{facility.type} • {facility.address}</div>
                                  </div>
                                  <div className="text-right">
                                      <div className="font-mono text-2xl font-bold">${(Number(facility.price) || 0).toFixed(2)}</div>
                                      <div className={`text-[10px] font-mono uppercase ${facility.price > analysisData.details.averageNationalPrice ? 'text-rose-600' : 'text-emerald-600'}`}>
                                          {facility.price > analysisData.details.averageNationalPrice ? 'ABOVE REF' : 'BELOW REF'}
                                      </div>
                                  </div>
                              </div>
                              
                              <div className="flex justify-end pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button 
                                     onClick={() => onNavigateToAdvocacy(query, facility.price, facility.name)}
                                     className="text-xs font-bold uppercase flex items-center gap-1 hover:underline"
                                  >
                                      Initiate Advocacy <ArrowRight size={12} />
                                  </button>
                              </div>
                          </div>
                      ))}
                      {(analysisData.localPharmacies?.length || 0) === 0 && (
                          <div className="p-12 text-center text-neutral-400 font-mono text-sm">NO DATA POINTS FOUND</div>
                      )}
                  </div>
              </div>
          </div>
          
          {/* National Analysis Dashboard */}
          {analysisData.nationalAnalysis && (
              <div className="lg:col-span-12 border border-black dark:border-white bg-white dark:bg-black p-8 mt-4">
                  <div className="flex flex-col md:flex-row justify-between items-start mb-8">
                      <div>
                           <div className="inline-flex items-center gap-2 bg-black dark:bg-white text-white dark:text-black px-3 py-1 text-[10px] font-mono font-bold uppercase mb-4">
                              <Map size={12} /> National Benchmark
                          </div>
                          <h3 className="text-2xl font-bold tracking-tighter">NATIONWIDE RETAIL ANALYSIS</h3>
                      </div>
                      <div className="text-right hidden md:block">
                          <div className="font-mono text-xs text-neutral-500 mb-1">PRICE SPREAD</div>
                          <div className="text-4xl font-bold font-mono tracking-tighter">${(Number(analysisData.nationalAnalysis.priceSpread) || 0).toFixed(2)}</div>
                      </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                      {analysisData.nationalAnalysis.retailers?.map((r, i) => (
                           <div key={i} className="border border-neutral-200 dark:border-neutral-800 p-6 hover:border-black dark:hover:border-white transition-colors group">
                              <div className="flex justify-between items-start mb-4">
                                  <span className="text-[10px] font-mono uppercase bg-neutral-100 dark:bg-neutral-900 px-2 py-1">{r.type.replace('_', ' ')}</span>
                                  {r.estimatedPrice < analysisData.details.averageNationalPrice && (
                                      <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
                                  )}
                              </div>
                              <div className="font-bold text-lg mb-1">{r.name}</div>
                              <div className="font-mono text-2xl font-bold group-hover:underline decoration-2 underline-offset-4 decoration-emerald-500">
                                  ${(Number(r.estimatedPrice) || 0).toFixed(2)}
                              </div>
                              <div className="text-xs text-neutral-500 mt-2 font-mono border-t border-neutral-100 dark:border-neutral-900 pt-2">
                                  {r.note || 'Est. Cash Price'}
                              </div>
                           </div>
                      ))}
                  </div>

                  <div className="bg-neutral-50 dark:bg-neutral-900 border border-black dark:border-white p-6 flex gap-4 items-start">
                      <Sparkles className="shrink-0 mt-1" size={20} />
                      <div>
                          <div className="font-bold text-sm uppercase tracking-wide mb-2">Gemini Buying Strategy</div>
                          <p className="font-mono text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                              {analysisData.nationalAnalysis.suggestion}
                          </p>
                      </div>
                  </div>
              </div>
          )}

        </div>
      )}
    </div>
  );
};

export default DrugAnalysis;
