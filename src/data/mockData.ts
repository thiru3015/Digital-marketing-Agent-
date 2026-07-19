import { Contact, Campaign, Task, Interaction } from '../types';

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'c-1',
    name: 'Sarah Jenkins (Point of Contact)',
    company: 'Acme Retail Co.',
    email: 'sjenkins@acmeretail.com',
    phone: '+1 (555) 019-2834',
    status: 'client_active',
    pipelineStage: 'active_retainer',
    dealValue: 4500,
    leadSource: 'Referral',
    monthlyBudget: 15000,
    marketingGoals: ['E-commerce Sales', 'Brand Awareness'],
    assignedAgent: 'Elena Rostova',
    notes: 'Premium apparel retailer. Looking to scale social and search ad spend by 40% in Q3. Retainer covers search ad management, technical SEO, and graphic creatives.',
    createdAt: '2026-02-14',
    website: 'https://acmeretail.example.com'
  },
  {
    id: 'c-2',
    name: 'Dr. Robert Carter',
    company: 'Horizon Health Group',
    email: 'r.carter@horizonhealth.example.com',
    phone: '+1 (555) 014-9982',
    status: 'client_active',
    pipelineStage: 'onboarding',
    dealValue: 3500,
    leadSource: 'Google Ads',
    monthlyBudget: 12000,
    marketingGoals: ['Lead Gen', 'Local SEO'],
    assignedAgent: 'David Chen',
    notes: 'Multi-location dental and therapy clinics. Focused on local appointment bookings and establishing a strong organic local search presence. Currently in onboarding phase.',
    createdAt: '2026-06-10',
    website: 'https://horizonhealth.example.com'
  },
  {
    id: 'c-3',
    name: 'Marcus Vance',
    company: 'Nexa B2B SaaS',
    email: 'm.vance@nexasoftware.example.com',
    phone: '+1 (555) 017-4821',
    status: 'lead',
    pipelineStage: 'proposal',
    dealValue: 6500,
    leadSource: 'Cold Outreach',
    monthlyBudget: 30000,
    marketingGoals: ['Lead Gen', 'SEO'],
    assignedAgent: 'Marcus Vance',
    notes: 'Enterprise workflow software. High intent. Proposal sent on July 17th. Needs 100+ high-quality demo requests monthly. Competitors are heavily bidding on their terms.',
    createdAt: '2026-07-01',
    website: 'https://nexasoftware.example.com'
  },
  {
    id: 'c-4',
    name: 'Laura Croft',
    company: 'Summit Outdoors Ltd.',
    email: 'laura@summitoutdoors.example.com',
    phone: '+1 (555) 012-7890',
    status: 'client_past',
    pipelineStage: 'discovery',
    dealValue: 0,
    leadSource: 'SEO',
    monthlyBudget: 0,
    marketingGoals: ['E-commerce Sales'],
    assignedAgent: 'Sarah Jenkins',
    notes: 'Adventure gear retailer. Paused marketing services due to internal inventory supply chain constraints. Stated intention to re-engage in early winter.',
    createdAt: '2025-08-20',
    website: 'https://summitoutdoors.example.com'
  },
  {
    id: 'c-5',
    name: 'Harvey Specter',
    company: 'Vanguard Legal Partners',
    email: 'specter@vanguardlaw.example.com',
    phone: '+1 (555) 011-3044',
    status: 'lead',
    pipelineStage: 'discovery',
    dealValue: 5000,
    leadSource: 'Organic Social',
    monthlyBudget: 18000,
    marketingGoals: ['Lead Gen'],
    assignedAgent: 'Elena Rostova',
    notes: 'Personal injury law firm looking for high-value litigation lead gen. Interested in Facebook and TikTok ads targeting accident victims in metropolitan areas.',
    createdAt: '2026-07-15',
    website: 'https://vanguardlaw.example.com'
  },
  {
    id: 'c-6',
    name: 'Tanya Myers',
    company: 'Apex Fitness Hubs',
    email: 'tanya.m@apexfit.example.com',
    phone: '+1 (555) 018-1212',
    status: 'lead',
    pipelineStage: 'negotiation',
    dealValue: 2800,
    leadSource: 'SEO',
    monthlyBudget: 8000,
    marketingGoals: ['Lead Gen', 'Brand Awareness'],
    assignedAgent: 'Sarah Jenkins',
    notes: 'Gym franchise with 8 branches. Negotiating local search campaigns and influencer content strategy. Pricing is main discussion point.',
    createdAt: '2026-06-28',
    website: 'https://apexfit.example.com'
  }
];

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp-1',
    name: 'Acme High-Intent Search Push',
    clientId: 'c-1',
    clientName: 'Acme Retail Co.',
    channels: ['Google Search', 'Google Shopping'],
    monthlySpend: 8500,
    revenueGenerated: 29500,
    leadsGenerated: 0, // Transaction-focused
    status: 'active',
    startDate: '2026-03-01'
  },
  {
    id: 'camp-2',
    name: 'Acme Midsummer Instagram Ads',
    clientId: 'c-1',
    clientName: 'Acme Retail Co.',
    channels: ['Instagram Ads', 'Facebook Ads'],
    monthlySpend: 4500,
    revenueGenerated: 16200,
    leadsGenerated: 420,
    status: 'active',
    startDate: '2026-06-15'
  },
  {
    id: 'camp-3',
    name: 'Horizon Clinic Local Lead Gen',
    clientId: 'c-2',
    clientName: 'Horizon Health Group',
    channels: ['Google Search', 'Local Map Packs'],
    monthlySpend: 6000,
    revenueGenerated: 18500,
    leadsGenerated: 195,
    status: 'active',
    startDate: '2026-07-01'
  },
  {
    id: 'camp-4',
    name: 'Summit Winter Warm-up Pre-sale',
    clientId: 'c-4',
    clientName: 'Summit Outdoors Ltd.',
    channels: ['Facebook Ads', 'Email Marketing'],
    monthlySpend: 0,
    revenueGenerated: 124000,
    leadsGenerated: 1500,
    status: 'completed',
    startDate: '2025-10-01'
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 't-1',
    title: 'Prepare Q3 SEO Audit Report',
    description: 'Provide technical crawl results, competitor keyword mapping, and recommendations for schema markup.',
    dueDate: '2026-07-22',
    priority: 'high',
    status: 'pending',
    contactId: 'c-2',
    contactName: 'Horizon Health Group'
  },
  {
    id: 't-2',
    title: 'Draft Meta Ads proposal detailing cost-per-acquisition metrics',
    description: 'Focus on scaling local lead counts with a budget limit of $8,000/mo.',
    dueDate: '2026-07-24',
    priority: 'medium',
    status: 'pending',
    contactId: 'c-6',
    contactName: 'Apex Fitness Hubs'
  },
  {
    id: 't-3',
    title: 'Follow up on Master Retainer Contract review',
    description: 'Check-in on contract details sent via DocuSign last week.',
    dueDate: '2026-07-20',
    priority: 'high',
    status: 'pending',
    contactId: 'c-3',
    contactName: 'Nexa B2B SaaS'
  },
  {
    id: 't-4',
    title: 'Conduct initial discovery kickoff session',
    description: 'Align on KPIs, brand styling guidelines, and request Google Analytics access.',
    dueDate: '2026-07-14',
    priority: 'high',
    status: 'completed',
    contactId: 'c-2',
    contactName: 'Horizon Health Group'
  },
  {
    id: 't-5',
    title: 'Deliver monthly ROAS dashboard and attribution map',
    description: 'Highlighting 3.4x Google Shopping ROI and attribution pathways.',
    dueDate: '2026-07-05',
    priority: 'low',
    status: 'completed',
    contactId: 'c-1',
    contactName: 'Acme Retail Co.'
  }
];

