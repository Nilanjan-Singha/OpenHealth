
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Pharmacy, PharmacyEstimate } from '../types';
import { findPharmacies, analyzePharmacyRoutes, mapPharmaciesToCoordinates } from '../services/geminiService';
import { Navigation2, Clock, Phone, Car, MapPin, Loader2, Sparkles, ArrowRight } from 'lucide-react';

const iconPerson = new L.Icon({
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const getPinColor = (level: string, isRecommended?: boolean) => {
    if (isRecommended) return 'hue-rotate-[100deg] saturate-[3] brightness-[1.2]'; 
    if(level === 'HIGH') return 'hue-rotate-[140deg] saturate-[3]'; 
    return 'grayscale contrast-[1.5] brightness-[0.4]';
};

interface Props {
    initialDrug?: string;
    initialLocation?: string;
    foundPharmacies?: PharmacyEstimate[];
    mapPharmacies: Pharmacy[];
    setMapPharmacies: (p: Pharmacy[]) => void;
}

const MapNavigator: React.FC<Props> = ({ 
    initialDrug = '', 
    initialLocation = '', 
    foundPharmacies = [],
    mapPharmacies,
    setMapPharmacies
}) => {
    const [drugName, setDrugName] = useState(initialDrug || 'Amoxicillin');
    const [location, setLocation] = useState(initialLocation || 'San Francisco, CA');
    const [origin, setOrigin] = useState('');
    const [loading, setLoading] = useState(false);
    const [viewList, setViewList] = useState(true);
    const [aiAnalysisMode, setAiAnalysisMode] = useState(false);

    useEffect(() => {
        // If we already have map results, don't overwrite them automatically
        if (mapPharmacies.length > 0) return;

        // If we came from Analysis page with specific results, sync them (geocode them)
        if (foundPharmacies.length > 0) {
            handleSyncMaps();
        } 
        // Otherwise, if we have basic search terms but no results, run a generic search
        else if (initialDrug && initialLocation && foundPharmacies.length === 0) {
            searchPharmacies();
        }
    }, [initialDrug, initialLocation, foundPharmacies, mapPharmacies.length]);

    const handleSyncMaps = async () => {
        setLoading(true);
        setAiAnalysisMode(true);
        try {
            // Geocode the specific list from Analysis
            const mapped = await mapPharmaciesToCoordinates(location, foundPharmacies);
            setMapPharmacies(mapped);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const searchPharmacies = async () => {
        setLoading(true);
        try {
            const results = await findPharmacies(drugName, location);
            setMapPharmacies(results);
            setAiAnalysisMode(false);
        } catch (e) { console.error(e); } finally { setLoading(false); }
    };

    const handleRouteAnalysis = async () => {
        if (!origin) { alert("Start location required"); return; }
        setLoading(true);
        setAiAnalysisMode(true);
        try {
            const candidates = foundPharmacies.length > 0 
                ? foundPharmacies 
                : mapPharmacies.map(p => ({ 
                    name: p.name, price: p.price, address: p.address, type: p.isIndie ? 'INDEPENDENT' : 'CHAIN' 
                  } as PharmacyEstimate));

            const results = await analyzePharmacyRoutes(origin, candidates);
            setMapPharmacies(results);
        } catch (e) { console.error(e); } finally { setLoading(false); }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-64px)] bg-white dark:bg-black">
            {/* Control Bar */}
            <div className="p-4 border-b border-black dark:border-white bg-neutral-50 dark:bg-neutral-900 flex flex-col xl:flex-row gap-4 items-start xl:items-center justify-between z-10">
                <div className="flex flex-col md:flex-row gap-2 w-full xl:w-auto font-mono text-sm">
                    {!aiAnalysisMode && mapPharmacies.length === 0 && (
                        <>
                            <input 
                                value={drugName} onChange={(e) => setDrugName(e.target.value)} 
                                className="bg-white dark:bg-black border border-black dark:border-white px-3 py-2 outline-none w-full md:w-48 placeholder:text-neutral-400"
                                placeholder="DRUG NAME"
                            />
                            <input 
                                value={location} onChange={(e) => setLocation(e.target.value)} 
                                className="bg-white dark:bg-black border border-black dark:border-white px-3 py-2 outline-none w-full md:w-32 placeholder:text-neutral-400"
                                placeholder="ZIP CODE"
                            />
                             <button onClick={searchPharmacies} disabled={loading} className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 font-bold uppercase hover:opacity-80">
                                Search
                            </button>
                        </>
                    )}
                    
                    <div className="flex items-center gap-0 w-full md:w-auto border border-black dark:border-white bg-white dark:bg-black">
                         <div className="pl-3 pr-2 text-neutral-400"><MapPin size={16} /></div>
                         <input 
                            value={origin} onChange={(e) => setOrigin(e.target.value)} 
                            className="bg-transparent px-2 py-2 outline-none w-full md:w-64"
                            placeholder="START ADDRESS (HOME/WORK)"
                         />
                         <button 
                            onClick={handleRouteAnalysis} disabled={loading || !origin}
                            className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 font-bold uppercase flex items-center gap-2 hover:opacity-80 disabled:opacity-50 h-full border-l border-black dark:border-white"
                        >
                            {loading && aiAnalysisMode ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                            AI Route
                        </button>
                    </div>
                </div>
                
                <div className="flex items-center gap-4 text-[10px] font-mono font-bold uppercase tracking-wider">
                    <div className="flex items-center gap-2"><span className="w-2 h-2 bg-emerald-500 rounded-full"></span> Best Value</div>
                    <div className="flex items-center gap-2"><span className="w-2 h-2 bg-black dark:bg-white rounded-full"></span> Standard</div>
                    <button onClick={() => setViewList(!viewList)} className="underline md:hidden">Toggle View</button>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden relative">
                {/* Sidebar */}
                <div className={`${viewList ? 'flex' : 'hidden'} md:flex flex-col w-full md:w-96 border-r border-black dark:border-white bg-white dark:bg-black overflow-y-auto z-20 absolute md:relative h-full`}>
                    <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 sticky top-0 font-mono text-xs font-bold uppercase">
                        RESULTS_LOG ({mapPharmacies.length})
                    </div>
                    
                    {loading && (
                         <div className="p-8 text-center font-mono text-xs animate-pulse">
                             SYNCING GEOSPATIAL DATA...
                         </div>
                    )}

                    {mapPharmacies.length === 0 && !loading && (
                        <div className="p-8 text-neutral-400 text-center font-mono text-sm">Waiting for input...</div>
                    )}

                    {mapPharmacies.map((p, idx) => (
                        <div key={idx} className={`p-5 border-b border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900 cursor-pointer group transition-colors ${p.isRecommended ? 'bg-emerald-50/50' : ''}`}>
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-sm">{p.name}</h4>
                                <span className={`font-mono font-bold ${p.isRecommended ? 'text-emerald-600' : ''}`}>${(Number(p.price) || 0).toFixed(2)}</span>
                            </div>
                            <p className="text-xs text-neutral-500 font-mono mb-3 truncate">{p.address}</p>
                            
                            {p.distance && (
                                <div className="grid grid-cols-2 gap-px bg-neutral-200 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 mb-3">
                                    <div className="bg-white dark:bg-black p-2 flex items-center gap-2 text-xs font-mono">
                                        <Car size={12} /> {p.distance}
                                    </div>
                                    <div className="bg-white dark:bg-black p-2 flex items-center gap-2 text-xs font-mono">
                                        <Clock size={12} /> {p.duration}
                                    </div>
                                </div>
                            )}

                            {p.aiReasoning && (
                                <div className="mb-3 text-xs italic text-neutral-600 dark:text-neutral-400 pl-2 border-l-2 border-neutral-300">
                                    "{p.aiReasoning}"
                                </div>
                            )}

                            <div className="flex gap-2 items-center flex-wrap">
                                {p.isRecommended && <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-2 py-0.5 font-bold uppercase tracking-wider">Rec.</span>}
                                {p.isIndie && <span className="text-[10px] border border-black dark:border-white px-2 py-0.5 font-mono uppercase">Indie</span>}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Map */}
                <div className="flex-1 h-full w-full bg-neutral-100 dark:bg-neutral-900 relative">
                    <MapContainer center={[37.7749, -122.4194]} zoom={12} style={{ height: '100%', width: '100%' }}>
                        <TileLayer
                            attribution='&copy; OpenStreetMap'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        {mapPharmacies.map((p, idx) => {
                             // Validate coordinates before rendering marker
                             if (!p.lat || !p.lng) return null;
                             
                             return (
                                <Marker 
                                    key={idx} 
                                    position={[p.lat, p.lng]} 
                                    icon={new L.Icon({ ...iconPerson.options, className: getPinColor(p.gougeLevel, p.isRecommended) })}
                                >
                                    <Popup className="font-sans">
                                        <div className="p-1 min-w-[200px]">
                                            <div className="font-bold mb-1">{p.name}</div>
                                            <div className="font-mono text-emerald-600 font-bold mb-2">${(Number(p.price) || 0).toFixed(2)}</div>
                                            <div className="text-xs text-neutral-600 mb-2">{p.address}</div>
                                            <a href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`} target="_blank" rel="noreferrer" className="block w-full text-center bg-black text-white px-2 py-1 text-xs font-bold uppercase">Navigate</a>
                                        </div>
                                    </Popup>
                                </Marker>
                            );
                        })}
                    </MapContainer>
                </div>
            </div>
        </div>
    );
};

export default MapNavigator;
