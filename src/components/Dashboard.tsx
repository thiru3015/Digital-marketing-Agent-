import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  Contact, Campaign, Task, Interaction, DashboardStats 
} from '../types';
import { 
  TrendingUp, Users, Percent, DollarSign, Calendar, AlertTriangle, 
  ChevronRight, Calculator, Plus, CheckCircle, ArrowUpRight
} from 'lucide-react';

interface DashboardProps {
  contacts: Contact[];
  campaigns: Campaign[];
  tasks: Task[];
  interactions: Interaction[];
  onAddContactClick: () => void;
  onAddTaskClick: () => void;
  onSelectTab: (tab: 'dashboard' | 'contacts' | 'pipeline' | 'campaigns' | 'tasks') => void;
}

const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe', '#eff6ff'];

export default function Dashboard({
  contacts,
  campaigns,
  tasks,
  interactions,
  onAddContactClick,
  onAddTaskClick,
  onSelectTab
}: DashboardProps) {
  // ROI Pitch Calculator State
  const [calcBudget, setCalcBudget] = useState<number>(5000);
  const [calcCpc, setCalcCpc] = useState<number>(2.5);
  const [calcConvRate, setCalcConvRate] = useState<number>(4.5); // in percent
  const [calcAvgDealValue, setCalcAvgDealValue] = useState<number>(500);

  // Calculate dynamic dashboard statistics
  const stats = useMemo<DashboardStats>(() => {
    // Pipeline value = sum of deal values for contacts not marked client_past or lead_lost
    const pipelineSum = contacts
      .filter(c => c.status !== 'client_past' && c.status !== 'lead_lost')
      .reduce((sum, c) => sum + c.dealValue, 0);

    const activeClients = contacts.filter(c => c.status === 'client_active').length;

    // Average ROI from campaigns (active and completed)
    const activeAndCompletedCamps = campaigns.filter(c => c.monthlySpend > 0 || c.revenueGenerated > 0);
    const totalSpend = activeAndCompletedCamps.reduce((sum, c) => sum + (c.monthlySpend || 1), 0);
    const totalRev = activeAndCompletedCamps.reduce((sum, c) => sum + c.revenueGenerated, 0);
    const avgRoas = totalSpend > 0 ? Number((totalRev / totalSpend).toFixed(2)) : 0;

    // Monthly Recurring Revenue = sum of deal values for active clients
    const mrr = contacts
      .filter(c => c.status === 'client_active')
      .reduce((sum, c) => sum + c.dealValue, 0);

    return {
      totalPipelineValue: pipelineSum,
      activeClientsCount: activeClients,
      avgRoas: avgRoas,
      monthlyRecurringRevenue: mrr
    };
  }, [contacts, campaigns]);

  // Lead sources data formatting
  const leadSourceData = useMemo(() => {
    const sourcesMap: Record<string, number> = {};
    contacts.forEach(c => {
      sourcesMap[c.leadSource] = (sourcesMap[c.leadSource] || 0) + 1;
    });
    return Object.entries(sourcesMap).map(([name, value]) => ({ name, value }));
  }, [contacts]);

  // Campaigns performance data
  const campaignChartData = useMemo(() => {
    return campaigns.map(c => ({
      name: c.name.length > 20 ? c.name.substring(0, 20) + '...' : c.name,
      Spend: c.monthlySpend || 1000, // safety fallback if 0
      Revenue: c.revenueGenerated,
      Leads: c.leadsGenerated,
      ROAS: c.monthlySpend > 0 ? Number((c.revenueGenerated / c.monthlySpend).toFixed(1)) : 0
    }));
  }, [campaigns]);

  // High priority pending tasks
  const pendingTasks = useMemo(() => {
    return tasks
      .filter(t => t.status === 'pending')
      .sort((a, b) => {
        const priorityScore = { high: 3, medium: 2, low: 1 };
        return priorityScore[b.priority] - priorityScore[a.priority];
      })
      .slice(0, 4);
  }, [tasks]);

  // Recent interactions
  const recentInteractions = useMemo(() => {
    return [...interactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 4);
  }, [interactions]);

  // ROI pitch calculation logic
  const pitchResults = useMemo(() => {
    const estimatedClicks = Math.round(calcBudget / Math.max(0.1, calcCpc));
    const estimatedLeads = Math.round(estimatedClicks * (calcConvRate / 100));
    const costPerLead = estimatedLeads > 0 ? Number((calcBudget / estimatedLeads).toFixed(2)) : 0;
    
    // Assume 15% close rate from lead to client as agency industry average
    const closingRate = 0.15;
    const estimatedSales = Math.round(estimatedLeads * closingRate);
    const projectedRevenue = estimatedSales * calcAvgDealValue;
    const projectedRoas = calcBudget > 0 ? Number((projectedRevenue / calcBudget).toFixed(1)) : 0;

    return {
      clicks: estimatedClicks,
      leads: estimatedLeads,
      costPerLead: costPerLead,
      sales: estimatedSales,
      projectedRevenue: projectedRevenue,
      projectedRoas: projectedRoas
    };
  }, [calcBudget, calcCpc, calcConvRate, calcAvgDealValue]);

  return (
    <div className="space-y-6" id="dashboard-container">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-2">
        <div>
          <h1 className="text-2xl font-sans font-medium tracking-tight text-slate-900" id="dash-heading">
            Workspace Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1" id="dash-subtitle">
            A comprehensive look at your digital marketing agency's pipeline, clients, and campaign performance.
          </p>
        </div>
        <div className="flex space-x-3 mt-4 md:mt-0">
          <button
            onClick={onAddContactClick}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors rounded-lg shadow-xs"
            id="dash-add-contact-btn"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Client Lead
          </button>
          <button
            onClick={onAddTaskClick}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors rounded-lg shadow-xs"
            id="dash-add-task-btn"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-grid">
        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-xs transition-transform hover:-translate-y-0.5" id="stat-card-pipeline">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Pipeline Value</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-sans font-semibold text-slate-800" id="val-pipeline">
              ${stats.totalPipelineValue.toLocaleString()}
            </h3>
            <span className="text-xs text-emerald-600 font-medium flex items-center mt-1">
              Active interest & proposals
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-xs transition-transform hover:-translate-y-0.5" id="stat-card-clients">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Active Clients</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-sans font-semibold text-slate-800" id="val-clients">
              {stats.activeClientsCount}
            </h3>
            <span className="text-xs text-slate-500 flex items-center mt-1">
              On retainer services
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-xs transition-transform hover:-translate-y-0.5" id="stat-card-mrr">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Agency MRR</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-sans font-semibold text-slate-800" id="val-mrr">
              ${stats.monthlyRecurringRevenue.toLocaleString()}
            </h3>
            <span className="text-xs text-slate-500 flex items-center mt-1 font-medium">
              Monthly Recurring Revenue
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-xs transition-transform hover:-translate-y-0.5" id="stat-card-roas">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Avg. Campaign ROAS</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-sans font-semibold text-slate-800" id="val-roas">
              {stats.avgRoas}x
            </h3>
            <span className="text-xs text-emerald-600 font-medium flex items-center mt-1">
              Revenue return ratio
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="charts-grid-container">
        {/* Ad Spend vs Revenue generated */}
        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-xs lg:col-span-2 flex flex-col" id="chart-card-performance">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-sans font-medium text-slate-800">Campaign Budget & Return</h3>
            <span className="text-xs font-mono text-slate-400">USD Values</span>
          </div>
          <div className="h-80 w-full flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={campaignChartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} 
                  formatter={(value) => [`$${value.toLocaleString()}`, '']}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="Spend" fill="#93c5fd" radius={[4, 4, 0, 0]} name="Monthly Ad Spend" />
                <Bar dataKey="Revenue" fill="#2563eb" radius={[4, 4, 0, 0]} name="Generated Revenue" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Sources Pie */}
        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-xs flex flex-col" id="chart-card-sources">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-sans font-medium text-slate-800">Lead Source Distribution</h3>
            <button onClick={() => onSelectTab('contacts')} className="text-xs text-blue-600 hover:underline flex items-center">
              View Contacts <ArrowUpRight className="w-3 h-3 ml-0.5" />
            </button>
          </div>
          <div className="h-60 w-full flex-1 flex items-center justify-center min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={leadSourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {leadSourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] text-slate-500 font-sans border-t border-slate-50 pt-3" id="pie-legend">
            {leadSourceData.map((source, index) => (
              <div key={source.name} className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                <span className="truncate max-w-[100px]">{source.name} ({source.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* pitch tool & interactive agent sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="dashboard-bottom-grid">
        {/* ROI Pitch Calculator - 7 cols */}
        <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-xs lg:col-span-7" id="roi-pitch-calculator-card">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <div className="flex items-center space-x-2">
              <Calculator className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-sans font-medium text-slate-800">Ad Campaign Pitch Calculator</h3>
            </div>
            <span className="bg-blue-50 text-blue-700 text-[10px] font-mono px-2 py-0.5 rounded-full uppercase">Lead Closer Tool</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5" id="roi-inputs">
            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">Monthly Ad Budget</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-400 text-sm">$</span>
                <input 
                  type="number" 
                  value={calcBudget}
                  onChange={(e) => setCalcBudget(Number(e.target.value))}
                  className="w-full pl-7 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <input 
                type="range" 
                min="1000" 
                max="50000" 
                step="1000"
                value={calcBudget} 
                onChange={(e) => setCalcBudget(Number(e.target.value))}
                className="w-full mt-2 accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">Average Cost Per Click (CPC)</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-400 text-sm">$</span>
                <input 
                  type="number" 
                  step="0.1"
                  value={calcCpc}
                  onChange={(e) => setCalcCpc(Number(e.target.value))}
                  className="w-full pl-7 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <input 
                type="range" 
                min="0.2" 
                max="10" 
                step="0.1"
                value={calcCpc} 
                onChange={(e) => setCalcCpc(Number(e.target.value))}
                className="w-full mt-2 accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">Conversion Rate (%)</label>
              <input 
                type="number" 
                step="0.1"
                value={calcConvRate}
                onChange={(e) => setCalcConvRate(Number(e.target.value))}
                className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              <input 
                type="range" 
                min="0.5" 
                max="25" 
                step="0.5"
                value={calcConvRate} 
                onChange={(e) => setCalcConvRate(Number(e.target.value))}
                className="w-full mt-2 accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">Average Sale/Retainer Deal Value</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-400 text-sm">$</span>
                <input 
                  type="number" 
                  step="50"
                  value={calcAvgDealValue}
                  onChange={(e) => setCalcAvgDealValue(Number(e.target.value))}
                  className="w-full pl-7 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <input 
                type="range" 
                min="100" 
                max="10000" 
                step="100"
                value={calcAvgDealValue} 
                onChange={(e) => setCalcAvgDealValue(Number(e.target.value))}
                className="w-full mt-2 accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100" id="roi-results-panel">
            <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">Projected Funnel Estimates</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4" id="roi-metrics-grid">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Est. Clicks</span>
                <span className="text-base font-semibold text-slate-800" id="pitch-clicks">{pitchResults.clicks.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Est. Leads</span>
                <span className="text-base font-semibold text-slate-800" id="pitch-leads">{pitchResults.leads.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Cost Per Lead</span>
                <span className="text-base font-semibold text-slate-800" id="pitch-cpl">${pitchResults.costPerLead}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Est. Conversions</span>
                <span className="text-base font-semibold text-slate-800" id="pitch-sales">{pitchResults.sales.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Projected Value</span>
                <span className="text-base font-semibold text-slate-800 text-blue-600 font-sans" id="pitch-revenue">${pitchResults.projectedRevenue.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Est. Return (ROAS)</span>
                <span className={`text-base font-semibold flex items-center ${pitchResults.projectedRoas >= 3 ? 'text-emerald-600' : pitchResults.projectedRoas >= 1.5 ? 'text-amber-600' : 'text-rose-500'}`} id="pitch-roas">
                  {pitchResults.projectedRoas}x
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Task alerts & Interaction ticker - 5 cols */}
        <div className="space-y-4 lg:col-span-5" id="dashboard-sidebar-panels">
          {/* Recent Action Feed */}
          <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-xs" id="recent-actions-panel">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-50">
              <h3 className="text-sm font-sans font-medium text-slate-800">Recent Agency Logs</h3>
              <button onClick={() => onSelectTab('contacts')} className="text-xs text-blue-600 hover:underline">
                View Clients
              </button>
            </div>
            <div className="space-y-3.5" id="recent-actions-list">
              {recentInteractions.map((int) => {
                const clientName = contacts.find(c => c.id === int.contactId)?.company || 'Lead';
                return (
                  <div key={int.id} className="flex space-x-3 text-xs" id={`recent-log-${int.id}`}>
                    <div className="flex-shrink-0 mt-0.5">
                      <span className={`px-1.5 py-0.5 rounded-sm font-mono text-[9px] uppercase font-bold tracking-wider ${
                        int.type === 'meeting' ? 'bg-indigo-50 text-indigo-600' :
                        int.type === 'call' ? 'bg-blue-50 text-blue-600' :
                        int.type === 'proposal' ? 'bg-amber-50 text-amber-600' :
                        int.type === 'audit' ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {int.type}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-800 leading-normal truncate">{clientName}</p>
                      <p className="text-slate-500 mt-0.5 line-clamp-1">{int.notes}</p>
                      <span className="text-[10px] font-mono text-slate-400 mt-1 block">{int.date} · {int.agentName}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pending Priority Tasks */}
          <div className="bg-white border border-slate-100 p-5 rounded-xl shadow-xs" id="high-priority-tasks-panel">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-50">
              <h3 className="text-sm font-sans font-medium text-slate-800">High-Priority Tasks</h3>
              <button onClick={() => onSelectTab('tasks')} className="text-xs text-blue-600 hover:underline">
                All Tasks
              </button>
            </div>
            <div className="space-y-3" id="high-priority-tasks-list">
              {pendingTasks.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors border border-slate-50" id={`priority-task-${t.id}`}>
                  <div className="min-w-0 flex-1 pr-3">
                    <p className="font-medium text-slate-800 text-xs truncate">{t.title}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono uppercase ${
                        t.priority === 'high' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                      }`}>
                        {t.priority}
                      </span>
                      {t.contactName && (
                        <span className="text-[10px] font-mono text-slate-400 truncate max-w-[120px]">{t.contactName}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-[10px] font-mono text-slate-400 flex items-center">
                      <Calendar className="w-3 h-3 mr-0.5 text-slate-300" />
                      {t.dueDate}
                    </span>
                  </div>
                </div>
              ))}
              {pendingTasks.length === 0 && (
                <div className="text-center py-4 text-xs text-slate-400">
                  No high priority tasks! Awesome job.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