export const INITIAL_INTERACTIONS: Interaction[] = [
  {
    id: 'int-1',
    contactId: 'c-1',
    type: 'meeting',
    date: '2026-07-15',
    notes: 'Q2 Performance review meeting. Google Ads spend was $24,000 with a returns value of $78,000. Client is extremely happy and agreed to boost ad budget by $3k starting next week.',
    agentName: 'Elena Rostova'
  },
  {
    id: 'int-2',
    contactId: 'c-2',
    type: 'call',
    date: '2026-07-18',
    notes: 'Kickoff call with Dr. Carter. Discussed core local target radiuses around clinic hubs (5-mile radius). Requested access to Google Tag Manager and CRM portal integrations.',
    agentName: 'David Chen'
  },
  {
    id: 'int-3',
    contactId: 'c-3',
    type: 'proposal',
    date: '2026-07-17',
    notes: 'Drafted and sent custom enterprise B2B proposal for $6,500 monthly retainer. Outlines deep programmatic search campaigns and technical SEO pillar pages.',
    agentName: 'Marcus Vance'
  },
  {
    id: 'int-4',
    contactId: 'c-2',
    type: 'audit',
    date: '2026-07-16',
    notes: 'Technical SEO and Speed Audit performed. Found heavy Javascript render blocks costing roughly 25% mobile speed rating. Recommended immediate asset optimization.',
    agentName: 'David Chen'
  },
  {
    id: 'int-5',
    contactId: 'c-5',
    type: 'email',
    date: '2026-07-16',
    notes: 'Received initial inquiry email via contact form. Law firm is spending heavily on traditional local billboard media and wants to shift $15k+ into direct digital lead gen.',
    agentName: 'Elena Rostova'
  }
];

export const AGENT_LIST = [
  'Elena Rostova',
  'David Chen',
  'Marcus Vance',
  'Sarah Jenkins'
];
