import Beat from './Beat.jsx';
import Horizon from './Horizon.jsx';
import Delta from './Delta.jsx';

// Template registry. Each template is a React component that receives { invoice }
// and renders a 794px-wide (A4) page. More designs get added here one at a time.
export const templates = [
  { id: 'beat', name: 'Beat', component: Beat },
  { id: 'horizon', name: 'Horizon', component: Horizon },
  { id: 'delta', name: 'Delta', component: Delta },
];

export const getTemplate = (id) => templates.find((t) => t.id === id) || templates[0];