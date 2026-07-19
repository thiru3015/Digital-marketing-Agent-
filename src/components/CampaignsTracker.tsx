import React, { useState, useMemo } from 'react';
import { Campaign, Contact } from '../types';
import { 
  BarChart, Target, DollarSign, Sparkles, Plus, Edit, Pause, Play, 
  CheckCircle, ArrowUpRight, TrendingUp, Filter, Trash2, Smartphone
} from 'lucide-react';

interface CampaignsTrackerProps {
  campaigns: Campaign[];
  contacts: Contact[];
  onAddCampaign: (campaign: Omit<Campaign, 'id'>) => void;
  onUpdateCampaign: (campaign: Campaign) => void;
  onDeleteCampaign: (id: string) => void;
}

const SUPPORTED_CHANNELS = [
  'Google Search',
  'Google Shopping',
  'Facebook Ads',
  'Instagram Ads',
  'TikTok Ads',
  'LinkedIn Ads',
  'Email Marketing',
  'SEO Campaigns'
];

export default function CampaignsTracker({
  campaigns,
  contacts,
  onAddCampaign,
  onUpdateCampaign,
  onDeleteCampaign
}: CampaignsTrackerProps) {
  // Navigation & Filtering
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);

  // Form State - Add Campaign
  const [newName, setNewName] = useState('');
  const [newClientId, setNewClientId] = useState(contacts[0]?.id || '');
  const [newChannels, setNewChannels] = useState<string[]>([]);
  const [newSpend, setNewSpend] = useState(2500);
  const [newRev, setNewRev] = useState(8000);
  const [newLeads, setNewLeads] = useState(150);
  const [newStatus, setNewStatus] = useState<'planned' | 'active' | 'paused' | 'completed'>('active');
  const [newStart, setNewStart] = useState(new Date().toISOString().split('T')[0]);

  // Sync default client selection if contacts change
  React.useEffect(() => {
    if (contacts.length > 0 && !newClientId) {
      setNewClientId(contacts[0].id);
    }
  }, [contacts, newClientId]);

  // Active client contacts only (to link campaigns)
  const clientContacts = useMemo(() => {
    return contacts.filter(c => c.status === 'client_active');
  }, [contacts]);

  // Filter campaigns
  const filteredCampaigns = useMemo(() => {
    return campaigns.filter(c => {
      return filterStatus === 'all' || c.status === filterStatus;
    });
  }, [campaigns, filterStatus]);

  // Totals calculations
  const totalSpend = useMemo(() => campaigns.reduce((sum, c) => sum + c.monthlySpend, 0), [campaigns]);
  const totalRevenue = useMemo(() => campaigns.reduce((sum, c) => sum + c.revenueGenerated, 0), [campaigns]);
  const avgRoas = useMemo(() => totalSpend > 0 ? Number((totalRevenue / totalSpend).toFixed(2)) : 0, [totalSpend, totalRevenue]);

  // Toggle channel selection for add campaign
  const handleChannelToggle = (channel: string) => {
    setNewChannels(prev => 
      prev.includes(channel) 
        ? prev.filter(c => c !== channel) 
        : [...prev, channel]
    );
  };

  // Submit adding campaign
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newClientId) return;

    const matchedClient = contacts.find(c => c.id === newClientId);
    const clientName = matchedClient ? matchedClient.company : 'Agency Internal';

    onAddCampaign({
      name: newName,
      clientId: newClientId,
      clientName: clientName,
      channels: newChannels.length > 0 ? newChannels : ['Google Search'],
      monthlySpend: Number(newSpend),
      revenueGenerated: Number(newRev),
      leadsGenerated: Number(newLeads),
      status: newStatus,
      startDate: newStart
    });

    // Reset Form Fields
    setNewName('');
    setNewChannels([]);
    setNewSpend(2500);
    setNewRev(8000);
    setNewLeads(150);
    setNewStatus('active');
    setIsAddModalOpen(false);
  };

  // Toggle campaign active status
  const toggleCampaignStatus = (campaign: Campaign) => {
    const updatedStatus = campaign.status === 'active' ? 'paused' : 'active';
    onUpdateCampaign({
      ...campaign,
      status: updatedStatus
    });
  };

  // Submit edits
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCampaign) return;

    onUpdateCampaign(editingCampaign);
    setEditingCampaign(null);
  };

  return (
    <div className="space-y-6" id="campaigns-workspace-container">
      
      {/* Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-2" id="campaigns-header">
        <div>
          <h1 className="text-2xl font-sans font-medium tracking-tight text-slate-900">Campaigns Monitor</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track and log advertising budgets, generated ROI, and lead conversion rates.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors rounded-lg shadow-xs"
            id="register-campaign-btn"
          >
            <Plus className="w-4 h-4 mr-2" />
            Register Campaign
          </button>
        </div>
      </div>

      {/* Campaign Statistics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="campaign-totals-row">
        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Managed Ad Budget</span>
            <span className="text-lg font-bold text-slate-800 font-sans" id="camp-total-budget">${totalSpend.toLocaleString()}/mo</span>
          </div>
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Generated Account Revenue</span>
            <span className="text-lg font-bold text-slate-800 font-sans" id="camp-total-revenue">${totalRevenue.toLocaleString()}/mo</span>
          </div>
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Aggregate Account ROAS</span>
            <span className="text-lg font-bold text-emerald-600 font-sans" id="camp-total-roas">{avgRoas}x Return</span>
          </div>
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
            <Target className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Filter and Content Card Grid */}
      <div className="space-y-4" id="campaign-content">
        <div className="flex items-center space-x-2 text-xs" id="campaign-filter-tabs">
          <Filter className="w-4 h-4 text-slate-400 mr-1" />
          {(['all', 'active', 'paused', 'completed', 'planned'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1 rounded-full border text-xs capitalize transition-colors ${
                filterStatus === status 
                  ? 'bg-blue-600 text-white border-blue-600 font-semibold shadow-2xs' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Campaign Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="campaigns-grid-flow">
          {filteredCampaigns.map(camp => {
            const roas = camp.monthlySpend > 0 ? Number((camp.revenueGenerated / camp.monthlySpend).toFixed(2)) : 0;
            const cpl = camp.leadsGenerated > 0 ? Number((camp.monthlySpend / camp.leadsGenerated).toFixed(2)) : 0;
            
            // ROAS Indicator details
            const roasColorClass = roas >= 3 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                  roas >= 1.5 ? 'bg-amber-50 text-amber-700 border-amber-200' : 
                                  'bg-rose-50 text-rose-700 border-rose-200';

            return (
              <div 
                key={camp.id} 
                className="bg-white border border-slate-100 p-5 rounded-xl shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all relative group"
                id={`campaign-card-${camp.id}`}
              >
                <div>
                  {/* Card Title Row */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-sans font-semibold text-slate-900 text-xs leading-snug group-hover:text-blue-600 transition-colors">
                        {camp.name}
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wide font-mono">Client: {camp.clientName}</p>
                    </div>

                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                      camp.status === 'active' ? 'bg-emerald-50 text-emerald-700' :
                      camp.status === 'paused' ? 'bg-amber-50 text-amber-700' :
                      camp.status === 'completed' ? 'bg-slate-100 text-slate-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {camp.status}
                    </span>
                  </div>

                  {/* Channel Tag Badges */}
                  <div className="flex flex-wrap gap-1 mt-3" id="camp-channels">
                    {camp.channels.map(channel => (
                      <span key={channel} className="bg-slate-50 border border-slate-100 text-slate-500 text-[9px] px-2 py-0.5 rounded-sm">
                        {channel}
                      </span>
                    ))}
                  </div>

                  {/* Quantitative Metrics Grid */}
                  <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-50 text-xs font-sans" id="camp-performance-stats">
                    <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-50">
                      <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-0.5">Monthly Spend</span>
                      <strong className="text-slate-800 font-mono">${camp.monthlySpend.toLocaleString()}</strong>
                    </div>

                    <div className="bg-slate-50/50 p-2.5 rounded-lg border border-slate-50">
                      <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-0.5">Monthly Return</span>
                      <strong className="text-slate-800 font-mono">${camp.revenueGenerated.toLocaleString()}</strong>
                    </div>

                    <div className={`p-2.5 rounded-lg border flex flex-col justify-center ${roasColorClass}`}>
                      <span className="text-[8px] font-mono uppercase tracking-wider block mb-0.5">Campaign ROAS</span>
                      <strong className="font-semibold font-mono text-sm">{roas > 0 ? `${roas}x` : 'N/A'}</strong>
                    </div>
                  </div>

                  {/* Secondary stats (Leads and Cost Per Lead) */}
                  <div className="flex justify-between items-center mt-3 text-[10px] font-mono text-slate-400 px-1" id="camp-secondary-stats">
                    <span>Leads Generated: <strong className="text-slate-700 font-semibold">{camp.leadsGenerated || '0'}</strong></span>
                    {cpl > 0 && (
                      <span>CPL (Cost Per Lead): <strong className="text-blue-600 font-semibold">${cpl}</strong></span>
                    )}
                  </div>
                </div>

                {/* Quick Actions Footer Panel */}
                <div className="flex items-center justify-between border-t border-slate-50 pt-4 mt-5">
                  <span className="text-[10px] font-mono text-slate-400">Launch: {camp.startDate}</span>
                  
                  <div className="flex space-x-1">
                    {/* Toggle Play/Pause */}
                    {camp.status !== 'completed' && camp.status !== 'planned' && (
                      <button
                        onClick={() => toggleCampaignStatus(camp)}
                        className="inline-flex items-center justify-center p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-colors border border-slate-100 bg-white"
                        title={camp.status === 'active' ? 'Pause Ad Budgets' : 'Resume Ad Budgets'}
                      >
                        {camp.status === 'active' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-emerald-600" />}
                      </button>
                    )}
                    
                    {/* Edit campaign */}
                    <button
                      onClick={() => setEditingCampaign(camp)}
                      className="inline-flex items-center justify-center p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-colors border border-slate-100 bg-white"
                      title="Edit Campaign Parameters"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete campaign */}
                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to remove the campaign "${camp.name}"?`)) {
                          onDeleteCampaign(camp.id);
                        }
                      }}
                      className="inline-flex items-center justify-center p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-slate-100 bg-white"
                      title="Delete Campaign Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredCampaigns.length === 0 && (
            <div className="text-center py-12 bg-slate-50/50 rounded-xl border border-dashed border-slate-200 lg:col-span-2" id="campaigns-empty">
              <Target className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-sans">No campaigns match this status filter.</p>
              <button 
                onClick={() => setIsAddModalOpen(true)}
                className="text-xs text-blue-600 hover:underline mt-2 font-medium"
              >
                Register a new campaign
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: REGISTER CAMPAIGN MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in" id="add-campaign-modal">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 font-sans">Register Marketing Campaign</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Campaign Identifier Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Google Search Ad Push"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  id="camp-form-name"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Associated Active Client *</label>
                <select
                  value={newClientId}
                  onChange={(e) => setNewClientId(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  id="camp-form-client"
                >
                  {clientContacts.map(c => (
                    <option key={c.id} value={c.id}>{c.company} ({c.name})</option>
                  ))}
                  {clientContacts.length === 0 && (
                    <option value="">No active retainer clients. Please change status to Active first!</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-2">Campaign Distribution Channels</label>
                <div className="grid grid-cols-2 gap-2" id="camp-form-channels">
                  {SUPPORTED_CHANNELS.map(ch => {
                    const isChecked = newChannels.includes(ch);
                    return (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => handleChannelToggle(ch)}
                        className={`flex items-center justify-between px-3 py-1.5 rounded-lg border text-[11px] text-left transition-colors ${
                          isChecked 
                            ? 'bg-blue-50 text-blue-700 border-blue-200 font-medium' 
                            : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>{ch}</span>
                        {isChecked && <span className="text-blue-600 font-bold ml-1">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3" id="camp-form-numerical-inputs">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Monthly Budget ($)</label>
                  <input
                    type="number"
                    required
                    value={newSpend}
                    onChange={(e) => setNewSpend(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="camp-form-spend"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Monthly Return ($)</label>
                  <input
                    type="number"
                    required
                    value={newRev}
                    onChange={(e) => setNewRev(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="camp-form-revenue"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Est. Leads Target</label>
                  <input
                    type="number"
                    required
                    value={newLeads}
                    onChange={(e) => setNewLeads(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="camp-form-leads"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3" id="camp-form-dates">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Launch Date</label>
                  <input
                    type="date"
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Status Code</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  >
                    <option value="planned">Planned Campaign</option>
                    <option value="active">Active Running</option>
                    <option value="paused">Paused / Suspended</option>
                    <option value="completed">Completed / Archive</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT CAMPAIGN PARAMETERS */}
      {editingCampaign && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in" id="edit-campaign-modal">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 font-sans">Edit Campaign Stats</h3>
              <button onClick={() => setEditingCampaign(null)} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Campaign Identifier Name</label>
                <input
                  type="text"
                  required
                  value={editingCampaign.name}
                  onChange={(e) => setEditingCampaign({ ...editingCampaign, name: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-3 gap-3" id="edit-numerical-fields">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Monthly Spend ($)</label>
                  <input
                    type="number"
                    value={editingCampaign.monthlySpend}
                    onChange={(e) => setEditingCampaign({ ...editingCampaign, monthlySpend: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Monthly Return ($)</label>
                  <input
                    type="number"
                    value={editingCampaign.revenueGenerated}
                    onChange={(e) => setEditingCampaign({ ...editingCampaign, revenueGenerated: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Leads Count</label>
                  <input
                    type="number"
                    value={editingCampaign.leadsGenerated}
                    onChange={(e) => setEditingCampaign({ ...editingCampaign, leadsGenerated: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Campaign Status Code</label>
                <select
                  value={editingCampaign.status}
                  onChange={(e) => setEditingCampaign({ ...editingCampaign, status: e.target.value as any })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                >
                  <option value="planned">Planned Campaign</option>
                  <option value="active">Active Running</option>
                  <option value="paused">Paused / Suspended</option>
                  <option value="completed">Completed / Archive</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCampaign(null)}
                  className="px-3 py-1.5 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
