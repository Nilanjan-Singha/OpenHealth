
import React, { useState, useRef } from 'react';
import { Upload, Loader2, CheckCircle2, AlertTriangle, Sparkles, Gavel, Stethoscope, Search, X, TestTube2 } from 'lucide-react';
import { analyzeReceipt } from '../services/geminiService';
import { ReceiptAnalysisResult, AnalysisMode } from '../types';

interface Props {
    onDisputeBill: (facility: string, amount: number, issues: string) => void;
    onAnalyzeItem?: (name: string, mode: AnalysisMode) => void;
}

const ReceiptAnalysis: React.FC<Props> = ({ onDisputeBill, onAnalyzeItem }) => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReceiptAnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setImage(reader.result as string); setResult(null); };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    const base64 = image.split(',')[1];
    try {
        const data = await analyzeReceipt(base64);
        setResult(data);
    } catch (e) { console.error(e); alert("Failed to analyze document."); } finally { setLoading(false); }
  };

  const getDisputeReason = () => {
      if (!result?.billingCodes) return "Overbilling";
      const flagged = result.billingCodes.filter(c => c.flagged).map(c => `${c.code}: ${c.flagReason}`);
      return flagged.join('. ') || "Unclear billing charges";
  };

  return (
    <div className="max-w-screen-xl mx-auto px-6 py-12 h-full overflow-y-auto">
        <div className="mb-12 border-b border-black dark:border-white pb-6">
            <h1 className="text-4xl font-bold tracking-tighter mb-2">DOCUMENT PARSER</h1>
            <p className="font-mono text-sm text-neutral-500">UPLOAD: .JPG, .PNG // MODEL: GEMINI-3-PRO // MODE: THINKING</p>
        </div>

        {!result && (
            <div className="max-w-2xl mx-auto">
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed h-80 flex flex-col items-center justify-center cursor-pointer transition-all ${image ? 'border-black dark:border-white bg-neutral-50 dark:bg-neutral-900' : 'border-neutral-300 dark:border-neutral-700 hover:border-black dark:hover:border-white'}`}
                >
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                    
                    {image ? (
                        <div className="relative w-full h-full p-4">
                            <img src={image} alt="Preview" className="w-full h-full object-contain" />
                            <div className="absolute top-2 right-2 bg-black text-white p-1 rounded-full"><X size={16} /></div>
                        </div>
                    ) : (
                        <div className="text-center space-y-4">
                            <div className="w-16 h-16 border border-black dark:border-white rounded-full flex items-center justify-center mx-auto">
                                <Upload size={24} />
                            </div>
                            <div className="font-mono text-sm uppercase">Drop Medical Bill / Rx / Lab Order Here</div>
                        </div>
                    )}
                </div>

                <button 
                    onClick={handleAnalyze} disabled={!image || loading}
                    className="w-full mt-6 bg-black dark:bg-white text-white dark:text-black font-bold py-4 uppercase tracking-widest hover:opacity-80 disabled:opacity-50 transition-colors flex items-center justify-center gap-3"
                >
                    {loading ? <><Loader2 className="animate-spin" size={20} /> ANALYZING...</> : <><Sparkles size={20} /> EXTRACT DATA</>}
                </button>
            </div>
        )}

        {result && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 fade-in">
                {/* Summary Card */}
                <div className="border border-black dark:border-white p-6 bg-white dark:bg-black">
                    <div className="flex justify-between items-start mb-8 pb-4 border-b border-black dark:border-white">
                        <div>
                            <div className="font-mono text-xs text-neutral-500 uppercase mb-1">MERCHANT / PROVIDER</div>
                            <div className="text-2xl font-bold">{result.merchant || 'UNKNOWN'}</div>
                        </div>
                        {result.type !== 'PRESCRIPTION' && result.type !== 'LAB_ORDER' && (
                            <div className="text-right">
                                <div className="font-mono text-xs text-neutral-500 uppercase mb-1">TOTAL</div>
                                {/* Safe Number parsing to prevent TypeError on toFixed if undefined */}
                                <div className="text-2xl font-bold font-mono">${(Number(result.total) || 0).toFixed(2)}</div>
                            </div>
                        )}
                         {result.type === 'LAB_ORDER' && (
                            <div className="text-right">
                                <div className="font-mono text-xs text-neutral-500 uppercase mb-1">TYPE</div>
                                <div className="text-xl font-bold flex items-center gap-2 justify-end"><TestTube2 size={20} /> LAB REQ</div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-0 divide-y divide-neutral-200 dark:divide-neutral-800">
                        {/* RX / PHARMACY RECEIPT ITEMS */}
                        {((result.type === 'RX' || (result as any).type === 'PHARMACY_RECEIPT') || (result.items && result.items.length > 0)) && result.items?.map((item, idx) => (
                            <div key={idx} className="py-3 flex justify-between items-center">
                                <div>
                                    <div className="font-bold text-sm">{item.drugName} <span className="text-neutral-500 font-normal">x{item.qty}</span></div>
                                    <div className="text-[10px] font-mono uppercase">{item.isCovered ? 'INSURANCE' : 'CASH PAY'}</div>
                                </div>
                                <div className="font-mono font-bold">${(Number(item.price) || 0).toFixed(2)}</div>
                            </div>
                        ))}

                        {/* MEDICAL BILL CODES */}
                        {result.type === 'MEDICAL_BILL' && result.billingCodes?.map((code, idx) => (
                             <div key={idx} className="py-4">
                                <div className="flex justify-between mb-1">
                                    <div className="font-mono font-bold text-xs bg-neutral-200 dark:bg-neutral-800 px-1">{code.code}</div>
                                    <div className="font-mono font-bold">${(Number(code.charge) || 0).toFixed(2)}</div>
                                </div>
                                <div className="text-sm">{code.description}</div>
                                {code.flagged && (
                                    <div className="mt-2 flex items-center gap-2 text-rose-600 font-bold text-xs uppercase">
                                        <AlertTriangle size={12} /> {code.flagReason}
                                    </div>
                                )}
                             </div>
                        ))}

                        {/* PRESCRIPTION DETAILS */}
                        {result.type === 'PRESCRIPTION' && result.rxDetails?.map((rx, idx) => (
                            <div key={idx} className="py-4 space-y-2">
                                <div className="flex justify-between">
                                    <div className="font-bold text-lg">{rx.drugName}</div>
                                    <div className="font-mono text-sm text-neutral-500">{rx.dosage}</div>
                                </div>
                                <div className="text-sm italic text-neutral-600 dark:text-neutral-400">"{rx.instructions}"</div>
                                <div className="flex gap-2 pt-2">
                                     {onAnalyzeItem && (
                                        <button onClick={() => onAnalyzeItem(rx.drugName, 'DRUG')} className="text-[10px] font-bold uppercase border border-black dark:border-white px-2 py-1 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black">
                                            Run Price Check
                                        </button>
                                     )}
                                </div>
                            </div>
                        ))}

                         {/* LAB ORDER DETAILS */}
                         {result.type === 'LAB_ORDER' && result.labDetails?.map((lab, idx) => (
                            <div key={idx} className="py-4 space-y-2">
                                <div className="flex justify-between items-start">
                                    <div className="font-bold text-lg">{lab.testName}</div>
                                    <div className="font-mono text-xs bg-neutral-200 dark:bg-neutral-800 px-2 py-0.5">{lab.cptCode}</div>
                                </div>
                                <div className="text-sm text-neutral-600 dark:text-neutral-400">"{lab.clinicalUse}"</div>
                                {lab.instructions && <div className="text-xs font-mono text-neutral-500">NOTE: {lab.instructions}</div>}
                                <div className="flex gap-2 pt-2">
                                     {onAnalyzeItem && (
                                        <button onClick={() => onAnalyzeItem(lab.testName, 'LAB')} className="text-[10px] font-bold uppercase border border-black dark:border-white px-2 py-1 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black">
                                            Compare Lab Prices
                                        </button>
                                     )}
                                </div>
                            </div>
                        ))}

                        {/* FALLBACK IF NO ITEMS EXTRACTED */}
                        {(!result.items?.length && !result.billingCodes?.length && !result.rxDetails?.length && !result.labDetails?.length) && (
                            <div className="py-8 text-center text-neutral-400 font-mono text-xs">
                                No distinct line items found. See AI Analysis for details.
                            </div>
                        )}
                    </div>
                </div>

                {/* Analysis Card */}
                <div className="border border-black dark:border-white p-6 bg-neutral-50 dark:bg-neutral-900">
                    <h3 className="font-bold tracking-tight mb-6 flex items-center gap-2">
                        <Sparkles size={18} /> AUTOMATED REASONING
                    </h3>
                    
                    <div className="space-y-4 mb-8">
                        {result.insights?.map((insight, idx) => (
                            <div key={idx} className="flex gap-3 items-start">
                                <CheckCircle2 className="shrink-0 mt-0.5" size={16} />
                                <p className="text-sm leading-relaxed">{insight}</p>
                            </div>
                        ))}
                    </div>

                    {result.type === 'MEDICAL_BILL' && result.billingCodes?.some(c => c.flagged) && (
                        <div className="border-2 border-rose-500 p-4 bg-rose-50 dark:bg-rose-900/20">
                            <h4 className="font-bold text-rose-700 dark:text-rose-400 text-sm mb-2 flex items-center gap-2 uppercase tracking-wide">
                                <Gavel size={16} /> Fraud Detected
                            </h4>
                            <p className="text-xs mb-4 text-rose-800 dark:text-rose-300">
                                Specific billing codes appear to violate NCCI edits (unbundling). Recommended action: Dispute.
                            </p>
                            <button 
                                onClick={() => onDisputeBill(result.merchant, result.total, getDisputeReason())}
                                className="w-full bg-rose-600 text-white font-bold py-3 text-sm uppercase tracking-wide hover:bg-rose-700"
                            >
                                Initiate Dispute
                            </button>
                        </div>
                    )}

                    <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800">
                        <button onClick={() => { setImage(null); setResult(null); }} className="text-sm font-bold uppercase underline">
                            Reset Scanner
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default ReceiptAnalysis;
