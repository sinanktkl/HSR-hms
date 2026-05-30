// Registry of available themes. The `id` matches [data-theme="id"] in tokens.css.
// To add a theme: add a CSS block in src/styles/tokens.css and an entry here.
export const THEMES = [
  {
    id: 'warm',
    name: 'Warm Hospitality',
    description: 'Editorial serif · cream paper · terracotta',
    dark: false,
    swatch: ['#c45b36', '#6b8e6b', '#f7f3ec'],
  },
  {
    id: 'blueprint',
    name: 'Architectural Blueprint',
    description: 'Technical · navy ink · marigold',
    dark: false,
    swatch: ['#16243b', '#e8a317', '#f4f5f7'],
  },
  {
    id: 'ops',
    name: 'Calm Ops Console',
    description: 'Dark · deep slate · emerald',
    dark: true,
    swatch: ['#34d399', '#171b22', '#0e1116'],
  },
  {
    id: 'campus',
    name: 'Friendly Campus',
    description: 'Soft · rounded · teal + coral',
    dark: false,
    swatch: ['#0ea5a4', '#ff6b5e', '#fbf8f4'],
  },
];

export const DEFAULT_THEME = 'warm';

export function isValidTheme(id) {
  return THEMES.some((t) => t.id === id);
}
