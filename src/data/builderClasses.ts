export interface BuilderClass {
  id: string;
  name: string;
  description: string;
  color: string; // Tailwind accent color class
}

export const BUILDER_CLASSES: BuilderClass[] = [
  {
    id: 'machine-mind',
    name: 'MACHINE MIND',
    description: 'Bending tensors, training models, and building the future of intelligence.',
    color: 'text-goa-yellow border-goa-yellow'
  },
  {
    id: 'pixel-builder',
    name: 'PIXEL BUILDER',
    description: 'Crafting responsive layouts, beautiful animations, and seamless frontends.',
    color: 'text-goa-pink border-goa-pink'
  },
  {
    id: 'api-architect',
    name: 'API ARCHITECT',
    description: 'Designing robust systems, scaling databases, and orchestrating server nodes.',
    color: 'text-goa-orange border-goa-orange'
  },
  {
    id: 'product-hacker',
    name: 'PRODUCT HACKER',
    description: 'Connecting backends to frontends, building end-to-end, and shipping fast.',
    color: 'text-emerald-400 border-emerald-400'
  },
  {
    id: 'data-alchemist',
    name: 'DATA ALCHEMIST',
    description: 'Turning raw clickstreams and database logs into golden, actionable insights.',
    color: 'text-cyan-400 border-cyan-400'
  },
  {
    id: 'cloud-commander',
    name: 'CLOUD COMMANDER',
    description: 'Deploying clusters, automating pipelines, and ensuring 99.99% uptime.',
    color: 'text-indigo-400 border-indigo-400'
  },
  {
    id: 'security-shadow',
    name: 'SECURITY SHADOW',
    description: 'Hardening systems, auditing vulnerabilities, and safeguarding data pipelines.',
    color: 'text-purple-400 border-purple-400'
  },
  {
    id: 'robot-whisperer',
    name: 'ROBOT WHISPERER',
    description: 'Integrating hardware, writing firmware, and making mechanical parts move.',
    color: 'text-teal-400 border-teal-400'
  },
  {
    id: 'idea-shipper',
    name: 'IDEA SHIPPER',
    description: 'Defining product roadmaps, aligning visions, and shipping value iteratively.',
    color: 'text-amber-400 border-amber-400'
  },
  {
    id: 'experience-architect',
    name: 'EXPERIENCE ARCHITECT',
    description: 'Figma master, visual designer, and advocate for user empathy in product flows.',
    color: 'text-rose-400 border-rose-400'
  },
  {
    id: 'bold-builder',
    name: 'BOLD BUILDER',
    description: 'An all-rounder taking on Goa 2026 to ship awesome projects.',
    color: 'text-goa-yellow border-goa-yellow'
  }
];

export function getBuilderClassFromRole(role: string): BuilderClass {
  const normalized = role.toLowerCase().trim();
  if (!normalized) {
    return BUILDER_CLASSES.find(c => c.id === 'bold-builder')!;
  }

  // AI / ML matching
  if (
    normalized.includes('ai') ||
    normalized.includes('ml') ||
    normalized.includes('machine learning') ||
    normalized.includes('deep learning') ||
    normalized.includes('nlp') ||
    normalized.includes('vision') ||
    normalized.includes('model') ||
    normalized.includes('artificial intelligence') ||
    normalized.includes('llm')
  ) {
    return BUILDER_CLASSES.find(c => c.id === 'machine-mind')!;
  }

  // Frontend matching
  if (
    normalized.includes('frontend') ||
    normalized.includes('front-end') ||
    normalized.includes('ui') ||
    normalized.includes('ux') ||
    normalized.includes('react') ||
    normalized.includes('css') ||
    normalized.includes('web developer') ||
    normalized.includes('client') ||
    normalized.includes('pixel')
  ) {
    return BUILDER_CLASSES.find(c => c.id === 'pixel-builder')!;
  }

  // Full Stack matching
  if (
    normalized.includes('fullstack') ||
    normalized.includes('full-stack') ||
    normalized.includes('hacker') ||
    normalized.includes('generalist') ||
    normalized.includes('founder') ||
    normalized.includes('co-founder')
  ) {
    return BUILDER_CLASSES.find(c => c.id === 'product-hacker')!;
  }

  // Backend matching
  if (
    normalized.includes('backend') ||
    normalized.includes('back-end') ||
    normalized.includes('api') ||
    normalized.includes('server') ||
    normalized.includes('database') ||
    normalized.includes('sql') ||
    normalized.includes('django') ||
    normalized.includes('node') ||
    normalized.includes('postgres') ||
    normalized.includes('graphql')
  ) {
    return BUILDER_CLASSES.find(c => c.id === 'api-architect')!;
  }

  // Data Science matching
  if (
    normalized.includes('data') ||
    normalized.includes('analytics') ||
    normalized.includes('analyst') ||
    normalized.includes('bi') ||
    normalized.includes('scientist') ||
    normalized.includes('statistics')
  ) {
    return BUILDER_CLASSES.find(c => c.id === 'data-alchemist')!;
  }

  // DevOps matching
  if (
    normalized.includes('devops') ||
    normalized.includes('cloud') ||
    normalized.includes('aws') ||
    normalized.includes('infra') ||
    normalized.includes('kubernetes') ||
    normalized.includes('docker') ||
    normalized.includes('ci/cd') ||
    normalized.includes('sre') ||
    normalized.includes('system')
  ) {
    return BUILDER_CLASSES.find(c => c.id === 'cloud-commander')!;
  }

  // Security matching
  if (
    normalized.includes('security') ||
    normalized.includes('cyber') ||
    normalized.includes('sec') ||
    normalized.includes('shadow') ||
    normalized.includes('pentester') ||
    normalized.includes('crypto')
  ) {
    return BUILDER_CLASSES.find(c => c.id === 'security-shadow')!;
  }

  // Robotics / IoT matching
  if (
    normalized.includes('robot') ||
    normalized.includes('iot') ||
    normalized.includes('hardware') ||
    normalized.includes('arduino') ||
    normalized.includes('raspberry') ||
    normalized.includes('embedded') ||
    normalized.includes('firmware')
  ) {
    return BUILDER_CLASSES.find(c => c.id === 'robot-whisperer')!;
  }

  // Product / PM matching
  if (
    normalized.includes('product') ||
    normalized.includes('manager') ||
    normalized.includes('pm') ||
    normalized.includes('growth') ||
    normalized.includes('shipper')
  ) {
    return BUILDER_CLASSES.find(c => c.id === 'idea-shipper')!;
  }

  // Design matching
  if (
    normalized.includes('design') ||
    normalized.includes('designer') ||
    normalized.includes('figma') ||
    normalized.includes('illustrator') ||
    normalized.includes('creative') ||
    normalized.includes('artist')
  ) {
    return BUILDER_CLASSES.find(c => c.id === 'experience-architect')!;
  }

  return BUILDER_CLASSES.find(c => c.id === 'bold-builder')!;
}
