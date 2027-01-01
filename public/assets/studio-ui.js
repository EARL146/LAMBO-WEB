import { createProductGallery } from './product-gallery.js';

// The application already ships React in studio.js. Reuse its hooks and renderer.
export function createStudioUI(React, SystemPreview) {
  const { createElement: h, useState, useEffect, useRef } = React;
  const icons = {
    desktop: 'M2 4h20v13H2zM12 17v4m-5 0h10',
    tablet: 'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2M11 19h2',
    mobile: 'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2M11 19h2',
    expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    shrink: 'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
    restart: 'M3 5v6h6M3.4 10a9 9 0 1 1 .8 6',
    shield: 'M12 2 3 6v6q1 7 9 10 8-3 9-10V6zM8 12l3 3 5-6',
    chef: 'M5 14a5 5 0 0 1 2-10 6 6 0 0 1 10 0 5 5 0 0 1 2 10v7H5zM5 17h14M12 10v3m-4-3 1 3m7-3-1 3',
    chart: 'M4 3v17h17M9 15v-4m5 4V6m5 9V9',
    plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
    school: 'm2 8 10-5 10 5-10 5zM6 10v7q6 5 12 0v-7M22 8v8',
    people: 'M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8M2 21v-2q0-5 7-5t7 5v2M16 4a4 4 0 0 1 0 7m2 3q4 1 4 6',
    calendar: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-13 5h2',
    dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    browse: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M16 8l-2 6-6 2 2-6z',
    projects: 'M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18',
    orders: 'M4 7h16l1 13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM9 10V5a3 3 0 1 1 6 0v5',
    invoices: 'M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 8h6m-6 4h4',
    messages: 'M20.5 11.5c0 5-4 8.5-9 8.5-1.6 0-2.7-.2-4-.8L3 21l1.4-4.5A8.4 8.4 0 0 1 3 11.6C3 7 6.7 3 12 3s8.5 4 8.5 8.5zM8 12h.1m3.9 0h.1m3.9 0h.1',
    settings: 'M10 2h4l.7 2.6 2 .9 2.5-1.1 2 3.5-1.9 2v4l1.9 2-2 3.5-2.5-1-2 .9L14 22h-4l-.7-2.7-2-.9-2.5 1-2-3.5 1.9-2v-4l-1.9-2 2-3.5 2.5 1.1 2-.9zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7',
    favorites: 'M20.8 5.9A5.6 5.6 0 0 0 12 5.8a5.6 5.6 0 0 0-8.8.1C-.7 11.8 7.2 17 12 21c4.8-4 12.7-9.2 8.8-15.1Z',
    search: 'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 1 0 0-15M16 16l5 5',
    bell: 'M18.5 9a6.5 6.5 0 1 0-13 0c0 6-2.5 6-2.5 8h18c0-2-2.5-2-2.5-8M10 20a2.3 2.3 0 0 0 4 0',
    upRight: 'M5 19 19 5M6 5h13v13', arrow: 'M4 12h16m-7-7 7 7-7 7',
    back: 'M20 12H4m7 7-7-7 7-7', down: 'm6 9 6 6 6-6', right: 'm9 6 6 6-6 6',
    close: 'M6 6l12 12m0-12L6 18', menu: 'M3 6h18M3 12h18M3 18h18',
    web: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M2 12h20M12 2c-5.5 5-5.5 15 0 20 5.5-5 5.5-15 0-20',
    cube: 'm12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
    layers: 'm12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
    sort: 'M7 3v18m-4-4 4 4 4-4M17 21V3m-4 4 4-4 4 4',
    sliders: 'M3 7h5m4 0h9M3 17h11m4 0h3M8 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6v6l4 2',
    play: 'M7 4v16l13-8z', check: 'm4 12 5 5L20 6',
    logout: 'M10 3H4v18h6m-1-9h12m-5-5 5 5-5 5',
    compare: 'M3 5h7v14H3zM14 5h7v14h-7z',
    edit: 'm3 16 13-13 5 5-13 13H3zM13 6l5 5',
    support: 'M3 14v-2a9 9 0 1 1 18 0v4q0 5-6 5h-2M3 12h4v6H5q-2 0-2-2zM21 12h-4v6h3',
  };
  function icon(name, size = 18, filled = false) {
    return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true,
      fill: filled ? 'currentColor' : 'none', stroke: 'currentColor', strokeWidth: 1.8,
      strokeLinecap: 'round', strokeLinejoin: 'round', className: 'lw-icon' },
      h('path', { d: icons[name] }));
  }
  const button = (className, onClick, content, props) =>
    h('button', { type: 'button', className, onClick, ...props }, content);
  const row = (...items) => h(React.Fragment, null, ...items);
  const toggle = (list, id) => list.includes(id) ? list.filter(x => x !== id) : [...list, id];
  const storageKey = 'lw.favorite-services.v1';
  const categories = [
    ['All', 'All designs', 'dashboard'],
    ['Website Development', 'Websites', 'web'],
    ['Full-Stack Systems', 'Systems', 'layers'],
    ['3D Websites', '3D websites', 'cube'],
  ];
  const featured = [
    'srv-3d-luminex', 'srv-inventory-system', 'srv-business-website',
    'srv-restaurant-system', 'srv-3d-skyelite', 'srv-portfolio-website', 'srv-3d-orbit'
  ];
  const sortOptions = { featured: 'Featured', low: 'Lowest price', high: 'Highest price', fast: 'Fastest delivery' };
  const budgets = { 25000: 'Up to ₱25k', 35000: 'Up to ₱35k', 50000: 'Up to ₱50k', any: 'Any budget' };

  function readFavorites() {
    try {
      const list = JSON.parse(localStorage.getItem(storageKey));
      if (Array.isArray(list)) return list.filter(id => typeof id === 'string');
    } catch { /* Private browsing may block storage. */ }
    return [];
  }

  // Keep filters and the comparison tray intact through demos and service details.
  function useBrowse() {
    const [favorites, setFavorites] = useState(readFavorites);
    const [compared, setCompared] = useState([]);
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('All');
    const [sort, setSort] = useState('featured');
    const [budget, setBudget] = useState('any');
    const [expanded, setExpanded] = useState(false);
    useEffect(() => {
      const refresh = event => {
        if (event.key === storageKey || event.key === null) setFavorites(readFavorites());
      };
      window.addEventListener('storage', refresh);
      const syncHere = e => setFavorites(e.detail);
      window.addEventListener('lw-favorites', syncHere);
      return () => {
        window.removeEventListener('storage', refresh);
        window.removeEventListener('lw-favorites', syncHere);
      };
    }, []);
    function favorite(id) {
      const next = toggle(favorites, id);
      window.dispatchEvent(new CustomEvent('lw-favorites', { detail: next }));
      try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Keep in memory. */ }
    }
    function reset() {
      setQuery('');
      setCategory('All');
      setBudget('any');
      setSort('featured');
    }
    return { favorites, favorite, compared, setCompared, query, setQuery, category, setCategory,
      sort, setSort, budget, setBudget, expanded, setExpanded, reset };
  }

  function Dialog({ title, close, children, className = '' }) {
    const ref = useRef(null);
    useEffect(() => {
      const dialog = ref.current;
      dialog.showModal();
      return () => dialog.close();
    }, []);
    return h('dialog', {
      ref, className: 'lw-dialog ' + className, 'aria-label': title, onCancel: close,
      onClick: e => { if (e.target === ref.current) close(); }
    }, h('div', null,
      h('header', null, h('h2', null, title), button('lw-square', close, icon('close', 21), { 'aria-label': 'Close' })),
      children));
  }

  function Search({ value, change, placeholder, shortcut = false }) {
    const ref = useRef(null);
    useEffect(() => {
      if (!shortcut) return;
      function focusSearch(e) {
        if (e.key !== '/' || e.ctrlKey || e.altKey || e.metaKey || e.target.isContentEditable ||
          e.target.closest('input,textarea,select') || document.querySelector('dialog[open], .lw-modal-open-bg')) return;
        e.preventDefault();
        ref.current.focus();
      }
      document.addEventListener('keydown', focusSearch);
      return () => document.removeEventListener('keydown', focusSearch);
    }, [shortcut]);
    return h('div', { className: 'lw-search' }, icon('search', 18),
      h('input', { type: 'search', ref, placeholder, 'aria-label': placeholder, value,
        'data-testid': shortcut ? 'customer-top-search' : 'design-search',
        onChange: e => change(e.target.value) }),
      value ? button('lw-clear', () => { change(''); ref.current.focus(); }, icon('close', 16),
        { 'aria-label': 'Clear search' }) : shortcut && h('kbd', null, '/'));
  }

  function picker(label, glyph, options, value, change) {
    return h('label', { className: 'lw-picker' }, icon(glyph, 16), options[value], icon('down', 14),
      h('select', { 'aria-label': label, value, onChange: e => change(e.target.value) },
        Object.entries(options).map(([key, text]) => h('option', { key, value: key }, text))));
  }

  const { Cover, Overview, summary, type } = createProductGallery(React, icon);
  function Preview({ service }) {
    return h(Cover, { service, fallback: h('div', { inert: true, 'aria-hidden': true },
      h(SystemPreview, { compact: true, service })) });
  }

  function DesignCard({ service: s, saved, selected, limit, edited, onFavorite, compare, preview, choose, details, inspect }) {
    const category = categories.find(c => c[0] === s.category);
    const testId = details ? 'service-card-' : s.is3DWebsite ? 'customer-3d-card-' : 'customer-srv-card-';
    return h('article', { className: 'lw-design', 'data-testid': testId + s.id },
      h('div', { className: 'lw-cover' },
        h(Preview, { service: s }),
        button('lw-open', details || preview, h('span', null, icon('upRight', 16), details ? 'View details' : 'Open demo'),
          { 'aria-label': (details ? 'View details for ' : 'Open demo of ') + s.name }),
        button('lw-heart', onFavorite, icon('favorites', 18, saved), { 'aria-pressed': saved,
          'aria-label': (saved ? 'Remove from favorites • ' : 'Add to favorites • ') + s.name }),
        edited && h('span', { className: 'lw-edited' }, icon('edit', 13), 'Edited')),
      h('div', { className: 'lw-design-body' },
        h('div', { className: 'lw-facts' },
          h('span', null, icon(category?.[2] || 'web', 15),
            type(s)),
          h('span', null, icon('clock', 14), s.timeline)),
        h('h3', null, button('', inspect, row(s.name, icon('upRight', 16)), { 'aria-label': 'View details for ' + s.name })),
        h('p', { className: 'lw-use' }, summary(s)),
        h('div', { className: 'lw-rate' }, h('span', null, 'From ', h('b', null, s.startingPrice)),
          button('lw-compare-toggle', compare, row(icon(selected ? 'check' : 'compare', 15), selected ? 'Added' : 'Compare'),
            { 'aria-label': 'Compare ' + s.name, 'aria-pressed': selected, disabled: limit, title: limit ? 'Remove a design from comparison first' : undefined })),
        h('div', { className: 'lw-actions' },
          button('lw-btn lw-dark', preview, row(icon('play', 14, true), 'Live demo'), { 'aria-haspopup': 'dialog' }),
          button('lw-btn', choose, row('Customize', icon('arrow', 16))))));
  }

  function Comparison({ items, close, choose, preview }) {
    return h(Dialog, { title: 'Compare designs', close },
      items.length === 3 && h('p', { className: 'lw-swipe' }, 'Swipe across to see all three designs.'),
      h('div', { className: 'lw-compare-table', style: { '--columns': items.length }, tabIndex: 0 },
        items.map(s => h('article', { key: s.id },
          h('div', { className: 'lw-cover' }, h(Preview, { service: s })),
          h('h3', null, s.name),
          h('small', null, 'Starting price'), h('b', null, s.startingPrice),
          h('small', null, 'Estimated delivery'), h('b', null, s.timeline),
          h('div', { className: 'lw-actions' },
            button('lw-btn', () => { close(); preview(s); }, 'Live demo'),
            button('lw-btn lw-dark', () => { close(); choose(s); }, 'Customize')),
          h('small', null, 'Overview'), h('p', null, summary(s)),
          h('small', null, 'Available modules'),
          h('ul', null, (s.modules || []).map((item, i) => h('li', { key: i }, icon('check', 15), item)))))));
  }

  function Explorer({ services, browse, tab, go, preview, choose, details, edits = {} }) {
    const [open, setOpen] = useState(false);
    const [inspected, inspect] = useState(null);
    const { query, setQuery, favorites, favorite, compared, setCompared, category, setCategory,
      budget, setBudget, sort, setSort, reset } = browse;
    const savedOnly = tab === 'favorites';
    const selected = compared.map(id => services.find(s => s.id === id)).filter(Boolean);
    const savedCount = services.filter(s => favorites.includes(s.id)).length;
    const search = query.trim().toLowerCase();
    const result = services.filter(s => {
      if (savedOnly && !favorites.includes(s.id)) return false;
      if (category === 'edited' ? !edits[s.id] : category !== 'All' && category !== s.category) return false;
      if (budget !== 'any' && s.priceValue > Number(budget)) return false;
      return !search || [s.name, s.category, type(s), summary(s), s.tagline, s.description, ...(s.modules || [])]
        .join(' ').toLowerCase().includes(search);
    });
    const rank = s => featured.includes(s.id) ? featured.indexOf(s.id) : featured.length;
    const weeks = s => parseInt(s.timeline, 10) || Infinity;
    result.sort({
      featured: (a, b) => rank(a) - rank(b), low: (a, b) => a.priceValue - b.priceValue,
      high: (a, b) => b.priceValue - a.priceValue, fast: (a, b) => weeks(a) - weeks(b)
    }[sort]);
    const filters = categories.filter(([id]) => id === 'All' || services.some(s => s.category === id));
    if (services.some(s => edits[s.id]) || category === 'edited') filters.push(['edited', 'Edited', 'edit']);
    const noFavorites = savedOnly && !savedCount;
    const heading = savedOnly ? 'Saved designs' : details ? 'Services' : 'Explore designs';
    const showSelection = details && !savedOnly && !search && category === 'All' && budget === 'any' && sort === 'featured' && result.length > 6;
    const limited = showSelection && !browse.expanded;
    const displayed = limited ? result.slice(0, 6) : result;
    const compare = id => setCompared(toggle(selected.map(s => s.id), id));
    return h('section', { className: 'lw-explorer', 'aria-label': heading },
      h('div', { className: 'lw-explorer-top' },
        h(details ? 'h2' : 'h1', null, heading,
          h('span', { 'aria-live': 'polite', 'aria-atomic': true }, result.length, h('span', { className: 'sr-only' }, ' designs'))),
        details && h('p', { className: 'vp-lead' }, savedOnly ? 'Your saved designs on this device.' :
          'Compare prices and delivery times, then try a demo.'),
        details && h(Search, { value: query, change: setQuery, placeholder: 'Search designs or features' }),
        !details && savedOnly && button('lw-link', () => go('browse'), row('Browse all', icon('arrow', 16)))),
      (!noFavorites || details) && h('div', { className: 'lw-tools' },
        h('div', { className: 'lw-filters', role: 'group', 'aria-label': 'Design category' },
          filters.map(([id, label, glyph]) => button('lw-filter', () => setCategory(id), row(icon(glyph, 16), id === 'All' ? 'All' : label),
            { key: id, 'aria-pressed': category === id, 'data-testid': 'catalog-filter-' + id.toLowerCase().replace(/[^a-z0-9]+/g, '-') }))),
        h('div', { className: 'lw-sorting' },
          details && button('lw-filter', () => go(savedOnly ? 'browse' : 'favorites'),
            row(icon('favorites', 16, savedOnly), 'Saved' + (savedCount ? ' (' + savedCount + ')' : '')), { 'aria-pressed': savedOnly }),
          picker('Maximum starting price', 'sliders', budgets, budget, setBudget),
          picker('Sort designs', 'sort', sortOptions, sort, setSort))),
      result.length ? h('div', { className: limited ? 'lw-design-grid cj-selection' : 'lw-design-grid' }, displayed.map(s => {
        const active = selected.some(x => x.id === s.id);
        return h(DesignCard, { key: s.id, service: s, saved: favorites.includes(s.id),
          edited: !!edits[s.id], selected: active, limit: !active && selected.length === 3,
          onFavorite: () => favorite(s.id), compare: () => compare(s.id),
          inspect: () => details ? details(s) : inspect(s),
          preview: () => preview(s), choose: () => choose(s), details: details && (() => details(s)) });
      })) : h('div', { className: 'lw-empty' }, icon(noFavorites ? 'favorites' : 'search', 28),
        h('h3', null, noFavorites ? 'No saved designs yet' : 'No matching designs'),
        h('p', null, noFavorites ? 'Tap the heart on a design to save it on this browser.' : 'Try a different search or remove your filters.'),
        button('lw-btn lw-dark', () => { reset(); if (noFavorites) go('browse'); }, noFavorites ? 'Browse designs' : 'Clear filters')),
      showSelection && button('lw-btn cj-more', () => {
        browse.setExpanded(!browse.expanded);
        if (browse.expanded) document.getElementById('services')?.scrollIntoView({ block: 'start' });
      }, row(browse.expanded ? 'Show fewer designs' : 'View all ' + result.length + ' designs',
        icon(browse.expanded ? 'minus' : 'plus', 18)), { 'aria-expanded': browse.expanded }),
      savedOnly && !!savedCount && h('p', { className: 'lw-footnote' }, 'Favorites are saved in this browser.'),
      !!selected.length && h('div', { className: 'lw-tray' },
        h('div', { className: 'lw-tray-list' }, selected.map(s =>
          button('lw-tray-item', () => compare(s.id), row(h('img', { src: s.posterUrl || s.thumbnail, alt: '' }), icon('close', 12)),
            { key: s.id, title: 'Remove ' + s.name, 'aria-label': 'Remove ' + s.name }))),
        h('span', { 'aria-live': 'polite' }, selected.length === 1 ? 'Pick 1 or 2 more' : selected.length + ' of 3 selected'),
        button('lw-btn lw-lime', () => setOpen(true), row(icon('compare', 16), 'Compare'), { disabled: selected.length < 2 }),
        button('lw-clear', () => setCompared([]), icon('close', 18), { 'aria-label': 'Clear comparison' })),
      inspected && h(Dialog, { title: 'Design details', className: 'pg-dialog', close: () => inspect(null) },
        h(Overview, {service: inspected, preview: () => { inspect(null); preview(inspected); },
          choose: () => { inspect(null); choose(inspected); } })),
      open && selected.length >= 2 && h(Comparison, { items: selected, close: () => setOpen(false), choose, preview }));
  }


  function ProjectHeading({ go }) {
    return h('div', { className: 'lw-project-heading' }, h('h1', null, 'My projects'),
      button('lw-btn lw-dark', () => go('browse'), row('Browse designs', icon('arrow', 16))));
  }

  function HomeLink({ onClick }) {
    return row(h('p', { className: 'lw-home-caption' }, 'Websites', h('i'), '3D experiences', h('i'), 'Business systems'),
      button('lw-home-link', onClick, row(h('span', null, 'Explore designs'), icon('down', 18))));
  }

  function StylePicker({ value, change, service }) {
    const choices = [
      ['Clean Light & Friendly', 'Clean light', 'light'],
      ['Modern Dark Studio', 'Dark studio', 'night'],
      ['Minimalist Editorial', 'Editorial', 'print'],
      ['Custom Brand Colors', 'Brand colors', 'brand']
    ];
    if (service.is3DWebsite) choices.unshift(['3D Interactive Motion', '3D motion', 'motion']);
    return h('fieldset', { className: 'lw-style-picker' },
      h('legend', null, 'Preferred visual style'),
      h('div', { className: 'lw-styles' }, choices.map(([name, label, theme]) =>
        button('lw-swatch', () => change(name),
          row(h('span', { className: 'lw-sample lw-sample-' + theme, 'aria-hidden': true },
            theme === 'motion' ? h('img', { src: service.posterUrl, alt: '' }) :
              row(h('b', null, 'Aa'), h('i'), h('em'))),
          h('span', null, label, value === name && icon('check', 15))),
          { key: theme, 'aria-pressed': value === name, title: name }))),
      value === 'Custom Brand Colors' && h('p', null, 'Add your brand colors or color codes in the notes.'));
  }

  return { useBrowse, Preview, Search, Explorer, Overview, Dialog, ProjectHeading, HomeLink, StylePicker, icon };
}
