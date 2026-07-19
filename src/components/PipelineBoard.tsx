import React, { useMemo, useState } from 'react';
import { Contact, PipelineStage } from '../types';
import { 
  DollarSign, ChevronLeft, ChevronRight, User, TrendingUp, HelpCircle, 
  ArrowRightLeft, AlertCircle, Edit2, CheckCircle
} from 'lucide-react';

interface PipelineBoardProps {
  contacts: Contact[];
  onUpdateContact: (contact: Contact) => void;
  onSelectContact: (id: string) => void;
}

const STAGES: { key: PipelineStage; name: string; color: string; desc: string }[] = [
  { key: 'discovery', name: 'Discovery', color: 'border-t-slate-400', desc: 'Initial contact & fit assessment' },
  { key: 'proposal', name: 'Proposal Sent', color: 'border-t-sky-500', desc: 'Marketing pitch delivered' },
  { key: 'negotiation', name: 'Contract Review', color: 'border-t-amber-500', desc: 'Legal and pricing alignment' },
  { key: 'onboarding', name: 'Client Onboarding', color: 'border-t-indigo-500', desc: 'Pixel setup & access handoff' },
  { key: 'active_retainer', name: 'Active Retainer', color: 'border-t-emerald-500', desc: 'Monthly services fully live' }
];

