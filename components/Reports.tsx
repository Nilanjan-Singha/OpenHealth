
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { FileDown, AlertTriangle, Radio, Loader2 } from 'lucide-react';
import { getGlobalReports } from '../services/geminiService';
import { GlobalReport } from '../types';

const Reports: React.FC = () => {
  const [data, setData] = useState<GlobalReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const report = await getGlobalReports();
        setData(report);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleExport = () => {
    if (!data) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Trends Section
    csvContent += "--- GLOBAL PRICE TRENDS ---\n";
    csvContent += "Drug Name,Retail Price,Fair Price (Ref)\n";
    data.trends.forEach(row => {
        csvContent += `"${row.name}",${row.avgPrice},${row.fairPrice}\n`;
    });

    // Shortages Section
    csvContent += "\n--- SUPPLY CHAIN RISK ---\n";
    csvContent += "Subject,Risk Score (0-100)\n";
    data.shortages.forEach(row => {
        csvContent += `"${row.subject}",${row.score}\n`;
    });

    // Watchlist Section
    csvContent += "\n--- FACILITY WATCHLIST ---\n";
    csvContent += "Facility Name,Complaints,Flag Type\n";
    data.watchlist.forEach(row => {
        csvContent += `"${row.name}",${row.complaints},"${row.flag}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `OPEN_HEALTH_REPORT_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
        <div className="max-w-screen-xl mx-auto px-6 py-12 h-full flex flex-col items-center justify-center font-mono">
            <Loader2 className="h-12 w-12 animate-spin mb-4" strokeWidth={1} />
            <div className="text-sm uppercase tracking-widest animate-pulse text-center">
                AGGREGATING GLOBAL INTELLIGENCE STREAMS...<br/>
                SCANNING FDA SHORTAGE LISTS & CMS DATA
            </div>
        </div>
    );
  }

  if (!data) return (
      <div className="max-w-screen-xl mx-auto px-6 py-12 text-center font-mono">
          FAILED TO LOAD INTELLIGENCE FEED. TRY AGAIN LATER.
      </div>
  );

  // Format radar data for Recharts
  const radarData = data.shortages.map(s => ({
      subject: s.subject,
      A: s.score,
      fullMark: 100
  }));

  return (
    <div className="max-w-screen-xl mx-auto px-6 py-12 overflow-y-auto">
      <div className="flex justify-between items-center mb-12 pb-6 border-b border-black dark:border-white">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter mb-2">GLOBAL INTELLIGENCE</h1>
          <p className="font-mono text-sm text-neutral-500">REAL-TIME AGGREGATED PRICING & FRAUD ALERTS</p>
        </div>
        <button 
            onClick={handleExport}
            className="flex items-center gap-2 bg-black dark:bg-white text-white dark:text-black px-4 py-2 font-bold uppercase text-xs tracking-wider hover:opacity-80 transition-opacity"
        >
          <FileDown size={16} /> Export CSV
        </button>
      </div>

      {/* Top Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="border border-black dark:border-white p-6 bg-white dark:bg-black">
          <h3 className="font-bold tracking-tight mb-6">PRICE DISPARITY INDEX (TOP 5)</h3>
          <div className="h-80 font-mono text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.trends} layout="vertical">
                <XAxis type="number" stroke="#a3a3a3" tickFormatter={(v) => `$${v}`} />
                <YAxis dataKey="name" type="category" stroke="#a3a3a3" width={100} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#000', borderColor: '#000', color: '#fff', borderRadius: '0px' }}
                    cursor={{fill: 'transparent'}}
                />
                <Legend />
                <Bar dataKey="avgPrice" name="Market" fill="#000" radius={[0, 0, 0, 0]} barSize={20} />
                <Bar dataKey="fairPrice" name="Fair Value" fill="#94a3b8" radius={[0, 0, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Shortage Radar */}
        <div className="border border-black dark:border-white p-6 bg-white dark:bg-black relative">
            <div className="absolute top-0 right-0 bg-rose-600 text-white text-[10px] font-mono px-2 py-1 flex items-center gap-1">
                <Radio size={10} className="animate-pulse" /> LIVE WATCH
            </div>
            <h3 className="font-bold tracking-tight mb-2">PREDICTIVE SHORTAGE RADAR</h3>
            <p className="font-mono text-xs text-neutral-500 mb-6">SUPPLY CHAIN DISRUPTION PROBABILITY (0-100)</p>
            
            <div className="h-72 font-mono text-[10px]">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                        <PolarGrid stroke="#e5e5e5" />
                        <PolarAngleAxis dataKey="subject" tick={{fill: '#a3a3a3', fontSize: 10}} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar name="Shortage Risk" dataKey="A" stroke="#000" fill="#000" fillOpacity={0.6} />
                        <Tooltip contentStyle={{ backgroundColor: '#000', borderColor: '#000', color: '#fff' }} />
                    </RadarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>

      {/* Facility Watchlist */}
      <div className="border border-black dark:border-white p-8 bg-white dark:bg-black mb-8">
           <h3 className="font-bold tracking-tight mb-6">FACILITY WATCHLIST</h3>
           <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs font-mono font-bold uppercase bg-neutral-100 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border-b border-black dark:border-white">
                        <tr>
                            <th className="px-6 py-4">Facility Name</th>
                            <th className="px-6 py-4">Volume</th>
                            <th className="px-6 py-4">Primary Flag</th>
                            <th className="px-6 py-4">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                        {data.watchlist.map((fac, idx) => (
                            <tr key={idx} className="hover:bg-neutral-50 dark:hover:bg-neutral-900 text-neutral-900 dark:text-neutral-200">
                                <td className="px-6 py-4 font-bold">{fac.name}</td>
                                <td className="px-6 py-4 font-mono">{fac.complaints} REPORTS</td>
                                <td className="px-6 py-4">
                                    <span className="bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200 text-[10px] font-bold uppercase px-2 py-1">
                                        {fac.flag}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-neutral-500">
                                        <AlertTriangle size={14} /> Under Audit
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
           </div>
      </div>
    </div>
  );
};

export default Reports;
