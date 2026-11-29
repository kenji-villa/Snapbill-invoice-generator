import Classic from './Classic.jsx';

// Template registry. Each template is a React component that receives { invoice }.
// The three uploaded designs will be added here: dj-beat, brand-name, biro-delta.
export const templates = [{ id: 'classic', name: 'Classic', component: Classic }];

export const getTemplate = (id) => templates.find((t) => t.id === id) || templates[0];
