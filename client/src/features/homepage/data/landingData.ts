export type JobCategory = {
  id: string;
  title: string;
  rolesCount: string;
  query: string;
  description: string;
};

export const TRENDING_SEARCHES = [
  'Frontend',
  'Remote',
  'Product Design',
  'PostgreSQL',
  'Full-Stack',
] as const;

export const TRUST_STATS = [
  { value: '12,400+', label: 'Verified open roles' },
  { value: '850+', label: 'Active hiring teams' },
  { value: '24h', label: 'Avg. recruiter reply' },
  { value: '98%', label: 'Direct company posts' },
] as const;

export const JOB_CATEGORIES: JobCategory[] = [
  {
    id: 'engineering',
    title: 'Engineering',
    rolesCount: '4,210 roles',
    query: 'Engineer',
    description: 'Frontend, backend, mobile & platform systems',
  },
  {
    id: 'product-design',
    title: 'Product & Design',
    rolesCount: '1,840 roles',
    query: 'Design',
    description: 'UX/UI, design systems & product management',
  },
  {
    id: 'data-ai',
    title: 'Data & AI',
    rolesCount: '2,090 roles',
    query: 'Data',
    description: 'Analytics, ML engineering & data pipelines',
  },
  {
    id: 'operations',
    title: 'Operations & Growth',
    rolesCount: '1,420 roles',
    query: 'Manager',
    description: 'RevOps, strategy, talent & customer success',
  },
];