export default function PipelineBoard({
  contacts,
  onUpdateContact,
  onSelectContact
}: PipelineBoardProps) {
  const [editingValueId, setEditingValueId] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState<string>('');

  // Contacts partitioned by pipeline stage
  const contactsByStage = useMemo(() => {
    const map: Record<PipelineStage, Contact[]> = {
      discovery: [],
      proposal: [],
      negotiation: [],
      onboarding: [],
      active_retainer: []
    };
    
    // Filter out past clients or lost leads to keep the active sales pipeline tidy
    contacts
      .filter(c => c.status !== 'client_past' && c.status !== 'lead_lost')
      .forEach(c => {
        if (map[c.pipelineStage]) {
          map[c.pipelineStage].push(c);
        } else {
          map.discovery.push(c); // fallback
        }
      });
    return map;
  }, [contacts]);

  // Stage aggregates (lead count & total dollar retainer value)
  const stageTotals = useMemo(() => {
    const totals: Record<PipelineStage, { count: number; value: number }> = {
      discovery: { count: 0, value: 0 },
      proposal: { count: 0, value: 0 },
      negotiation: { count: 0, value: 0 },
      onboarding: { count: 0, value: 0 },
      active_retainer: { count: 0, value: 0 }
    };

    (Object.keys(contactsByStage) as PipelineStage[]).forEach((stage) => {
      const list = contactsByStage[stage];
      totals[stage] = {
        count: list.length,
        value: list.reduce((sum, c) => sum + c.dealValue, 0)
      };
    });

    return totals;
  }, [contactsByStage]);

  // Handle stage shifting
  const shiftStage = (contact: Contact, direction: 'left' | 'right') => {
    const stages: PipelineStage[] = ['discovery', 'proposal', 'negotiation', 'onboarding', 'active_retainer'];
    const currentIdx = stages.indexOf(contact.pipelineStage);
    let targetIdx = currentIdx + (direction === 'right' ? 1 : -1);

    if (targetIdx >= 0 && targetIdx < stages.length) {
      onUpdateContact({
        ...contact,
        pipelineStage: stages[targetIdx]
      });
    }
  };

  // Quick edit deal value
  const startEditingValue = (contact: Contact, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingValueId(contact.id);
    setTempValue(String(contact.dealValue));
  };

  const saveDealValue = (contact: Contact, e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(tempValue);
    if (!isNaN(parsed) && parsed >= 0) {
      onUpdateContact({
        ...contact,
        dealValue: parsed
      });
    }
    setEditingValueId(null);
  };

  const totalPipelineSum = (Object.values(stageTotals) as { count: number; value: number }[])
    .reduce((sum, t) => sum + t.value, 0);

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-140px)] min-h-[600px]" id="pipeline-workspace">
      
      {/* Header and overview forecast row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between flex-shrink-0" id="pipeline-header">
        <div>
          <h1 className="text-2xl font-sans font-medium tracking-tight text-slate-900">Active Deals Pipeline</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track potential accounts and onboarding projects through our agency client journey.
          </p>
        </div>
        
        {/* Total pipeline ticker */}
        <div className="mt-4 md:mt-0 bg-blue-50 border border-blue-100 px-5 py-2.5 rounded-xl flex items-center space-x-3.5" id="pipeline-total-ticker">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          <div>
            <span className="text-[10px] font-mono text-blue-600 uppercase tracking-wider block">Total Active Forecast</span>
            <span className="text-lg font-bold font-sans text-blue-900">${totalPipelineSum.toLocaleString()} / mo</span>
          </div>
        </div>
      </div>

      {/* Kanban Board Container (Scrollable Columns) */}
      <div className="flex-1 overflow-x-auto pb-4 flex gap-4 min-w-0" id="kanban-scroller">
        {STAGES.map((stage) => {
          const list = contactsByStage[stage.key];
          const totals = stageTotals[stage.key];

          return (
            <div 
              key={stage.key} 
              className="flex-shrink-0 w-72 bg-slate-50 border border-slate-100 rounded-xl flex flex-col max-h-full overflow-hidden"
              id={`kanban-column-${stage.key}`}
            >
              {/* Column Header */}
              <div className={`p-4 border-b border-slate-100 bg-white border-t-3 ${stage.color}`} id={`column-header-${stage.key}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-sans font-semibold text-slate-800 text-xs truncate uppercase tracking-wider">{stage.name}</h3>
                  <span className="bg-slate-100 text-slate-600 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
                    {totals.count}
                  </span>
                </div>
                
                <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{stage.desc}</p>
                
                <div className="flex items-center space-x-1 mt-3 pt-2.5 border-t border-slate-50 text-xs font-mono text-slate-700">
                  <span className="text-slate-400">Value:</span>
                  <strong className="text-slate-800">${totals.value.toLocaleString()}/mo</strong>
                </div>
              </div>

              {/* Column Cards Flow */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3" id={`cards-flow-${stage.key}`}>
                {list.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => onSelectContact(c.id)}
                    className="bg-white border border-slate-100 p-3.5 rounded-lg shadow-2xs hover:shadow-xs transition-all hover:border-slate-300 cursor-pointer group relative"
                    id={`kanban-card-${c.id}`}
                  >
                    {/* Company and representative detail */}
                    <div className="min-w-0">
                      <h4 className="font-sans font-semibold text-slate-900 text-xs leading-snug group-hover:text-blue-600 transition-colors">
                        {c.company}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 truncate">{c.name}</p>
                    </div>

                    {/* Meta specs: Source and Budget */}
                    <div className="flex items-center justify-between mt-3 text-[9px] font-mono text-slate-400" id="card-meta">
                      <span className="bg-slate-100 px-1.5 py-0.2 rounded-sm text-slate-600">{c.leadSource}</span>
                      <span>Budget: ${c.monthlyBudget.toLocaleString()}/mo</span>
                    </div>

                    {/* Price and editing option */}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50" id="card-price-row">
                      {editingValueId === c.id ? (
                        <form 
                          onSubmit={(e) => saveDealValue(c, e)} 
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center space-x-1"
                        >
                          <span className="text-[10px] font-mono text-slate-400">$</span>
                          <input 
                            type="number"
                            value={tempValue}
                            onChange={(e) => setTempValue(e.target.value)}
                            className="w-16 px-1.5 py-0.5 border border-slate-300 rounded-sm text-[10px] font-mono focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                            autoFocus
                          />
                          <button type="submit" className="text-blue-600 text-[10px] font-bold">✓</button>
                        </form>
                      ) : (
                        <div className="flex items-center space-x-1 group/val" onClick={(e) => startEditingValue(c, e)}>
                          <span className="text-[10px] font-semibold font-mono text-blue-600">
                            ${c.dealValue > 0 ? `${c.dealValue.toLocaleString()}/mo` : '$0'}
                          </span>
                          <Edit2 className="w-2.5 h-2.5 text-slate-300 group-hover/val:text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      )}

                      <div className="flex items-center text-slate-400 text-[10px]" id="card-agent">
                        <User className="w-3 h-3 mr-0.5 text-slate-300" />
                        <span className="truncate max-w-[80px]">{c.assignedAgent.split(' ')[0]}</span>
                      </div>
                    </div>

                    {/* Column Shift buttons (Quick Navigation on desktop) */}
                    <div className="absolute top-2 right-2 flex space-x-0.5 opacity-0 group-hover:opacity-100 transition-opacity bg-white/95 p-0.5 rounded-sm shadow-xs border border-slate-100" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => shiftStage(c, 'left')}
                        disabled={stage.key === 'discovery'}
                        className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 disabled:hover:text-slate-400"
                        title="Move to previous stage"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => shiftStage(c, 'right')}
                        disabled={stage.key === 'active_retainer'}
                        className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 disabled:hover:text-slate-400"
                        title="Move to next stage"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {list.length === 0 && (
                  <div className="text-center py-10 text-[10px] text-slate-400 border-2 border-dashed border-slate-200/50 rounded-lg" id={`column-empty-${stage.key}`}>
                    Empty column
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
