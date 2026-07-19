export type ContactStatus = 'lead' | 'client_active' | 'client_past' | 'lead_lost';

export type PipelineStage = 'discovery' | 'proposal' | 'negotiation' | 'onboarding' | 'active_retainer';

export type LeadSource = 'Google Ads' | 'Facebook Ads' | 'Referral' | 'SEO' | 'Cold Outreach' | 'Organic Social' | 'Other';

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: ContactStatus;
  pipelineStage: PipelineStage;
  dealValue: number; // estimated monthly retainer value in USD
  leadSource: LeadSource;
  monthlyBudget: number; // the client's current marketing budget in USD
  marketingGoals: string[]; // e.g. ['Lead Gen', 'SEO', 'Brand Awareness']
  assignedAgent: string;
  notes: string;
  createdAt: string;
  website?: string;
}

export interface Campaign {
  id: string;
  name: string;
  clientId: string; // references Contact.id
  clientName: string;
  channels: string[]; // e.g. ['Google Search', 'Facebook', 'LinkedIn']
  monthlySpend: number;
  revenueGenerated: number;
  leadsGenerated: number;
  status: 'planned' | 'active' | 'paused' | 'completed';
  startDate: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed';
  contactId?: string; // Optional reference to Contact
  contactName?: string;
}

export interface Interaction {
  id: string;
  contactId: string;
  type: 'email' | 'call' | 'meeting' | 'audit' | 'proposal';
  date: string;
  notes: string;
  agentName: string;
}

export interface DashboardStats {
  totalPipelineValue: number;
  activeClientsCount: number;
  avgRoas: number;
  monthlyRecurringRevenue: number;
}
