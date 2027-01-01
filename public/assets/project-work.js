import { createProjectSamples } from './project-samples.js';

// Project covers use local photography and sample data. Custom catalog items keep their uploaded art.
const peso = amount => '₱' + Number(amount).toLocaleString('en-PH');
const ceiling = 50000;
const categories = ['Web Systems', 'Business Websites', 'Mobile Apps', 'UI Templates'];
const stories = {
  'burgerbites-system': ['BurgerBites', 'Double bacon\nburger', '₱289', 'burger_bacon', 'grill'],
  'portfolio-website': ['Lambo Web®', 'Selected\nwork.', 'Design & development', 'portfolio_desk', 'folio'],
  'skyline-realty-website': ['Skyline Realty', 'The Park\nResidences', 'Makati City, Philippines', 'booking_2', 'skyline'],
  'nexora-agency-website': ['Nexora', 'Business\nconsulting', 'Strategy & operations', 'corporate_building', 'office']
};
const dashboards = {
  'hito-house-system': ['Hito House', 'Pond inventory', 'Total stock', '14,250 kg', 'Pond stock', ['Pond A', '6,200 kg'], ['Pond B', '4,850 kg'], ['Pond C', '3,200 kg']],
  'pacific-net-portal': ['Pacific.net', 'My subscription', 'Monthly bill', '₱1,599', 'Fiber 300', ['Download', '300 Mbps'], ['Upload', '150 Mbps'], ['Usage', '124 GB']],
  'admin-dashboard-ui': ['Admin', 'Analytics', 'Total revenue', '₱82,540', 'Channels', ['Website', '62%'], ['Mobile', '25%'], ['Direct', '13%']],
  'smartpos-retail-erp': ['SmartPOS', 'Store overview', 'Today’s sales', '₱18,750', 'Stock alerts', ['Coffee beans', '3 left'], ['Oat milk', '5 left'], ['Paper cups', '8 left']],
  'medicare-clinic-ehr': ['MediCare', 'Appointments', 'This week', '146 visits', 'Today’s queue', ['09:30', 'Checkup'], ['10:00', 'Follow-up'], ['10:30', 'Consultation']],
  'fintech-saas-ui-kit': ['FinTech', 'Portfolio', 'Available balance', '₱63,418', 'Allocation', ['Savings', '50%'], ['Stocks', '35%'], ['Cash', '15%']]
};
const screens = {
  'burgerbites-mobile': ['BurgerBites', 'Brioche burger', 'burger_classic', '₱249'],
  'swiftdrop-courier-app': ['SwiftDrop', 'Margherita', 'pizza_margherita', '₱349']
};
const isOriginal = p => !p.isCustomAdmin && !p.linkedServiceId &&
  [stories, dashboards, screens].some(group => Object.hasOwn(group, p.id));

