import React, { useState, useEffect } from 'react';
import { Contact, Campaign, Task, Interaction } from './types';
import { 
  INITIAL_CONTACTS, INITIAL_CAMPAIGNS, INITIAL_TASKS, INITIAL_INTERACTIONS 
} from './data/mockData';

// Component Imports
import Dashboard from './components/Dashboard';
import ContactsList from './components/ContactsList';
import PipelineBoard from './components/PipelineBoard';
import CampaignsTracker from './components/CampaignsTracker';
import TasksManager from './components/TasksManager';

// Lucide Icons
import { 
  Building2, TrendingUp, Sparkles, CheckSquare, Layers, 
  Menu, X, Radio, ArrowUpRight, Shield, Globe, Power
} from 'lucide-react';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'dashboard' | 'contacts' | 'pipeline' | 'campaigns' | 'tasks'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core CRM States (persisted in localStorage)
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [interactions, setInteractions] = useState<Interaction[]>([]);

  // Modal bridge states (for triggering modals from Dashboard)
  const [triggerAddContactModal, setTriggerAddContactModal] = useState(false);
  const [triggerAddTaskModal, setTriggerAddTaskModal] = useState(false);

  // Selected contact ID for directory view sync
  const [selectedContactIdForProfile, setSelectedContactIdForProfile] = useState<string | null>(null);

  // Initialize and load from local storage
  useEffect(() => {
    try {
      const savedContacts = localStorage.getItem('crm_contacts');
      const savedCampaigns = localStorage.getItem('crm_campaigns');
      const savedTasks = localStorage.getItem('crm_tasks');
      const savedInteractions = localStorage.getItem('crm_interactions');

      if (savedContacts) setContacts(JSON.parse(savedContacts));
      else {
        setContacts(INITIAL_CONTACTS);
        localStorage.setItem('crm_contacts', JSON.stringify(INITIAL_CONTACTS));
      }

      if (savedCampaigns) setCampaigns(JSON.parse(savedCampaigns));
      else {
        setCampaigns(INITIAL_CAMPAIGNS);
        localStorage.setItem('crm_campaigns', JSON.stringify(INITIAL_CAMPAIGNS));
      }

      if (savedTasks) setTasks(JSON.parse(savedTasks));
      else {
        setTasks(INITIAL_TASKS);
        localStorage.setItem('crm_tasks', JSON.stringify(INITIAL_TASKS));
      }

      if (savedInteractions) setInteractions(JSON.parse(savedInteractions));
      else {
        setInteractions(INITIAL_INTERACTIONS);
        localStorage.setItem('crm_interactions', JSON.stringify(INITIAL_INTERACTIONS));
      }
    } catch (err) {
      console.error("Local storage error:", err);
      // Fallback
      setContacts(INITIAL_CONTACTS);
      setCampaigns(INITIAL_CAMPAIGNS);
      setTasks(INITIAL_TASKS);
      setInteractions(INITIAL_INTERACTIONS);
    }
  }, []);

  // Sync helpers
  const saveContactsToStorage = (updated: Contact[]) => {
    setContacts(updated);
    localStorage.setItem('crm_contacts', JSON.stringify(updated));
  };

  const saveCampaignsToStorage = (updated: Campaign[]) => {
    setCampaigns(updated);
    localStorage.setItem('crm_campaigns', JSON.stringify(updated));
  };

  const saveTasksToStorage = (updated: Task[]) => {
    setTasks(updated);
    localStorage.setItem('crm_tasks', JSON.stringify(updated));
  };

  const saveInteractionsToStorage = (updated: Interaction[]) => {
    setInteractions(updated);
    localStorage.setItem('crm_interactions', JSON.stringify(updated));
  };

  // Contacts Actions
  const handleAddContact = (newContact: Omit<Contact, 'id' | 'createdAt'>) => {
    const fresh: Contact = {
      ...newContact,
      id: `c-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
    const updated = [fresh, ...contacts];
    saveContactsToStorage(updated);
  };

  const handleUpdateContact = (updatedContact: Contact) => {
    const updated = contacts.map(c => c.id === updatedContact.id ? updatedContact : c);
    saveContactsToStorage(updated);
  };

  const handleDeleteContact = (id: string) => {
    const updated = contacts.filter(c => c.id !== id);
    saveContactsToStorage(updated);

    // Clean up associated tasks/campaigns or leave them orphaned optionally. Let's delete associated tasks
    const remainingTasks = tasks.filter(t => t.contactId !== id);
    saveTasksToStorage(remainingTasks);
    
    const remainingCampaigns = campaigns.filter(c => c.clientId !== id);
    saveCampaignsToStorage(remainingCampaigns);

    const remainingInteractions = interactions.filter(i => i.contactId !== id);
    saveInteractionsToStorage(remainingInteractions);
  };

  // Campaigns Actions
  const handleAddCampaign = (newCamp: Omit<Campaign, 'id'>) => {
    const fresh: Campaign = {
      ...newCamp,
      id: `camp-${Date.now()}`
    };
    const updated = [fresh, ...campaigns];
    saveCampaignsToStorage(updated);
  };

  const handleUpdateCampaign = (updatedCamp: Campaign) => {
    const updated = campaigns.map(c => c.id === updatedCamp.id ? updatedCamp : c);
    saveCampaignsToStorage(updated);
  };

  const handleDeleteCampaign = (id: string) => {
    const updated = campaigns.filter(c => c.id !== id);
    saveCampaignsToStorage(updated);
  };

  // Tasks Actions
  const handleAddTask = (newTask: Omit<Task, 'id' | 'status'>) => {
    const fresh: Task = {
      ...newTask,
      id: `t-${Date.now()}`,
      status: 'pending'
    };
    const updated = [fresh, ...tasks];
    saveTasksToStorage(updated);
  };

  const handleUpdateTask = (updatedTask: Task) => {
    const updated = tasks.map(t => t.id === updatedTask.id ? updatedTask : t);
    saveTasksToStorage(updated);
  };

  const handleDeleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    saveTasksToStorage(updated);
  };

  // Interactions Actions
  const handleAddInteraction = (newInt: Omit<Interaction, 'id'>) => {
    const fresh: Interaction = {
      ...newInt,
      id: `int-${Date.now()}`
    };
    const updated = [fresh, ...interactions];
    saveInteractionsToStorage(updated);
  };

  // Reset CRM Data to default helper
  const handleResetData = () => {
    if (window.confirm("Restore CRM database to initial agency sample values? This resets local modifications.")) {
      setContacts(INITIAL_CONTACTS);
      setCampaigns(INITIAL_CAMPAIGNS);
      setTasks(INITIAL_TASKS);
      setInteractions(INITIAL_INTERACTIONS);
      localStorage.setItem('crm_contacts', JSON.stringify(INITIAL_CONTACTS));
      localStorage.setItem('crm_campaigns', JSON.stringify(INITIAL_CAMPAIGNS));
      localStorage.setItem('crm_tasks', JSON.stringify(INITIAL_TASKS));
      localStorage.setItem('crm_interactions', JSON.stringify(INITIAL_INTERACTIONS));
    }
  };

  // Navigate to contact profile from another screen (e.g. Pipeline board)
  const handleSelectContactFromBoard = (contactId: string) => {
    setSelectedContactIdForProfile(contactId);
    setActiveTab('contacts');
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-800" id="crm-desktop-view">
      
      {/* 1. LEFT SIDEBAR: Swiss Desktop Navigation (Hidden on mobile, block on md+) */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex-shrink-0" id="crm-sidebar">
        
        {/* Brand Banner */}
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3" id="brand-header">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold font-sans text-white text-sm tracking-wide block">Horizon Growth</span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Marketing Agency</span>
          </div>
        </div>

        {/* Navigation Menu Grid */}
        <nav className="flex-1 p-4 space-y-1" id="sidebar-nav">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === 'dashboard' 
                ? 'bg-blue-600 text-white shadow-xs' 
                : 'hover:bg-slate-800 hover:text-white text-slate-400'
            }`}
            id="nav-dashboard"
          >
            <Layers className="w-4 h-4 mr-3" />
            Workspace Home
          </button>

          <button
            onClick={() => {
              setSelectedContactIdForProfile(null); // clear select override to default
              setActiveTab('contacts');
            }}
            className={`w-full flex items-center px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === 'contacts' 
                ? 'bg-blue-600 text-white shadow-xs' 
                : 'hover:bg-slate-800 hover:text-white text-slate-400'
            }`}
            id="nav-contacts"
          >
            <Building2 className="w-4 h-4 mr-3" />
            Client Directory
          </button>

          <button
            onClick={() => setActiveTab('pipeline')}
            className={`w-full flex items-center px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === 'pipeline' 
                ? 'bg-blue-600 text-white shadow-xs' 
                : 'hover:bg-slate-800 hover:text-white text-slate-400'
            }`}
            id="nav-pipeline"
          >
            <TrendingUp className="w-4 h-4 mr-3" />
            Sales Pipeline
          </button>

          <button
            onClick={() => setActiveTab('campaigns')}
            className={`w-full flex items-center px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === 'campaigns' 
                ? 'bg-blue-600 text-white shadow-xs' 
                : 'hover:bg-slate-800 hover:text-white text-slate-400'
            }`}
            id="nav-campaigns"
          >
            <Sparkles className="w-4 h-4 mr-3" />
            Campaigns Monitor
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`w-full flex items-center px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors ${
              activeTab === 'tasks' 
                ? 'bg-blue-600 text-white shadow-xs' 
                : 'hover:bg-slate-800 hover:text-white text-slate-400'
            }`}
            id="nav-tasks"
          >
            <CheckSquare className="w-4 h-4 mr-3" />
            Agent Checklist
          </button>
        </nav>

        {/* Agency Status and Reset Widget */}
        <div className="p-4 border-t border-slate-800" id="sidebar-footer">
          <div className="bg-slate-800/50 p-3 rounded-lg flex flex-col space-y-2">
            <div className="flex items-center text-[10px] font-mono text-slate-400">
              <Globe className="w-3.5 h-3.5 mr-1.5 text-blue-500" />
              <span>CRM Mode: <strong>Local Cloud</strong></span>
            </div>
            <button
              onClick={handleResetData}
              className="w-full text-left text-[10px] font-mono text-slate-400 hover:text-white pt-2 border-t border-slate-700/50 flex items-center justify-between"
              id="db-reset-btn"
            >
              <span>Reset Database</span>
              <Power className="w-3 h-3 text-slate-400" />
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER & DRAWER CONTROL */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between z-40" id="mobile-header">
        <div className="flex items-center space-x-2">
          <Radio className="w-4 h-4 text-blue-500" />
          <span className="font-bold text-white text-xs tracking-wider">HORIZON CRM</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 text-slate-400 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-y-0 left-0 w-64 bg-slate-900 z-50 p-4 pt-16 flex flex-col justify-between" id="mobile-drawer">
          <nav className="space-y-1">
            <button
              onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center px-4 py-2 text-xs font-semibold rounded-lg ${activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
            >
              <Layers className="w-4 h-4 mr-3" />
              Workspace Home
            </button>
            <button
              onClick={() => { setActiveTab('contacts'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center px-4 py-2 text-xs font-semibold rounded-lg ${activeTab === 'contacts' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
            >
              <Building2 className="w-4 h-4 mr-3" />
              Client Directory
            </button>
            <button
              onClick={() => { setActiveTab('pipeline'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center px-4 py-2 text-xs font-semibold rounded-lg ${activeTab === 'pipeline' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
            >
              <TrendingUp className="w-4 h-4 mr-3" />
              Sales Pipeline
            </button>
            <button
              onClick={() => { setActiveTab('campaigns'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center px-4 py-2 text-xs font-semibold rounded-lg ${activeTab === 'campaigns' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
            >
              <Sparkles className="w-4 h-4 mr-3" />
              Campaigns Monitor
            </button>
            <button
              onClick={() => { setActiveTab('tasks'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center px-4 py-2 text-xs font-semibold rounded-lg ${activeTab === 'tasks' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
            >
              <CheckSquare className="w-4 h-4 mr-3" />
              Agent Checklist
            </button>
          </nav>

          <button onClick={handleResetData} className="w-full text-center text-[10px] font-mono text-slate-500 py-3 border-t border-slate-800">
            Reset Demo Database
          </button>
        </div>
      )}

      {/* 2. MAIN APPLICATION PANEL: Split/Scroll Area (md size offset) */}
      <main className="flex-1 flex flex-col h-full overflow-hidden pt-14 md:pt-0" id="crm-main-viewport">
        
        {/* Top workspace stats ticker header */}
        <header className="hidden md:flex h-14 bg-white border-b border-slate-100 px-8 items-center justify-between flex-shrink-0" id="main-header">
          <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono">
            <span>Horizon Growth CRM Desktop</span>
            <span className="text-slate-200">|</span>
            <span className="text-emerald-600 font-semibold flex items-center">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block mr-1.5 animate-pulse"></span>
              {campaigns.filter(c => c.status === 'active').length} Campaigns Live
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-xs text-slate-400 font-mono">Representative: Elena Rostova (Admin)</span>
          </div>
        </header>

        {/* Dynamic Inner Tab View */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8" id="inner-tab-container">
          <div className="max-w-7xl mx-auto h-full" id="fade-wrapper">
            
            {activeTab === 'dashboard' && (
              <div className="animate-fade-in">
                <Dashboard
                  contacts={contacts}
                  campaigns={campaigns}
                  tasks={tasks}
                  interactions={interactions}
                  onAddContactClick={() => {
                    setTriggerAddContactModal(true);
                    setActiveTab('contacts');
                  }}
                  onAddTaskClick={() => {
                    setTriggerAddTaskModal(true);
                    setActiveTab('tasks');
                  }}
                  onSelectTab={(tab) => setActiveTab(tab)}
                />
              </div>
            )}

            {activeTab === 'contacts' && (
              <div className="animate-fade-in h-full">
                <ContactsList
                  contacts={contacts}
                  interactions={interactions}
                  tasks={tasks}
                  campaigns={campaigns}
                  onAddContact={handleAddContact}
                  onUpdateContact={handleUpdateContact}
                  onDeleteContact={handleDeleteContact}
                  onAddInteraction={handleAddInteraction}
                  showAddModalDirectly={triggerAddContactModal}
                  onCloseAddModalDirectly={() => setTriggerAddContactModal(false)}
                />
              </div>
            )}

            {activeTab === 'pipeline' && (
              <div className="animate-fade-in h-full">
                <PipelineBoard
                  contacts={contacts}
                  onUpdateContact={handleUpdateContact}
                  onSelectContact={handleSelectContactFromBoard}
                />
              </div>
            )}

            {activeTab === 'campaigns' && (
              <div className="animate-fade-in">
                <CampaignsTracker
                  campaigns={campaigns}
                  contacts={contacts}
                  onAddCampaign={handleAddCampaign}
                  onUpdateCampaign={handleUpdateCampaign}
                  onDeleteCampaign={handleDeleteCampaign}
                />
              </div>
            )}

            {activeTab === 'tasks' && (
              <div className="animate-fade-in">
                <TasksManager
                  tasks={tasks}
                  contacts={contacts}
                  onAddTask={handleAddTask}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                  showAddModalDirectly={triggerAddTaskModal}
                  onCloseAddModalDirectly={() => setTriggerAddTaskModal(false)}
                />
              </div>
            )}

          </div>
        </div>

      </main>
    </div>
  );
}
