import React, { useState, useMemo, useCallback } from 'react';
import { 
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend
} from 'recharts';
import { 
  LayoutDashboard, Filter, Download, Plus, 
  ChevronDown, Search, ArrowUpDown, PieChart as PieIcon,
  BarChart3, LineChart as LineIcon, AreaChart as AreaIcon,
  Table as TableIcon, Settings, X, ChevronRight,
  Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Papa from 'papaparse';
import { cn } from '../lib/utils';
import { DataRow, ColumnConfig, ChartType } from '../types';
import { inferColumnConfig, filterData, sortData, getUniqueValues } from '../lib/dataUtils';

const COLORS = ['#141414', '#F27D26', '#00FF00', '#4a4a4a', '#8E9299', '#DB2777', '#2563EB', '#D97706'];

export default function Dashboard() {
  const [data, setData] = useState<DataRow[]>([]);
  const [columns, setColumns] = useState<ColumnConfig[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChartType, setSelectedChartType] = useState<ChartType>('bar');
  const [xAxisKey, setXAxisKey] = useState<string>('');
  const [yAxisKey, setYAxisKey] = useState<string>('');
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [view, setView] = useState<'visualize' | 'data'>('visualize');

  // Handle data upload
  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        complete: (results) => {
          const parsedData = results.data as DataRow[];
          if (parsedData.length > 0) {
            setData(parsedData);
            const cols = inferColumnConfig(parsedData);
            setColumns(cols);
            setXAxisKey(cols[0].key);
            setYAxisKey(cols.find(c => c.type === 'number')?.key || cols[0].key);
          }
        }
      });
    } else if (file.name.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsedData = JSON.parse(e.target?.result as string);
          setData(parsedData);
          const cols = inferColumnConfig(parsedData);
          setColumns(cols);
          setXAxisKey(cols[0].key);
          setYAxisKey(cols.find(c => c.type === 'number')?.key || cols[0].key);
        } catch (err) {
          console.error('Invalid JSON', err);
        }
      };
      reader.readAsText(file);
    }
  }, []);

  // Process data for display
  const filteredData = useMemo(() => {
    let result = filterData(data, filters);
    
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(row => 
        Object.values(row).some(val => 
          String(val).toLowerCase().includes(lowerSearch)
        )
      );
    }

    if (sortConfig) {
      result = sortData(result, sortConfig.key, sortConfig.direction);
    }

    return result;
  }, [data, filters, searchTerm, sortConfig]);

  const toggleSort = (key: string) => {
    setSortConfig(current => {
      if (current?.key === key) {
        return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  const toggleFilter = (key: string, value: string) => {
    setFilters(prev => {
      const current = prev[key] || [];
      const updated = current.includes(value) 
        ? current.filter(v => v !== value)
        : [...current, value];
      
      return { ...prev, [key]: updated };
    });
  };

  // Load sample data
  const loadSampleData = useCallback(() => {
    const sample = [
      { Month: 'Jan', Category: 'Tech', Sales: 4000, Users: 2400, Region: 'North' },
      { Month: 'Feb', Category: 'Food', Sales: 3000, Users: 1398, Region: 'South' },
      { Month: 'Mar', Category: 'Tech', Sales: 2000, Users: 9800, Region: 'East' },
      { Month: 'Apr', Category: 'Games', Sales: 2780, Users: 3908, Region: 'West' },
      { Month: 'May', Category: 'Food', Sales: 1890, Users: 4800, Region: 'North' },
      { Month: 'Jun', Category: 'Tech', Sales: 2390, Users: 3800, Region: 'South' },
      { Month: 'Jul', Category: 'Games', Sales: 3490, Users: 4300, Region: 'East' },
    ];
    setData(sample);
    const cols = inferColumnConfig(sample);
    setColumns(cols);
    setXAxisKey('Month');
    setYAxisKey('Sales');
  }, []);

  if (data.length === 0) {
    return (
      <div className="min-h-screen bg-[#F5F5F0] flex items-center justify-center p-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-3xl p-12 shadow-xl text-center border-t-4 border-[#141414]"
        >
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-[#E4E3E0] rounded-2xl">
              <Database className="w-12 h-12 text-[#141414]" />
            </div>
          </div>
          <h1 className="text-3xl font-serif italic mb-4">InsightsHub</h1>
          <p className="text-gray-500 mb-8 leading-relaxed">
            Upload your data to start generating beautiful, interactive visualizations. We support CSV and JSON formats.
          </p>
          <div className="space-y-4">
            <label className="block w-full cursor-pointer">
              <span className="flex items-center justify-center gap-2 bg-[#141414] text-white py-4 px-6 rounded-xl font-medium hover:bg-[#F27D26] transition-colors shadow-lg shadow-black/10">
                <Plus className="w-5 h-5" />
                Upload Data Source
              </span>
              <input type="file" className="hidden" accept=".csv,.json" onChange={handleFileUpload} />
            </label>
            <button 
              onClick={loadSampleData}
              className="w-full flex items-center justify-center gap-2 bg-white text-[#141414] border-2 border-gray-100 py-4 px-6 rounded-xl font-medium hover:border-[#141414] transition-all"
            >
              <LayoutDashboard className="w-5 h-5" />
              Try with Sample Data
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#F5F5F0] text-[#141414] overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-[#141414]/10 flex flex-col shadow-sm">
        <div className="p-6 border-b border-[#141414]/10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-[#141414] rounded-lg flex items-center justify-center text-white font-serif italic text-xl">I</div>
            <h1 className="text-xl font-serif italic tracking-tight">InsightsHub</h1>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 mb-2 block">Visualization Type</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { type: 'bar', icon: BarChart3 },
                  { type: 'line', icon: LineIcon },
                  { type: 'area', icon: AreaIcon },
                  { type: 'pie', icon: PieIcon },
                ].map(({ type, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => setSelectedChartType(type as ChartType)}
                    className={cn(
                      "flex items-center justify-center p-3 rounded-xl border-2 transition-all",
                      selectedChartType === type 
                        ? "bg-[#141414] border-[#141414] text-white shadow-lg" 
                        : "border-transparent bg-gray-100 text-gray-500 hover:bg-gray-200"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 mb-2 block">X-Axis Dimension</label>
              <select 
                value={xAxisKey}
                onChange={(e) => setXAxisKey(e.target.value)}
                className="w-full bg-gray-100 border-none rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-[#141414] outline-none appearance-none"
              >
                {columns.map(col => (
                  <option key={col.key} value={col.key}>{col.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 mb-2 block">Y-Axis Measurement</label>
              <select 
                value={yAxisKey}
                onChange={(e) => setYAxisKey(e.target.value)}
                className="w-full bg-gray-100 border-none rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-[#141414] outline-none appearance-none"
              >
                {columns.filter(c => c.type === 'number').map(col => (
                  <option key={col.key} value={col.key}>{col.label}</option>
                ))}
                {columns.filter(c => c.type !== 'number').map(col => (
                  <option key={col.key} value={col.key}>{col.label} (Count)</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">Active Filters</h2>
            <button 
              onClick={() => setFilters({})}
              className="text-[10px] uppercase font-bold hover:text-[#F27D26]"
            >
              Reset
            </button>
          </div>
          
          <div className="space-y-6">
            {columns.filter(c => c.type === 'string' || c.type === 'boolean').slice(0, 3).map(col => {
              const uniqueValues = getUniqueValues(data, col.key).slice(0, 5);
              return (
                <div key={col.key}>
                  <label className="text-xs font-medium mb-3 block">{col.label}</label>
                  <div className="space-y-2">
                    {uniqueValues.map(val => (
                      <label key={val} className="flex items-center gap-3 cursor-pointer group">
                        <input 
                          type="checkbox" 
                          checked={(filters[col.key] || []).includes(val)}
                          onChange={() => toggleFilter(col.key, val)}
                          className="hidden"
                        />
                        <div className={cn(
                          "w-4 h-4 rounded border transition-all flex items-center justify-center",
                          (filters[col.key] || []).includes(val)
                            ? "bg-[#141414] border-[#141414]"
                            : "border-gray-300 group-hover:border-[#141414]"
                        )}>
                          {(filters[col.key] || []).includes(val) && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                        </div>
                        <span className="text-sm text-gray-600 group-hover:text-[#141414]">{val}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-6 border-t border-[#141414]/10 bg-gray-50/50">
          <label className="flex items-center gap-3 cursor-pointer group p-3 bg-white border border-[#141414]/10 rounded-xl hover:border-[#141414] transition-all">
            <Database className="w-4 h-4 text-gray-400 group-hover:text-[#F27D26]" />
            <span className="text-sm font-medium text-gray-600 group-hover:text-[#141414]">Switch Data</span>
            <input type="file" className="hidden" accept=".csv,.json" onChange={handleFileUpload} />
          </label>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-[#141414]/10 flex items-center justify-between px-8">
          <div className="flex items-center gap-8">
            <nav className="flex items-center p-1 bg-gray-100 rounded-xl">
              <button
                onClick={() => setView('visualize')}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  view === 'visualize' ? "bg-white text-[#141414] shadow-sm" : "text-gray-500 hover:text-[#141414]"
                )}
              >
                <BarChart3 className="w-4 h-4" />
                Visualizations
              </button>
              <button
                onClick={() => setView('data')}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  view === 'data' ? "bg-white text-[#141414] shadow-sm" : "text-gray-500 hover:text-[#141414]"
                )}
              >
                <TableIcon className="w-4 h-4" />
                Raw Data
              </button>
            </nav>

            <div className="relative group">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#141414]" />
              <input 
                type="text"
                placeholder="Search across columns..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-gray-100 border-none rounded-xl pl-11 pr-4 py-2.5 text-sm w-80 focus:ring-0 focus:bg-gray-200 transition-all outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-[#141414] rounded-xl text-sm font-medium transition-all">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          {view === 'visualize' ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              {/* Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-[#141414]/5 shadow-sm">
                  <div className="text-[10px] uppercase font-bold tracking-widest text-[#F27D26] mb-1">Total Records</div>
                  <div className="text-3xl font-serif italic">{filteredData.length.toLocaleString()}</div>
                  <div className="mt-2 text-xs text-green-600 font-medium flex items-center gap-1">
                    <Plus className="w-3 h-3" />
                     {((filteredData.length / (data.length || 1)) * 100).toFixed(1)}% of base
                  </div>
                </div>
                {columns.filter(c => c.type === 'number').slice(0, 3).map(col => {
                  const sum = filteredData.reduce((acc, row) => acc + (Number(row[col.key]) || 0), 0);
                  const avg = sum / (filteredData.length || 1);
                  return (
                    <div key={col.key} className="bg-white p-6 rounded-3xl border border-[#141414]/5 shadow-sm">
                      <div className="text-[10px] uppercase font-bold tracking-widest text-gray-400 mb-1">Avg {col.label}</div>
                      <div className="text-3xl font-serif italic">
                        {avg > 1000 ? `${(avg/1000).toFixed(1)}k` : avg.toFixed(1)}
                      </div>
                      <div className="mt-2 text-xs text-gray-400 font-mono">
                        Sum: {sum.toLocaleString()}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Chart Container */}
              <div className="bg-white p-8 rounded-[40px] border border-[#141414]/10 shadow-xl overflow-hidden relative">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-2xl font-serif italic text-[#141414]">
                      {selectedChartType.charAt(0).toUpperCase() + selectedChartType.slice(1)} Analysis
                    </h3>
                    <p className="text-sm text-gray-400 mt-1">Correlation between {xAxisKey} and {yAxisKey}</p>
                  </div>
                  <div className="flex items-center gap-2 p-1 bg-gray-100 rounded-xl">
                    <button className="p-2 hover:bg-white rounded-lg transition-all text-gray-400">
                      <Settings className="w-4 h-4" />
                    </button>
                    <div className="w-[1px] h-4 bg-gray-300 mx-1" />
                    <button className="p-2 hover:bg-white rounded-lg transition-all text-gray-400">
                      <ArrowUpDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {selectedChartType === 'bar' ? (
                      <BarChart data={filteredData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis 
                          dataKey={xAxisKey} 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 11, fill: '#8E9299' }}
                          dy={10}
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 11, fill: '#8E9299' }}
                        />
                        <Tooltip 
                          contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                          cursor={{ fill: '#F5F5F0' }}
                        />
                        <Bar 
                          dataKey={yAxisKey} 
                          fill="#141414" 
                          radius={[6, 6, 0, 0]} 
                          animationDuration={1500}
                        />
                      </BarChart>
                    ) : selectedChartType === 'line' ? (
                      <LineChart data={filteredData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey={xAxisKey} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#8E9299' }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#8E9299' }} />
                        <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Line type="monotone" dataKey={yAxisKey} stroke="#141414" strokeWidth={3} dot={{ r: 4, fill: '#F27D26', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} animationDuration={1500} />
                      </LineChart>
                    ) : selectedChartType === 'area' ? (
                      <AreaChart data={filteredData}>
                        <defs>
                          <linearGradient id="colorY" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#F27D26" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#F27D26" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey={xAxisKey} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#8E9299' }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#8E9299' }} />
                        <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Area type="monotone" dataKey={yAxisKey} stroke="#F27D26" strokeWidth={3} fillOpacity={1} fill="url(#colorY)" animationDuration={1500} />
                      </AreaChart>
                    ) : (
                      <PieChart>
                        <Pie
                          data={filteredData.slice(0, 10)}
                          cx="50%"
                          cy="50%"
                          innerRadius={80}
                          outerRadius={120}
                          paddingAngle={5}
                          dataKey={yAxisKey}
                          nameKey={xAxisKey}
                          animationDuration={1500}
                        >
                          {filteredData.slice(0, 10).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Legend />
                      </PieChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-[32px] border border-[#141414]/10 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-14rem)] animate-in fade-in zoom-in-95 duration-500">
              <div className="overflow-auto flex-1">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-white z-10 border-b-2 border-[#141414]/10">
                    <tr>
                      {columns.map(col => (
                        <th 
                          key={col.key}
                          onClick={() => toggleSort(col.key)}
                          className="px-6 py-4 text-[10px] uppercase font-bold tracking-widest text-gray-400 cursor-pointer hover:text-[#141414] transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            {col.label}
                            {sortConfig?.key === col.key ? (
                              <ArrowUpDown className={cn("w-3 h-3 text-[#F27D26]", sortConfig.direction === 'desc' && "rotate-180")} />
                            ) : (
                              <ArrowUpDown className="w-3 h-3 opacity-0 group-hover:opacity-100" />
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((row, idx) => (
                      <tr key={idx} className="border-b border-[#141414]/5 hover:bg-gray-50/80 transition-colors group">
                        {columns.map(col => (
                          <td key={col.key} className={cn(
                            "px-6 py-4 text-sm",
                            col.type === 'number' ? "font-mono text-gray-500" : "text-gray-700"
                          )}>
                            {String(row[col.key])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-[#141414]/5 bg-gray-50 text-[10px] font-bold uppercase tracking-widest text-gray-400 flex justify-between items-center">
                <span>Showing {filteredData.length} of {data.length} records</span>
                <span className="font-mono">Ready for Export</span>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