export function createProjectWork(React, icon) {
  const { createElement: h, useState, useRef } = React;
  const box = (className, ...children) => h('div', { className }, ...children);
  const button = (className, onClick, content, attrs) => h('button', { type: 'button', className, onClick, ...attrs }, content);
  const photo = (file, eager) => h('img', { src: '/assets/photos/' + file + '.jpg',
    alt: '', width: 800, height: 600, loading: eager ? 'eager' : 'lazy', decoding: 'async' });

  const samples = createProjectSamples(React, { box, button, icon, peso, photo });

  function Dashboard({ id }) {
    const [brand, title, label, value, heading, ...rows] = dashboards[id];
    const fish = h('svg', { viewBox: '0 0 36 24', fill: 'currentColor' },
      h('path', { d: 'M1 3l10 6C18 0 29 4 35 12 29 20 18 24 11 15L1 21l3-9zM28 10a2 2 0 1 0-4 0 2 2 0 0 0 4 0', fillRule: 'evenodd' }));
    const path = id === 'pacific-net-portal' ? 'M0 66 23 41 42 60 62 51 85 62 104 19 123 28 146 14 165 43 180 31 202 36 219 23 240 9' :
      'M0 69 20 56 40 59 60 39 80 45 100 32 120 40 140 29 160 13 180 23 200 18 220 20 240 5';
    const chart = h('svg', { viewBox: '0 0 240 85', preserveAspectRatio: 'none' },
      h('path', { d: 'M0 10H240M0 44H240M0 78H240', stroke: 'currentColor', opacity: .16, strokeDasharray: '3 3' }),
      h('path', { d: path + 'V85H0Z', fill: 'currentColor', opacity: .12 }),
      h('path', { d: path, fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinejoin: 'round' }));
    return box('pw-board',
      box('pw-board-head', h('b', null, id === 'hito-house-system' ? fish : icon('chart'), brand), h('span', null, title)),
      box('pw-board-body', box('pw-plot', label, h('strong', null, value),
        ['admin-dashboard-ui', 'medicare-clinic-ehr', 'smartpos-retail-erp'].includes(id)
          ? box('pw-bars', ...[40,67,48,71,40,90,58,43,76,88,59,100].map((v,i) => h('i', { key:i, style: { height: v + '%' } }))) : chart,
        box('pw-axis', h('span', null, 'Mon'), h('span', null, 'Wed'), h('span', null, 'Fri'), h('span', null, 'Sun'))),
      box('pw-rows', h('strong', null, heading), ...rows.map(([k,v]) =>
        h('div', { key:k }, h('span', null, k), h('b', null, v))))));
  }

  function Cover({ project: p, eager = false, compact = false }) {
    const [failed, setFailed] = useState(false);
    const id = isOriginal(p) ? p.id : '';
    let art;
    if (stories[id]) {
      const [brand, title, note, file, theme] = stories[id];
      art = box('pw-story pw-' + theme, photo(file, eager),
        box('pw-copy', h('b', null, brand), h('strong', null, compact && theme === 'grill' ? 'Double\nbacon burger' : title), h('span', null, note)));
    } else if (screens[id]) {
      const [brand, food, file, cost] = screens[id];
      art = box('pw-app', box('pw-phone', h('b', null, brand), photo(file, eager),
        h('strong', null, food), h('span', null, cost)),
        box('pw-phone', h('b', null, 'Your order'), h('strong', null, 'On the way'),
          h('span', null, 'Arriving in 8 min'), box('pw-route', icon('orders', 32)), h('b', null, 'Track order')));
    } else if (dashboards[id]) {
      art = h(Dashboard, { id });
    } else {
      art = p.col2Img && !failed ? h('img', { src: p.col2Img, width: 1024, height: 576, alt: '',
        loading: eager ? 'eager' : 'lazy', onError: () => setFailed(true) }) : h('strong', null, p.name);
    }
    return h('div', { className: 'pw-art', 'data-project': id, 'aria-hidden': true }, art);
  }

  function Save({ project, active, onSave, showText }) {
    return button('pw-save', () => onSave(project),
      h(React.Fragment, null, icon('favorites', 19, active), showText && h('span', null, active ? 'Saved' : 'Save')),
      { 'aria-pressed': active, 'aria-label': (active ? 'Remove from saved ' : 'Save ') + project.name, title: active ? 'Remove from saved' : 'Save project' });
  }

  function Index({ projects, favorites = {}, onToggleFavorite, onSelectProject, onContact }) {
    const [compact, setCompact] = useState(() => {
      try { return localStorage.getItem('lw-project-view') === 'list'; } catch { return false; }
    });
    function changeView(value) {
      setCompact(value);
      try { localStorage.setItem('lw-project-view', value ? 'list' : 'grid'); } catch { /* Private browsing */ }
    }
    const displayOption = (isList, label, path) =>
      button('', () => changeView(isList),
        h('svg', { width:18, height:18, viewBox:'0 0 24 24', 'aria-hidden':true, fill:'none', stroke:'currentColor',
          strokeWidth:1.8, strokeLinejoin:'round', strokeLinecap:'round' }, h('path', { d:path })),
        { 'aria-label':label, title:label, 'aria-pressed':compact === isList });
    const [category, setCategory] = useState('');
    const [query, setQuery] = useState('');
    const [budget, setBudget] = useState(ceiling);
    const [expanded, setExpanded] = useState(false);
    const [sort, setSort] = useState('featured');
    const [saved, setSaved] = useState(false);
    const budgetButton = useRef(null);
    const search = useRef(null);
    const term = query.trim().toLowerCase();
    const limited = budget < ceiling;
    const savedCount = projects.filter(p => favorites[p.id]).length;
    const types = [...new Set([...categories, ...projects.map(p => p.filterCategory).filter(Boolean)])];
    const results = projects.filter(p => (!category || p.filterCategory === category) &&
      (!limited || p.price <= budget) && (!saved || favorites[p.id]) &&
      [p.name,p.category,p.filterCategory,p.shortDescription,...(p.deliverables || [])].join(' ').toLowerCase().includes(term));
    if (sort !== 'featured') results.sort((a,b) => sort === 'asc' ? a.price - b.price : b.price - a.price);
    function reset() {
      setCategory(''); setQuery(''); setBudget(ceiling); setExpanded(false); setSaved(false); setSort('featured');
      search.current.focus();
    }
    const budgetLabel = limited ? peso(budget) : 'Any price';
    return h('main', { className: 'pw-index' },
      box('pw-heading',
        h('h1', null, 'Projects', h('span', { 'aria-live': 'polite', 'aria-atomic': true },
          results.length, h('span', { className: 'pw-hidden' }, ' matching projects'))),
        h('div', { className:'pw-layout', role:'group', 'aria-label':'Project layout' },
          displayOption(false, 'Gallery view', 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'),
          displayOption(true, 'List view', 'M4 5h2m4 0h10M4 12h2m4 0h10M4 19h2m4 0h10')),
        h('label', { className: 'pw-search' }, icon('search', 18),
          h('input', { type: 'search', ref: search, name: 'project-search', placeholder: 'Search projects…',
            'aria-label': 'Search projects', value: query, onChange: e => setQuery(e.target.value) })),
        button('pw-saved', () => setSaved(!saved), h(React.Fragment, null, icon('favorites', 17, saved),
          'Saved' + (savedCount ? ' (' + savedCount + ')' : '')), { 'aria-pressed': saved })),
      box('pw-tools',
        h('div', { className: 'pw-types', role: 'group', 'aria-label': 'Project type' },
          ['', ...types].map(type => button('pw-type', () => setCategory(type), type || 'All projects',
            { key: type, 'aria-pressed': type === category }))),
        h('label', { className: 'pw-picker pw-mobile-type' },
          h('select', { 'aria-label': 'Project type', value: category, onChange: e => setCategory(e.target.value) },
            ['', ...types].map(type => h('option', { key: type, value: type }, type || 'All projects'))), icon('down', 15)),
        button('pw-budget', () => setExpanded(!expanded), h(React.Fragment, null, icon('sliders', 16),
          limited ? '≤ ' + budgetLabel : 'Budget'), { ref: budgetButton, 'aria-expanded': expanded, 'aria-controls': 'pw-limit' }),
        h('label', { className: 'pw-picker pw-sort' }, icon('sort', 17),
          h('select', { name: 'project-order', 'aria-label': 'Sort projects', value: sort, onChange: e => setSort(e.target.value) },
            h('option', { value: 'featured' }, 'Featured'), h('option', { value: 'asc' }, 'Price ↑'), h('option', { value: 'desc' }, 'Price ↓')), icon('down', 15))),
      h('div', { id: 'pw-limit', hidden: !expanded, onKeyDown: e => {
        if (e.key === 'Escape') { setExpanded(false); budgetButton.current.focus(); }
      } }, h('label', { htmlFor: 'pw-range' }, 'Max budget'), h('input', { type: 'range', min: 3500, max: ceiling,
        step: 500, id: 'pw-range', value: budget, 'aria-valuetext': budgetLabel, onChange: e => setBudget(+e.target.value) }),
        h('output', { htmlFor: 'pw-range' }, budgetLabel), button('pw-reset', () => setBudget(ceiling), 'Reset')),
      results.length ? box(compact ? 'pw-grid pw-list' : 'pw-grid', ...results.map((p, i) =>
        h('article', { key: p.id, 'data-testid': 'project-card-' + p.id },
          h(Cover, { project:p, eager:i < (compact ? 6 : 2) }),
          box('pw-caption', h('h2', null, button('pw-open pw-details', () => onSelectProject(p),
            h(React.Fragment, null, p.name, icon('upRight', 17)), { 'aria-label': 'View details of ' + p.name, 'aria-haspopup':'dialog' })),
            h('b', null, p.priceFormatted || peso(p.price)),
            h(Save, { project:p, onSave:onToggleFavorite, active: !!favorites[p.id] })),
          box('pw-meta', h('p', null, p.shortDescription),
            button('pw-launch', () => onSelectProject(p, true), h(React.Fragment, null, icon('play', 13, true), 'Try demo'),
              { 'aria-label': 'Try demo of ' + p.name, 'aria-haspopup': 'dialog' }))) ))
        : box('pw-empty', h('h2', null, saved && !savedCount ? 'No saved projects yet' : 'No matching projects'),
          h('p', null, saved && !savedCount ? 'Select the heart beside a project to save it here.' : 'Try a different search, category or budget.'),
          button('pw-primary', reset, 'View all projects')),
      onContact && box('pw-help',
        box('', h('h2', null, 'Need something different?'), h('p', null, 'Tell us what your customers or team need to do.')),
        button('pw-primary', onContact, h(React.Fragment, null, 'Ask the studio', icon('upRight', 17)), { 'aria-haspopup':'dialog' })));
  }

  // Give the stock listings their own example screens instead of unrelated external images.
  const details = {
    'burgerbites-system': [
      ['Kitchen queue', 'Order • Items • Status', 'A104 • 2 Bacon burgers • Ready', 'A105 • Fries & brioche • Preparing', 'A106 • Double bacon • New'],
      ['Menu inventory', 'Item • Stock • Price', 'Brioche burger • 24 • ₱249', 'Double bacon • 15 • ₱289', 'Crispy fries • 42 • ₱129']],
    'hito-house-system': [
      ['Feeding schedule', 'Pond • Time • Feed', 'Pond A • 7:00 AM • 22 kg', 'Pond B • 8:00 AM • 18 kg', 'Pond C • 9:00 AM • 12 kg'],
      ['Sales ledger', 'Buyer • Harvest • Total', 'Market stall • 25 kg • ₱3,500', 'Restaurant • 18 kg • ₱2,520', 'Wholesale • 90 kg • ₱11,700']],
    'pacific-net-portal': [
      ['Billing history', 'Invoice • Amount • Status', 'March • ₱1,599 • Due', 'February • ₱1,599 • Paid', 'January • ₱1,599 • Paid'],
      ['Support tickets', 'Issue • Reference • Status', 'Line check • #085 • Scheduled', 'New router • #072 • Resolved', 'Relocation • #061 • Closed']],
    'portfolio-website': [
      ['Selected work', 'Client • Scope • Year', 'Studio North • Identity • 2026', 'Forma • Website • 2025', 'Paper • Print • 2024'],
      ['Project inquiries', 'Project • Timing • Status', 'Brand refresh • July • New', 'Online shop • June • Replied', 'Press kit • June • Booked']],
    'admin-dashboard-ui': [
      ['Revenue by region', 'Location • Sales • Orders', 'Makati • ₱42,540 • 96', 'Cebu • ₱25,000 • 53', 'Davao • ₱15,000 • 31'],
      ['Team permissions', 'Role • Access • Members', 'Owner • Full • 1', 'Editor • Content • 4', 'Viewer • Read only • 12']],
    'smartpos-retail-erp': [
      ['Warehouse stock', 'Item • On hand • Reorder at', 'Coffee beans • 3 • 10', 'Oat milk • 5 • 12', 'Paper cups • 8 • 40'],
      ['Branch sales', 'Branch • Orders • Revenue', 'BGC • 54 • ₱9,500', 'Makati • 33 • ₱6,000', 'Ortigas • 18 • ₱3,250']],
    'medicare-clinic-ehr': [
      ['Clinic queue', 'Visit • Time • Status', 'A01 • 9:30 AM • In session', 'A02 • 10:00 AM • Waiting', 'A03 • 10:30 AM • Booked'],
      ['Supply room', 'Supply • Quantity • Unit', 'Dressings • 82 • Packs', 'Gloves • 14 • Boxes', 'Masks • 16 • Boxes']],
    'nexora-agency-website': [
      ['Services', 'Practice • Team • Location', 'Strategy • Consulting • Manila', 'Operations • Planning • Cebu', 'Technology • Engineering • Remote'],
      ['Leads', 'Inquiry • Source • Status', 'Systems audit • Website • New', 'Roadmap • Referral • Booked', 'Training • Website • Replied']],
    'skyline-realty-website': [
      ['Available units', 'Type • Area • Price', 'Studio • 28 sqm • ₱3.2M', '1 bedroom • 45 sqm • ₱5.8M', '2 bedrooms • 76 sqm • ₱8.6M'],
      ['Viewing schedule', 'Day • Time • Unit', 'Tuesday • 9:30 AM • 16B', 'Thursday • 2:00 PM • 14C', 'Saturday • 4:00 PM • 5A']],
    'fintech-saas-ui-kit': [
      ['My accounts', 'Account • Type • Status', 'Everyday • Debit • Active', 'Business • Credit • Locked', 'Savings • Deposit • Active'],
      ['Transactions', 'Merchant • Account • Amount', 'Coffee shop • Debit • −₱150', 'Transfer • Savings • +₱2,000', 'Groceries • Debit • −₱890']]
  };
  function Example({ data: [title, ...rows], project }) {
    return box('pw-example', box('pw-sheet', h('span', null, project.name), h('strong', null, title),
      ...rows.map(row => box('pw-record', ...row.split(' • ').map(val => h('span', null, val))))));
  }

  function Slides({ project, phones }) {
    const [index, setIndex] = useState(0);
    const [broken, setBroken] = useState(false);
    let items;
    if (phones) {
      const phone = ([name, node]) => h('figure', { key: name }, box('pw-phone-frame', node), h('figcaption', null, name));
      items = [['All screens', box('pw-phones', ...phones.map(phone))],
        ...phones.map(entry => [entry[0], box('pw-phones pw-single', phone(entry))])];
    } else if (isOriginal(project)) {
      items = [['Overview', h(Cover, { project, eager: true })],
        ...(details[project.id] || []).map(data => [data[0], h(Example, { data, project })])];
    } else {
      const images = [...new Set([project.col2Img,project.col1Img1,project.col1Img2].filter(Boolean))];
      items = images.map((src,i) => {
        const label = project.galleryLabels?.[i] || 'View ' + (i + 1);
        return [label, broken ? h(Cover, { project }) : h('img', { src, alt: label, onError: () => setBroken(true) })];
      });
      if (!items.length) items.push(['Overview', h(Cover, { project })]);
    }
    function select(i) { setBroken(false); setIndex((i + items.length) % items.length); }
    const [label, view] = items[index] || items[0];
    return box('pw-slides',
      h('div', { className:'pw-stage', role:phones ? 'group' : 'img', 'aria-label': project.name + ' — ' + label }, view),
      items.length > 1 && h('div', { className:'pw-controls', role:'group', 'aria-label':'Preview screens' },
        button('pw-step', () => select(index-1), icon('back'), { 'aria-label':'Previous screen' }),
        h('div', { className:'pw-screens' }, items.map(([name],i) =>
          button('', () => select(i), name, { key:i, 'aria-pressed':index === i }))),
        h('label', { className: 'pw-picker' },
          h('select', { value:index, 'aria-label':'Choose a screen', onChange: e => select(+e.target.value) },
            items.map(([name],i) => h('option', { key:i, value:i }, (i+1) + ' / ' + items.length + '　' + name))), icon('down', 16)),
        button('pw-step', () => select(index+1), icon('arrow'), { 'aria-label':'Next screen' }),
        h('span', { className:'pw-hidden', 'aria-live':'polite' }, label)));
  }

  function Viewer({ project, onAsk, startLive = false, onClose, onPlaceLiveOrder, isFavorite, onToggleFavorite, phones, children }) {
    const Sample = isOriginal(project) && samples[project.id];
    const [live, setLive] = useState(startLive);
    const [version, setVersion] = useState(0);
    const ref = useRef(null);
    React.useLayoutEffect(() => {
      const dialog = ref.current;
      dialog.showModal();
      dialog.querySelector('.pw-close')?.focus({ preventScroll:true });
      return () => dialog.close();
    }, []);
    React.useLayoutEffect(() => {
      if (ref.current) ref.current.scrollTop = 0;
    }, [live]);
    return h('dialog', { ref, className:'pw-viewer', 'aria-labelledby':'pw-title',
      onCancel:onClose, onClick:e => { if (e.target === e.currentTarget) onClose(); } },
      box('pw-inside',
        h('header', null,
          h('h2', { id:'pw-title' }, project.name),
          onToggleFavorite && h(Save, { active:!!isFavorite, onSave:onToggleFavorite, project, showText:true }),
          button('pw-close', onClose, icon('close', 21), { 'aria-label':'Close project', autoFocus:true })),
        box('pw-tabs',
          button('pw-type', () => setLive(false), 'Preview', { 'aria-pressed':!live }),
          button('pw-type', () => setLive(true), h(React.Fragment, null, icon('play', 15), 'Live demo'), { 'aria-pressed':live }),
          live && h('span', { className:'pw-practice' }, 'Practice only. No real payments.'),
          live && button('pw-restart', () => setVersion(v => v + 1),
            h(React.Fragment, null, icon('restart', 16), h('span', null, 'Restart')), { 'aria-label': 'Restart demo' })),
        live ? h('div', { className: 'pw-live', key: version }, Sample ? h(Sample) : children) : box('pw-info',
          h(Slides, { project, phones }),
          box('pw-summary',
            h('h3', null, 'About this project'),
            h('p', null, project.summary || project.shortDescription),
            !!project.deliverables?.length && h('h3', null, 'What’s included'),
            h('ul', null, (project.deliverables || []).map(item => h('li', { key:item }, icon('check', 16), item))))),
        h('footer', null, box('pw-cost', h('small', null, 'Project price'),
          h('strong', null, project.priceFormatted || peso(project.price))),
          onAsk && button('pw-ask', onAsk, 'Ask the studio'),
          onPlaceLiveOrder && button('pw-primary', () => onPlaceLiveOrder(project),
            h(React.Fragment, null, 'Order project', icon('arrow', 17))))));
  }
  return { Index, Viewer, Cover };
}
