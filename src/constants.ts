import { Task, ScanResult, Appliance } from './types';

export const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Change AC Filter',
    description: 'Standard MERV 11 filter required for the main hallway intake unit.',
    priority: 'high',
    dueDate: 'Today',
    status: 'pending',
    category: 'HVAC',
    frequency: 'Every 3 months',
    difficulty: 'easy',
    estCost: '$15–$30',
    estDuration: '10 minutes',
    tools: ['New AC Filter', 'Step Ladder'],
    steps: [
      'Locate the intake vent in the main hallway.',
      'Open the latch and remove the old filter.',
      'Inspect for excessive dust or debris.',
      'Insert the new filter with the airflow arrow pointing towards the unit.',
      'Close and latch the vent.'
    ],
    icon: 'Wind'
  },
  {
    id: '2',
    title: 'Check Water Leak',
    description: 'Moisture detected in the basement south-east corner utility closet.',
    priority: 'urgent',
    dueDate: 'Overdue',
    status: 'pending',
    category: 'Plumbing',
    frequency: 'One-time',
    difficulty: 'hard',
    estCost: '$50–$150',
    estDuration: '1 hour',
    tools: ['Wrench', 'Flashlight', 'Moisture Meter'],
    steps: [
      'Turn off the main water supply if leaking is severe.',
      'Clear the area of any sensitive items.',
      'Locate the exact source of the leak using a flashlight.',
      'Tighten any loose fittings.',
      'Dry the area thoroughly to prevent mold.'
    ],
    icon: 'Droplets'
  },
  {
    id: '3',
    title: 'Clean Dryer Vent',
    description: 'Scheduled for weekend maintenance to prevent lint buildup.',
    priority: 'medium',
    dueDate: 'In 2 days',
    status: 'pending',
    category: 'Appliance',
    frequency: 'Every 6 months',
    difficulty: 'medium',
    estCost: '$0–$20',
    estDuration: '30 minutes',
    tools: ['Vacuum', 'Vent Brush'],
    steps: [
      'Disconnect the dryer from the power source.',
      'Pull the dryer away from the wall.',
      'Disconnect the vent hose.',
      'Vacuum lint from both the hose and the dryer outlet.',
      'Reattach everything and test.'
    ],
    icon: 'ThumbsUp'
  },
  {
    id: '4',
    title: 'Flush Water Heater',
    description: 'Prevent sediment buildup and extend unit life.',
    priority: 'medium',
    dueDate: 'In 15 days',
    status: 'pending',
    category: 'Appliance',
    frequency: 'Every 6 months',
    difficulty: 'medium',
    estCost: '$0–$50',
    estDuration: '45 minutes',
    tools: ['Garden Hose', 'Large Bucket', 'Screwdriver'],
    steps: [
      'Turn off power at the circuit breaker or gas valve.',
      'Connect a garden hose to the drain valve.',
      'Open the pressure relief valve and drain valve.',
      'Allow water to flow until clear of sediment.',
      'Refill, close valves, and restore power.'
    ],
    icon: 'Hammer'
  }
];

export const INITIAL_SCANS: ScanResult[] = [
  {
    id: 's1',
    timestamp: 'Detected 2h ago',
    title: 'WINDOW SEAL',
    severity: 'medium',
    location: 'Living Room',
    estCost: '$10–$30',
    reliability: 88,
    description: 'Cracked caulking observed around the window frame, likely causing a draft.',
    suggestedFixes: [
      { title: 'Apply New Caulk', description: 'Strip old caulk and apply fresh silicone sealant.' },
      { title: 'Weather Stripping', description: 'Add adhesive foam strips to improve the seal.' }
    ],
    thumbnail: 'https://picsum.photos/seed/window/400/300'
  },
  {
    id: 's2',
    timestamp: 'Detected 1d ago',
    title: 'PIPE JOINT',
    severity: 'high',
    location: 'Kitchen Sink',
    estCost: '$20–$80',
    reliability: 94,
    description: 'Slow drip detected at the P-trap joint of the kitchen sink.',
    suggestedFixes: [
      { title: 'Tighten Nut', description: 'Use a wrench to snug the slip nut on the P-trap.' },
      { title: 'Replace Gasket', description: 'Disassemble joint and replace the rubber washer.' }
    ],
    thumbnail: 'https://picsum.photos/seed/pipe/400/300'
  }
];

export const INITIAL_APPLIANCES: Appliance[] = [
  { id: 'a1', name: 'Smart AC Unit', type: 'HVAC', brand: 'Carrier', lastService: 'Oct 2025', status: 'optimal', lastMaintained: '2025-12-10' },
  { id: 'a2', name: 'Water Logic Hub', type: 'Plumbing', brand: 'Moen', lastService: 'Jan 2026', status: 'optimal', lastMaintained: '2025-11-05' },
  { id: 'a3', name: 'Logic Control Panel', type: 'Security', brand: 'Google Nest', lastService: 'Mar 2026', status: 'warning', lastMaintained: '2026-01-20' }
];
