
import React, { useState } from 'react';
import { checkNetworkStatus } from '../services/geminiService';
import { NetworkAnalysisResult } from '../types';
import { ShieldCheck, ShieldAlert, ShieldQuestion, Loader2, Building2, MapPin, Check, X, Activity, UserSearch, ExternalLink } from 'lucide-react';

const NetworkChecker: React.FC = () => {
    const [carrier, setCarrier] = useState('');
    const [plan, setPlan] = useState('');
    const [provider, setProvider] = useState('');
    const [zip, setZip] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<NetworkAnalysisResult | null>(null);

    const handleCheck = async (e: React.FormEvent) => {
        e.preventDefault();
        // Provider is now optional
        if (!carrier || !zip) {
            alert("Insurance Carrier and Zip Code are required.");
            return;
        }
        setLoading(true);
        setResult(null);
        try {
            const data = await checkNetworkStatus(carrier, plan, provider, zip);
            setResult(data);
        } catch (e) {
            console.error(e);
            alert("Network check failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        if (status === 'IN_NETWORK') return 'bg-emerald-600';
        if (status === 'OUT_OF_NETWORK') return 'bg-rose-600';
        return 'bg-amber-500';
    };

    const getStatusIcon = (status: string) => {
        if (status === 'IN_NETWORK') return <ShieldCheck size={48} />;
        if (status === 'OUT_OF_NETWORK') return <ShieldAlert size={48} />;
        return <ShieldQuestion size={48} />;
    };

    const getZocdocLink = (name: string) => {
        return `https://www.zocdoc.com/search?query=${encodeURIComponent(name)}&address=${encodeURIComponent(zip)}`;
    };

    return (
        <div className="max-w-screen-xl mx-auto px-6 py-12 h-[calc(100vh-64px)] overflow-y-auto">
            <div className="mb-12 border-b border-black dark:border-white pb-6">
                <h1 className="text-4xl font-bold tracking-tighter mb-2">NETWORK INTELLIGENCE</h1>
                <p className="font-mono text-sm text-neutral-500">PROVIDER DIRECTORY SCRAPER & PLAN NORMALIZER</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Input Form */}
                <div className="lg:col-span-4 h-fit border border-black dark:border-white p-6 bg-white dark:bg-black">
                    <h3 className="font-bold uppercase tracking-tight mb-6">Configuration</h3>
                    <form onSubmit={handleCheck} className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-mono font-bold uppercase mb-1">Insurance Carrier</label>
                            <input 
                                value={carrier} onChange={(e) => setCarrier(e.target.value)}
                                placeholder="E.g. Blue Cross Blue Shield, Aetna, United"
                                className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 p-3 font-mono text-sm outline-none focus:border-black dark:focus:border-white"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-mono font-bold uppercase mb-1">Plan Name / ID</label>
                            <input 
                                value={plan} onChange={(e) => setPlan(e.target.value)}
                                placeholder="E.g. PPO Gold, HMO Silver, Choice Plus"
                                className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 p-3 font-mono text-sm outline-none focus:border-black dark:focus:border-white"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-mono font-bold uppercase mb-1">Provider / Facility Name <span className="text-neutral-500 font-normal">(Optional)</span></label>
                            <input 
                                value={provider} onChange={(e) => setProvider(e.target.value)}
                                placeholder="Leave empty to search all local providers"
                                className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 p-3 font-mono text-sm outline-none focus:border-black dark:focus:border-white"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-mono font-bold uppercase mb-1">Service Zip Code</label>
                            <input 
                                value={zip} onChange={(e) => setZip(e.target.value)}
                                placeholder="Required for directory lookup"
                                className="w-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 p-3 font-mono text-sm outline-none focus:border-black dark:focus:border-white"
                            />
                        </div>

                        <button 
                            type="submit" disabled={loading}
                            className="w-full bg-black dark:bg-white text-white dark:text-black font-bold py-4 uppercase tracking-widest hover:opacity-80 disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
                        >
                            {loading ? <Loader2 className="animate-spin" size={16} /> : 'Verify Coverage'}
                        </button>
                    </form>
                </div>

                {/* Results Dashboard */}
                <div className="lg:col-span-8">
                    {!result && !loading && (
                        <div className="h-full border border-black dark:border-white p-12 bg-neutral-50 dark:bg-neutral-900 flex flex-col items-center justify-center text-center opacity-50">
                            <ShieldCheck size={64} strokeWidth={1} className="mb-4" />
                            <h3 className="text-xl font-bold mb-2">AWAITING INPUT</h3>
                            <p className="font-mono text-sm">Enter insurance details. <br/> Leave Provider blank to search the directory.</p>
                        </div>
                    )}

                    {loading && (
                        <div className="h-full border border-black dark:border-white p-12 flex flex-col items-center justify-center text-center bg-white dark:bg-black">
                            <Loader2 size={48} strokeWidth={1} className="animate-spin mb-6" />
                            <div className="font-mono text-sm animate-pulse">
                                QUERYING {carrier.toUpperCase()} DIRECTORIES...<br/>
                                {provider ? `VERIFYING STATUS FOR ${provider.toUpperCase()}` : 'SCANNING FOR IN-NETWORK DOCTORS'}...
                            </div>
                        </div>
                    )}

                    {result && (
                        <div className="space-y-6 fade-in">
                            {/* IF GENERAL SEARCH: Show Directory List Header */}
                            {result.searchType === 'GENERAL_DIRECTORY' ? (
                                <div className="bg-black dark:bg-white text-white dark:text-black p-8 border border-black dark:border-white">
                                    <div className="flex items-center gap-4 mb-4">
                                        <UserSearch size={48} />
                                        <div>
                                            <div className="font-mono text-xs font-bold uppercase mb-1 opacity-80">DIRECTORY RESULTS</div>
                                            <h2 className="text-3xl font-bold tracking-tighter uppercase">IN-NETWORK PROVIDERS</h2>
                                        </div>
                                    </div>
                                    <p className="font-mono text-sm max-w-lg border-l-2 border-white/30 pl-4">
                                        Found {result.alternatives?.length || 0} verified providers for <strong>{result.insurancePlan}</strong> in {zip}.
                                    </p>
                                </div>
                            ) : (
                                /* IF SPECIFIC SEARCH: Show Verdict Card */
                                <div className={`${getStatusColor(result.status)} text-white p-8 border border-black dark:border-white relative overflow-hidden`}>
                                    <div className="absolute top-0 right-0 p-4 opacity-20">
                                        <ShieldCheck size={120} />
                                    </div>
                                    <div className="relative z-10">
                                        <div className="font-mono text-xs font-bold uppercase mb-2 opacity-80">VERDICT STATUS</div>
                                        <div className="flex items-center gap-4 mb-4">
                                            {getStatusIcon(result.status)}
                                            <h2 className="text-5xl font-bold tracking-tighter uppercase">{result.status.replace('_', ' ')}</h2>
                                        </div>
                                        <p className="font-mono text-sm max-w-lg border-l-2 border-white/30 pl-4 mb-6">
                                            {result.verdictReason}
                                        </p>
                                        
                                        {result.status === 'IN_NETWORK' && (
                                            <a 
                                                href={getZocdocLink(result.providerName)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-2 bg-white text-emerald-900 px-4 py-2 text-sm font-bold uppercase hover:bg-emerald-50 transition-colors shadow-sharp"
                                            >
                                                Book on Zocdoc <ExternalLink size={14} />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Details Grid (Only for Specific Search or if we have confidence data) */}
                            {result.searchType !== 'GENERAL_DIRECTORY' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="border border-black dark:border-white p-6 bg-white dark:bg-black">
                                        <h4 className="font-bold text-sm uppercase mb-4 flex items-center gap-2">
                                            <Activity size={16} /> Plan Details
                                        </h4>
                                        <div className="space-y-3">
                                            <div className="flex justify-between border-b border-neutral-100 dark:border-neutral-800 pb-2">
                                                <span className="text-xs font-mono text-neutral-500">INSURANCE</span>
                                                <span className="text-sm font-bold">{result.insurancePlan}</span>
                                            </div>
                                            <div className="flex justify-between border-b border-neutral-100 dark:border-neutral-800 pb-2">
                                                <span className="text-xs font-mono text-neutral-500">PROVIDER</span>
                                                <span className="text-sm font-bold">{result.providerName}</span>
                                            </div>
                                            <div className="flex justify-between pb-2">
                                                <span className="text-xs font-mono text-neutral-500">EST. COPAY</span>
                                                <span className="text-sm font-bold">{result.estimatedCopay || 'N/A'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="border border-black dark:border-white p-6 bg-white dark:bg-black">
                                        <h4 className="font-bold text-sm uppercase mb-4 flex items-center gap-2">
                                            <ShieldCheck size={16} /> Confidence
                                        </h4>
                                        <div className="flex items-end gap-2 mb-2">
                                            <span className="text-6xl font-bold tracking-tighter">{result.confidenceScore}</span>
                                            <span className="text-lg font-mono mb-2">/100</span>
                                        </div>
                                        <div className="w-full h-2 bg-neutral-200 dark:bg-neutral-800 mt-2">
                                            <div className="h-full bg-black dark:bg-white" style={{width: `${result.confidenceScore}%`}}></div>
                                        </div>
                                        <div className="text-[10px] font-mono text-neutral-500 mt-2">
                                            LAST VERIFIED: {result.lastVerifiedDate}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* List of Providers (Used for both General Search and Alternatives) */}
                            {(result.searchType === 'GENERAL_DIRECTORY' || (result.status !== 'IN_NETWORK' && (result.alternatives?.length || 0) > 0)) && (
                                <div className="border border-black dark:border-white bg-white dark:bg-black">
                                    <div className="p-4 border-b border-black dark:border-white bg-neutral-50 dark:bg-neutral-900 font-bold text-sm uppercase">
                                        {result.searchType === 'GENERAL_DIRECTORY' ? 'Verified Providers List' : 'In-Network Alternatives Nearby'}
                                    </div>
                                    <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                                        {result.alternatives?.map((alt, idx) => (
                                            <div key={idx} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center hover:bg-neutral-50 dark:hover:bg-neutral-900 gap-4">
                                                <div className="flex items-start gap-3">
                                                    <div className="bg-emerald-100 dark:bg-emerald-900 p-2 rounded-full text-emerald-700 dark:text-emerald-300">
                                                        <Check size={16} />
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-sm">{alt.name}</div>
                                                        <div className="text-xs font-mono text-neutral-500 flex items-center gap-2">
                                                            <MapPin size={10} /> {alt.distance}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right flex flex-col items-end gap-2">
                                                    <div className="text-[10px] font-mono uppercase bg-black dark:bg-white text-white dark:text-black px-2 py-0.5">
                                                        {alt.networkStatus.replace('_', ' ')}
                                                    </div>
                                                    {alt.estimatedCostRating && (
                                                        <div className="text-[10px] font-mono text-neutral-500">
                                                            COST: {alt.estimatedCostRating}
                                                        </div>
                                                    )}
                                                    <a 
                                                        href={getZocdocLink(alt.name)}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 border border-neutral-300 dark:border-neutral-700 px-2 py-1 text-[10px] font-bold uppercase hover:border-black dark:hover:border-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                                                    >
                                                        Book on Zocdoc <ExternalLink size={10} />
                                                    </a>
                                                </div>
                                            </div>
                                        ))}
                                        {(result.alternatives?.length || 0) === 0 && (
                                            <div className="p-8 text-center text-neutral-500 font-mono text-sm">
                                                No specific provider matches found in this area.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NetworkChecker;
