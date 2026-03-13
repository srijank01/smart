// ─── localStorage keys ────────────────────────────────────────────────────────
export const LS_QUEUE_STATE = 'smartqueue_state';
export const LS_BOOKED_TOKEN = 'smartqueue_booked_token';

// ─── Mock institutions & departments ─────────────────────────────────────────
export const INSTITUTIONS = [
  {
    id: 'kvh',
    name: 'Kathmandu Valley Hospital',
    shortName: 'KV Hospital',
    address: 'Maharajgunj, Kathmandu',
    icon: '🏥',
    category: 'health',
    distance: '2.1 km',
    departments: [
      { id: 'kvh-opd',  name: 'General OPD',    icon: '🩺', prefix: 'A', capacity: 60 },
      { id: 'kvh-lab',  name: 'Pathology Lab',  icon: '💉', prefix: 'B', capacity: 30 },
      { id: 'kvh-dent', name: 'Dental Clinic',  icon: '🦷', prefix: 'C', capacity: 25 },
    ],
  },
  {
    id: 'ncb',
    name: 'Nepal Commercial Bank',
    shortName: 'NC Bank',
    address: 'New Baneshwor, Kathmandu',
    icon: '🏦',
    category: 'bank',
    distance: '1.4 km',
    departments: [
      { id: 'ncb-tell', name: 'Teller Counter',  icon: '💵', prefix: 'T', capacity: 40 },
      { id: 'ncb-cs',   name: 'Customer Service', icon: '🤝', prefix: 'CS', capacity: 20 },
      { id: 'ncb-acct', name: 'Account Opening', icon: '💳', prefix: 'AO', capacity: 15 },
    ],
  },
  {
    id: 'cwo',
    name: 'City Ward Office No. 11',
    shortName: 'Ward Office 11',
    address: 'Putalisadak, Kathmandu',
    icon: '🏛️',
    category: 'govt',
    distance: '0.8 km',
    departments: [
      { id: 'cwo-doc',  name: 'Doc Verification', icon: '📋', prefix: 'V', capacity: 30 },
      { id: 'cwo-prop', name: 'Property Records',  icon: '🏠', prefix: 'P', capacity: 20 },
      { id: 'cwo-bc',   name: 'Birth Certificate', icon: '📝', prefix: 'BC', capacity: 25 },
    ],
  },
  {
    id: 'bir',
    name: 'Bir Hospital OPD',
    shortName: 'Bir Hospital',
    address: 'Mahabouddha, Kathmandu',
    icon: '🏥',
    category: 'health',
    distance: '3.0 km',
    departments: [
      { id: 'bir-opd',  name: 'General OPD',  icon: '🩺', prefix: 'A', capacity: 80 },
      { id: 'bir-card', name: 'Cardiology',   icon: '🫀', prefix: 'B', capacity: 20 },
      { id: 'bir-orth', name: 'Orthopaedics', icon: '🦴', prefix: 'C', capacity: 20 },
    ],
  },
  {
    id: 'rib',
    name: 'Rastriya International Bank',
    shortName: 'RI Bank',
    address: 'Thamel, Kathmandu',
    icon: '🏦',
    category: 'bank',
    distance: '2.5 km',
    departments: [
      { id: 'rib-tell', name: 'Teller Counter',  icon: '💵', prefix: 'T', capacity: 20 },
      { id: 'rib-fx',   name: 'Forex Exchange',  icon: '🌐', prefix: 'FX', capacity: 10 },
      { id: 'rib-cs',   name: 'Customer Service', icon: '🤝', prefix: 'CS', capacity: 15 },
    ],
  },
];

// ─── Derive all departments flat list ────────────────────────────────────────
export const ALL_DEPARTMENTS = INSTITUTIONS.flatMap(inst =>
  inst.departments.map(dept => ({ ...dept, instId: inst.id, instName: inst.name }))
);

// ─── Build initial queue state ────────────────────────────────────────────────
// For each dept: currentServing, nextToken, waitPerPerson (mins)
export function buildInitialQueueState() {
  const state = {};
  INSTITUTIONS.forEach(inst => {
    inst.departments.forEach(dept => {
      // Start serving partway through, to make demo interesting
      const startServing = Math.floor(dept.capacity * 0.5);
      state[dept.id] = {
        currentServing: startServing,
        nextToken: startServing + Math.floor(dept.capacity * 0.15) + 1,
        waitPerPerson: dept.id.includes('opd') ? 7 : dept.id.includes('dent') ? 5 : 4,
        lastUpdated: Date.now(),
      };
    });
  });
  return state;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
export function formatToken(prefix, number) {
  return `${prefix}-${number}`;
}

export function parseToken(tokenStr) {
  const parts = tokenStr.split('-');
  return { prefix: parts[0], number: parseInt(parts[1], 10) };
}

export function getWaitTime(deptState, tokenNumber) {
  const ahead = tokenNumber - deptState.currentServing - 1;
  if (ahead <= 0) return 0;
  return Math.max(0, ahead * deptState.waitPerPerson);
}

export function getPosition(deptState, tokenNumber) {
  return Math.max(0, tokenNumber - deptState.currentServing - 1);
}
