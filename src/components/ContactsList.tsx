import React, { useState, useMemo } from 'react';
import { 
  Contact, ContactStatus, PipelineStage, LeadSource, Interaction, Task, Campaign 
} from '../types';
import { 
  Search, Filter, SlidersHorizontal, Plus, Mail, Phone, Building, ExternalLink, 
  Trash2, Edit, Calendar, User, FileText, Check, PlusCircle, CheckCircle2, DollarSign
} from 'lucide-react';
import { AGENT_LIST } from '../data/mockData';

interface ContactsListProps {
  contacts: Contact[];
  interactions: Interaction[];
  tasks: Task[];
  campaigns: Campaign[];
  onAddContact: (contact: Omit<Contact, 'id' | 'createdAt'>) => void;
  onUpdateContact: (contact: Contact) => void;
  onDeleteContact: (id: string) => void;
  onAddInteraction: (interaction: Omit<Interaction, 'id'>) => void;
  showAddModalDirectly?: boolean;
  onCloseAddModalDirectly?: () => void;
}

export default function ContactsList({
  contacts,
  interactions,
  tasks,
  campaigns,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
  onAddInteraction,
  showAddModalDirectly = false,
  onCloseAddModalDirectly
}: ContactsListProps) {
  // Navigation & UI State
  const [selectedId, setSelectedId] = useState<string | null>(contacts[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'dealValue' | 'budget' | 'newest'>('newest');

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(showAddModalDirectly);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);

  // New Contact Form State
  const [newName, setNewName] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newStatus, setNewStatus] = useState<ContactStatus>('lead');
  const [newPipeline, setNewPipeline] = useState<PipelineStage>('discovery');
  const [newDealValue, setNewDealValue] = useState(1500);
  const [newSource, setNewSource] = useState<LeadSource>('Referral');
  const [newBudget, setNewBudget] = useState(5000);
  const [newGoals, setNewGoals] = useState('');
  const [newAgent, setNewAgent] = useState(AGENT_LIST[0]);
  const [newNotes, setNewNotes] = useState('');
  const [newWebsite, setNewWebsite] = useState('');

  // Edit Contact Form State
  const [editContact, setEditContact] = useState<Contact | null>(null);

  // Interaction Log Form State
  const [logType, setLogType] = useState<'email' | 'call' | 'meeting' | 'audit' | 'proposal'>('email');
  const [logNotes, setLogNotes] = useState('');
  const [logAgent, setLogAgent] = useState(AGENT_LIST[0]);
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);

  // Sync prop control for adding contact modal
  React.useEffect(() => {
    if (showAddModalDirectly) {
      setIsAddModalOpen(true);
    }
  }, [showAddModalDirectly]);

  // Handle open add modal
  const openAddModal = () => {
    setIsAddModalOpen(true);
  };

  // Close add modal
  const closeAddModal = () => {
    setIsAddModalOpen(false);
    if (onCloseAddModalDirectly) onCloseAddModalDirectly();
  };

  // Filter & Sort Contacts
  const filteredContacts = useMemo(() => {
    return contacts
      .filter(c => {
        const matchesSearch = 
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.email.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
        const matchesSource = sourceFilter === 'all' || c.leadSource === sourceFilter;

        return matchesSearch && matchesStatus && matchesSource;
      })
      .sort((a, b) => {
        if (sortBy === 'name') {
          return a.company.localeCompare(b.company);
        } else if (sortBy === 'dealValue') {
          return b.dealValue - a.dealValue;
        } else if (sortBy === 'budget') {
          return b.monthlyBudget - a.monthlyBudget;
        } else {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
  }, [contacts, searchQuery, statusFilter, sourceFilter, sortBy]);

  // Find Currently Selected Contact
  const selectedContact = useMemo(() => {
    return contacts.find(c => c.id === selectedId) || null;
  }, [contacts, selectedId]);

  // Selected Contact interactions
  const contactInteractions = useMemo(() => {
    if (!selectedId) return [];
    return interactions
      .filter(i => i.contactId === selectedId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [interactions, selectedId]);

  // Selected Contact tasks
  const contactTasks = useMemo(() => {
    if (!selectedId) return [];
    return tasks.filter(t => t.contactId === selectedId);
  }, [tasks, selectedId]);

  // Selected Contact campaigns
  const contactCampaigns = useMemo(() => {
    if (!selectedId) return [];
    return campaigns.filter(c => c.clientId === selectedId);
  }, [campaigns, selectedId]);

  // Submitting log
  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !logNotes) return;

    onAddInteraction({
      contactId: selectedId,
      type: logType,
      notes: logNotes,
      date: logDate,
      agentName: logAgent
    });

    setLogNotes('');
    setIsLogModalOpen(false);
  };

  // Submitting contact creation
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newCompany || !newEmail) return;

    const goalsArray = newGoals.split(',').map(g => g.trim()).filter(Boolean);

    onAddContact({
      name: newName,
      company: newCompany,
      email: newEmail,
      phone: newPhone,
      status: newStatus,
      pipelineStage: newPipeline,
      dealValue: Number(newDealValue),
      leadSource: newSource,
      monthlyBudget: Number(newBudget),
      marketingGoals: goalsArray.length > 0 ? goalsArray : ['Lead Gen'],
      assignedAgent: newAgent,
      notes: newNotes,
      website: newWebsite
    });

    // Reset Form Fields
    setNewName('');
    setNewCompany('');
    setNewEmail('');
    setNewPhone('');
    setNewStatus('lead');
    setNewPipeline('discovery');
    setNewDealValue(1500);
    setNewSource('Referral');
    setNewBudget(5000);
    setNewGoals('');
    setNewNotes('');
    setNewWebsite('');
    closeAddModal();
  };

  // Load contact for editing
  const handleEditOpen = () => {
    if (!selectedContact) return;
    setEditContact(selectedContact);
    setIsEditModalOpen(true);
  };

  // Submitting contact edits
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editContact) return;

    onUpdateContact(editContact);
    setIsEditModalOpen(false);
  };

  // Pipeline stage transition quick-action
  const advancePipelineStage = (stage: PipelineStage) => {
    if (!selectedContact) return;
    onUpdateContact({
      ...selectedContact,
      pipelineStage: stage
    });
  };

  // Pipeline stage display labels
  const STAGE_LABELS: Record<PipelineStage, string> = {
    discovery: 'Discovery Call',
    proposal: 'Proposal Sent',
    negotiation: 'Contract Review',
    onboarding: 'Onboarding Info',
    active_retainer: 'Retainer Active'
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)] min-h-[600px]" id="contacts-workspace">
      
      {/* LEFT COLUMN: Contacts Inventory list & Filters (5 cols) */}
      <div className="lg:col-span-5 bg-white border border-slate-100 rounded-xl shadow-xs flex flex-col overflow-hidden" id="contacts-list-panel">
        
        {/* Filters and Search Bar Header */}
        <div className="p-4 border-b border-slate-100 space-y-3 flex-shrink-0" id="filters-container">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-sans font-medium text-slate-800">Directory</h2>
            <button
              onClick={openAddModal}
              className="inline-flex items-center justify-center px-2.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors rounded-lg shadow-2xs"
              id="add-contact-btn"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Contact
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by company or client name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              id="contact-search-input"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs" id="dropdowns-row">
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] text-slate-600 focus:outline-hidden"
              >
                <option value="all">All Statuses</option>
                <option value="lead">Lead</option>
                <option value="client_active">Active Client</option>
                <option value="client_past">Past Client</option>
                <option value="lead_lost">Lost Lead</option>
              </select>
            </div>
            <div>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] text-slate-600 focus:outline-hidden"
              >
                <option value="all">All Sources</option>
                <option value="Google Ads">Google Ads</option>
                <option value="Facebook Ads">Facebook Ads</option>
                <option value="Referral">Referral</option>
                <option value="SEO">SEO</option>
                <option value="Cold Outreach">Outreach</option>
                <option value="Organic Social">Social</option>
              </select>
            </div>
            <div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] text-slate-600 focus:outline-hidden"
              >
                <option value="newest">Sort: Newest</option>
                <option value="name">Sort: Company</option>
                <option value="dealValue">Sort: Value</option>
                <option value="budget">Sort: Budget</option>
              </select>
            </div>
          </div>
        </div>

        {/* Contacts Scrollable List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-50" id="contacts-scrollable-container">
          {filteredContacts.map(c => {
            const isSelected = c.id === selectedId;
            return (
              <div
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={`p-4 cursor-pointer transition-colors flex items-start justify-between ${
                  isSelected ? 'bg-blue-50/70 border-l-3 border-blue-600' : 'hover:bg-slate-50'
                }`}
                id={`contact-item-${c.id}`}
              >
                <div className="min-w-0 flex-1 pr-2">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-sans font-medium text-slate-900 text-xs truncate">{c.company}</h3>
                    <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded-full font-semibold uppercase ${
                      c.status === 'client_active' ? 'bg-emerald-50 text-emerald-700' :
                      c.status === 'lead' ? 'bg-indigo-50 text-indigo-700' :
                      c.status === 'client_past' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {c.status.replace('client_', '').replace('lead_', '')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">{c.name}</p>
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">{c.leadSource} · Budget: ${c.monthlyBudget.toLocaleString()}/mo</p>
                </div>
                <div className="text-right flex-shrink-0 flex flex-col justify-between h-10">
                  <span className="text-[11px] font-semibold text-slate-800 font-mono">
                    ${c.dealValue > 0 ? `${c.dealValue.toLocaleString()}/mo` : '$0'}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 block">{c.createdAt}</span>
                </div>
              </div>
            );
          })}

          {filteredContacts.length === 0 && (
            <div className="text-center py-12 px-4" id="contacts-empty-state">
              <Building className="w-10 h-10 text-slate-200 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-sans">No matching marketing leads or clients found.</p>
              <button 
                onClick={openAddModal}
                className="text-xs text-blue-600 hover:underline mt-2 font-medium"
              >
                Create new entry
              </button>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Contact Details Workspace (7 cols) */}
      <div className="lg:col-span-7 bg-white border border-slate-100 rounded-xl shadow-xs flex flex-col overflow-hidden h-full" id="contact-details-workspace-panel">
        {selectedContact ? (
          <div className="flex flex-col h-full overflow-hidden" id="profile-panel-loaded">
            
            {/* Profile Header */}
            <div className="p-5 border-b border-slate-100 flex-shrink-0 bg-slate-50/50" id="profile-header">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-3 flex-wrap gap-y-2">
                    <h1 className="text-lg font-sans font-medium text-slate-950" id="profile-title">{selectedContact.company}</h1>
                    <span className="bg-slate-100 text-slate-700 text-[10px] font-mono px-2 py-0.5 rounded-sm">
                      {STAGE_LABELS[selectedContact.pipelineStage]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 flex items-center">
                    <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    Point of Contact: {selectedContact.name}
                  </p>
                </div>

                <div className="flex space-x-2 flex-shrink-0">
                  <button
                    onClick={handleEditOpen}
                    className="inline-flex items-center justify-center p-1.5 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors border border-slate-100 bg-white"
                    title="Edit Contact Profile"
                    id="profile-edit-btn"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete ${selectedContact.company}?`)) {
                        onDeleteContact(selectedContact.id);
                        setSelectedId(contacts.find(c => c.id !== selectedContact.id)?.id || null);
                      }
                    }}
                    className="inline-flex items-center justify-center p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-slate-100 bg-white"
                    title="Delete Lead Record"
                    id="profile-delete-btn"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Deal Pipeline Progress Bar (Clickable advancement) */}
              <div className="mt-5" id="pipeline-progress-bar-container">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-2">Deal Stage Pipeline Tracker</span>
                <div className="grid grid-cols-5 gap-1 text-[10px] font-sans font-medium text-center" id="pipeline-stages">
                  {(['discovery', 'proposal', 'negotiation', 'onboarding', 'active_retainer'] as PipelineStage[]).map((stage, idx) => {
                    const stages = ['discovery', 'proposal', 'negotiation', 'onboarding', 'active_retainer'];
                    const currentIdx = stages.indexOf(selectedContact.pipelineStage);
                    const isPassed = idx < currentIdx;
                    const isCurrent = idx === currentIdx;

                    return (
                      <button
                        key={stage}
                        onClick={() => advancePipelineStage(stage)}
                        className={`py-1.5 px-1 rounded-xs transition-all border ${
                          isCurrent ? 'bg-blue-600 text-white border-blue-600 font-semibold shadow-xs' :
                          isPassed ? 'bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100' :
                          'bg-slate-50 text-slate-400 border-slate-100 hover:bg-slate-100'
                        }`}
                        title={`Move deal stage to ${STAGE_LABELS[stage]}`}
                      >
                        <span className="block sm:hidden">{idx + 1}</span>
                        <span className="hidden sm:block">{STAGE_LABELS[stage].split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Profile Tabbed details / scroll section */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6" id="profile-body">
              
              {/* Profile details grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="profile-details-grid">
                
                {/* Info Panel Left */}
                <div className="space-y-3.5 bg-slate-50/50 border border-slate-100 p-4 rounded-xl" id="profile-details-left">
                  <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Client Profile</h3>
                  
                  <div className="flex items-center text-xs text-slate-600">
                    <Mail className="w-3.5 h-3.5 text-slate-400 mr-2 flex-shrink-0" />
                    <span className="truncate">{selectedContact.email}</span>
                  </div>

                  <div className="flex items-center text-xs text-slate-600">
                    <Phone className="w-3.5 h-3.5 text-slate-400 mr-2 flex-shrink-0" />
                    <span>{selectedContact.phone || 'No phone recorded'}</span>
                  </div>

                  {selectedContact.website && (
                    <div className="flex items-center text-xs text-slate-600">
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 mr-2 flex-shrink-0" />
                      <a href={selectedContact.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline truncate">
                        {selectedContact.website.replace('https://', '').replace('http://', '')}
                      </a>
                    </div>
                  )}

                  <div className="flex items-center text-xs text-slate-600 border-t border-slate-100 pt-3 mt-3">
                    <User className="w-3.5 h-3.5 text-slate-400 mr-2 flex-shrink-0" />
                    <span>Owner Agent: <strong>{selectedContact.assignedAgent}</strong></span>
                  </div>
                </div>

                {/* Info Panel Right */}
                <div className="space-y-3 bg-slate-50/50 border border-slate-100 p-4 rounded-xl" id="profile-details-right">
                  <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Deal Metrics</h3>
                  
                  <div className="flex justify-between items-center text-xs text-slate-600">
                    <span>Monthly Ad Budget:</span>
                    <span className="font-semibold text-slate-800 font-mono">${selectedContact.monthlyBudget.toLocaleString()}/mo</span>
                  </div>

                  <div className="flex justify-between items-center text-xs text-slate-600">
                    <span>Assigned Retainer:</span>
                    <span className="font-semibold text-blue-600 font-mono">${selectedContact.dealValue.toLocaleString()}/mo</span>
                  </div>

                  <div className="flex justify-between items-center text-xs text-slate-600">
                    <span>Lead Capture:</span>
                    <span className="font-mono">{selectedContact.leadSource}</span>
                  </div>

                  <div className="border-t border-slate-100 pt-2 mt-2">
                    <span className="text-[10px] text-slate-400 uppercase font-mono block mb-1">Marketing Goals</span>
                    <div className="flex flex-wrap gap-1" id="profile-goals-list">
                      {selectedContact.marketingGoals.map(g => (
                        <span key={g} className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded-sm">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Client Notes / Notes from account executive */}
              <div className="bg-slate-50/20 border border-slate-100 p-4 rounded-xl" id="profile-notes-section">
                <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Strategic Notes</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">{selectedContact.notes || 'No custom marketing brief recorded. Write down competitor targets or SEO parameters.'}</p>
              </div>

              {/* Integrated Campaigns (Dynamic) */}
              {contactCampaigns.length > 0 && (
                <div className="space-y-2" id="profile-campaigns-section">
                  <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Associated Ad Campaigns</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="profile-campaigns-grid">
                    {contactCampaigns.map(camp => (
                      <div key={camp.id} className="p-3 border border-slate-100 rounded-lg text-xs" id={`contact-camp-${camp.id}`}>
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-slate-800 truncate max-w-[150px]">{camp.name}</p>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono uppercase ${
                            camp.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {camp.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">Channels: {camp.channels.join(', ')}</p>
                        <div className="flex justify-between border-t border-slate-50 pt-2 mt-2 text-[10px] font-mono" id="camp-stats-summary">
                          <span>Spend: ${camp.monthlySpend.toLocaleString()}</span>
                          <span className="text-blue-600 font-semibold">ROAS: {(camp.revenueGenerated / (camp.monthlySpend || 1)).toFixed(1)}x</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Client Interactions Chronology Timeline */}
              <div className="space-y-4" id="profile-timeline-section">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Communication & Audit Logs</h3>
                  <button
                    onClick={() => setIsLogModalOpen(true)}
                    className="inline-flex items-center justify-center text-xs text-blue-600 hover:underline"
                    id="log-comm-btn"
                  >
                    <PlusCircle className="w-4 h-4 mr-1 text-blue-600" />
                    Log Communication
                  </button>
                </div>

                <div className="relative border-l-2 border-slate-100 pl-4 space-y-5" id="profile-timeline-flow">
                  {contactInteractions.map(int => (
                    <div key={int.id} className="relative text-xs" id={`profile-log-item-${int.id}`}>
                      {/* Timeline Dot icon */}
                      <span className="absolute -left-[23px] top-1 bg-white border-2 border-blue-500 rounded-full w-2.5 h-2.5"></span>
                      
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-800">{int.agentName}</span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded-sm uppercase font-mono font-bold ${
                          int.type === 'meeting' ? 'bg-indigo-50 text-indigo-600' :
                          int.type === 'call' ? 'bg-blue-50 text-blue-600' :
                          int.type === 'proposal' ? 'bg-amber-50 text-amber-600' :
                          int.type === 'audit' ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {int.type}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">{int.date}</span>
                      </div>
                      <p className="text-slate-600 mt-1 leading-relaxed">{int.notes}</p>
                    </div>
                  ))}

                  {contactInteractions.length === 0 && (
                    <div className="text-center py-6 text-xs text-slate-400 font-sans" id="timeline-empty-state">
                      No communication logged for this client yet. Use the link above to log the kickoff call!
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center" id="profile-unloaded-state">
            <Building className="w-12 h-12 text-slate-200 mb-3" />
            <h2 className="text-sm font-sans font-medium text-slate-700">Client Profiler</h2>
            <p className="text-xs text-slate-400 max-w-sm mt-1">
              Select a client lead from the directory list on the left to review campaigns, log calls, and coordinate deal pipeline stages.
            </p>
          </div>
        )}
      </div>

      {/* MODAL 1: ADD CONTACT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in" id="add-contact-modal">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 font-sans">Create Digital Client Lead</h3>
              <button onClick={closeAddModal} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Company / Client Name *</label>
                  <input
                    type="text"
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="e.g. Acme Retail Co."
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-company"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Point of Contact Person *</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-name"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="e.g. contact@acme.com"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-email"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="e.g. +1 (555) 019-2834"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-phone"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Lead Capture Source</label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value as LeadSource)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-source"
                  >
                    <option value="Google Ads">Google Ads</option>
                    <option value="Facebook Ads">Facebook Ads</option>
                    <option value="Referral">Referral</option>
                    <option value="SEO">SEO</option>
                    <option value="Cold Outreach">Cold Outreach</option>
                    <option value="Organic Social">Organic Social</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Website URL</label>
                  <input
                    type="text"
                    value={newWebsite}
                    onChange={(e) => setNewWebsite(e.target.value)}
                    placeholder="e.g. https://acmeretail.com"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-website"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Ad Budget Spend ($ / month)</label>
                  <input
                    type="number"
                    value={newBudget}
                    onChange={(e) => setNewBudget(Number(e.target.value))}
                    placeholder="e.g. 10000"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-budget"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Retainer / Proposed Contract Value ($ / month)</label>
                  <input
                    type="number"
                    value={newDealValue}
                    onChange={(e) => setNewDealValue(Number(e.target.value))}
                    placeholder="e.g. 3000"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-dealvalue"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Client Pipeline Stage</label>
                  <select
                    value={newPipeline}
                    onChange={(e) => setNewPipeline(e.target.value as PipelineStage)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-pipeline"
                  >
                    <option value="discovery">Discovery</option>
                    <option value="proposal">Proposal Sent</option>
                    <option value="negotiation">Contract Negotiation</option>
                    <option value="onboarding">Client Onboarding</option>
                    <option value="active_retainer">Active Retainer Services</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Client Status Category</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as ContactStatus)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-status"
                  >
                    <option value="lead">Lead / Prospect</option>
                    <option value="client_active">Active Client</option>
                    <option value="client_past">Past Client</option>
                    <option value="lead_lost">Lost Opportunity</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Assigned Growth Agent</label>
                  <select
                    value={newAgent}
                    onChange={(e) => setNewAgent(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-agent"
                  >
                    {AGENT_LIST.map(agent => (
                      <option key={agent} value={agent}>{agent}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Marketing Goals (comma-separated)</label>
                  <input
                    type="text"
                    value={newGoals}
                    onChange={(e) => setNewGoals(e.target.value)}
                    placeholder="e.g. Lead Gen, SEO Rankings, TikTok scale"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="form-goals"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Strategy & Requirements Summary</label>
                <textarea
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Record competitors, timeline milestones, or notes regarding technical hurdles..."
                  rows={3}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  id="form-notes"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeAddModal}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save Lead Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT CONTACT PROFILE */}
      {isEditModalOpen && editContact && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in" id="edit-contact-modal">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 font-sans">Edit Contact Profiler</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    value={editContact.company}
                    onChange={(e) => setEditContact({ ...editContact, company: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Representative Name</label>
                  <input
                    type="text"
                    required
                    value={editContact.name}
                    onChange={(e) => setEditContact({ ...editContact, name: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={editContact.email}
                    onChange={(e) => setEditContact({ ...editContact, email: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={editContact.phone}
                    onChange={(e) => setEditContact({ ...editContact, phone: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Ad Budget Spend ($/mo)</label>
                  <input
                    type="number"
                    value={editContact.monthlyBudget}
                    onChange={(e) => setEditContact({ ...editContact, monthlyBudget: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Retainer Value ($/mo)</label>
                  <input
                    type="number"
                    value={editContact.dealValue}
                    onChange={(e) => setEditContact({ ...editContact, dealValue: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Lead Category Status</label>
                  <select
                    value={editContact.status}
                    onChange={(e) => setEditContact({ ...editContact, status: e.target.value as ContactStatus })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  >
                    <option value="lead">Lead</option>
                    <option value="client_active">Active Client</option>
                    <option value="client_past">Past Client</option>
                    <option value="lead_lost">Lost Lead</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Website URL</label>
                  <input
                    type="text"
                    value={editContact.website || ''}
                    onChange={(e) => setEditContact({ ...editContact, website: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Detailed Brief Summary</label>
                <textarea
                  value={editContact.notes}
                  onChange={(e) => setEditContact({ ...editContact, notes: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: LOG COMMUNICATION/INTERACTION FEED */}
      {isLogModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in" id="log-interaction-modal">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 font-sans">Log Client Communication</h3>
              <button onClick={() => setIsLogModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>

            <form onSubmit={handleLogSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Interaction Channel</label>
                <select
                  value={logType}
                  onChange={(e) => setLogType(e.target.value as any)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  id="log-form-type"
                >
                  <option value="email">Email Campaign / Update</option>
                  <option value="call">Phone Call (Cold / Catch-up)</option>
                  <option value="meeting">Strategy Zoom Meeting</option>
                  <option value="audit">SEO / Website Speed Audit</option>
                  <option value="proposal">Contract Pitch / Proposal</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Logging Representative</label>
                <select
                  value={logAgent}
                  onChange={(e) => setLogAgent(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  id="log-form-agent"
                >
                  {AGENT_LIST.map(agent => (
                    <option key={agent} value={agent}>{agent}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Activity Date</label>
                <input
                  type="date"
                  required
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  id="log-form-date"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Minutes / Meeting Notes</label>
                <textarea
                  required
                  placeholder="Summarize the core takeaways. (e.g. Approved creative assets, scheduled SEO keywords sweep...)"
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  id="log-form-notes"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsLogModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Log Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
