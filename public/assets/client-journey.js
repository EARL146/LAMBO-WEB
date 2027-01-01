// Landing and client views share the live catalog, account state and project artwork.
export function createClientJourney(React, Studio, Work) {
  const { createElement: h, useState, useEffect } = React;
  const { icon, Dialog, Search } = Studio;
  const box = (className, ...children) => h('div', { className }, ...children);
  const group = (...children) => h(React.Fragment, null, ...children);
  const action = (className, onClick, content, attrs) =>
    h('button', { type: 'button', className, onClick, ...attrs }, content);
  const brand = () => group(h('img', { src: '/logo.png', alt: '', width: 48, height: 46 }),
    h('span', null, 'LAMBO WEB®'));
  const arrow = (label, glyph = 'arrow') => group(label, icon(glyph, 18));
  const compact = (desktop, mobile) => group(h('span', { className: 'cj-wide' }, desktop),
    h('span', { className: 'cj-small' }, mobile));
  const price = value => typeof value === 'number' ? '₱' + value.toLocaleString('en-PH') : value;

  function SiteMenu({ close, onDemo, onContact }) {
    const item = (href, label) => h('a', { href, onClick: close }, arrow(label, 'upRight'));
    return h(Dialog, { title: 'Menu', className: 'cj-site-menu', close },
      h('nav', { 'aria-label': 'Main navigation' },
        item('#home', 'Home'), item('#projects', 'Projects'),
        item('#showcase', '3D showcase'), item('#services', 'Services'),
        item('#studio', 'About Lambo Web'), item('#questions', 'FAQs'),
        action('', () => { close(); onDemo(); }, arrow('Try a demo', 'play')),
        action('', () => { close(); onContact(); }, arrow('Contact'))));
  }

  // Only load the selected poster. The interactive preview runs in the service demo dialog.
  function Showcase({ services, preview }) {
    const collection = services.filter(item => item.is3DWebsite && item.posterUrl)
      .sort((a, b) => Number(b.id === 'srv-3d-skyelite') - Number(a.id === 'srv-3d-skyelite'));
    const [chosen, select] = useState(null);
    const active = collection.find(item => item.id === chosen) || collection[0];
    if (!active) return null;
    const index = collection.indexOf(active);
    const shift = by => select(collection[(index + by + collection.length) % collection.length].id);
    const number = i => String(i + 1).padStart(2, '0');
    return h('section', { id: 'showcase', className: 'cj-motion', 'aria-labelledby': 'cj-motion-title' },
      box('cj-wrap',
        h('header', null,
          h('h2', { id: 'cj-motion-title' }, '3D website showcase'),
          box('cj-switch',
            h('span', null, number(index), ' / ', number(collection.length - 1)),
            action('cj-icon', () => shift(-1), icon('back', 21), { 'aria-label': 'Previous 3D website' }),
            action('cj-icon', () => shift(1), icon('arrow', 21), { 'aria-label': 'Next 3D website' }))),
        box('cj-reel',
          h('div', { className: 'cj-screen', 'aria-live': 'polite' },
            action('cj-poster', () => preview(active),
              h('img', { src: active.posterUrl, alt: '', loading: 'lazy', width: 960, height: 540 }),
              { 'aria-label': 'Open ' + active.name + ' demo', 'aria-haspopup': 'dialog' }),
            box('cj-caption', h('h3', null, active.name),
              action('cj-link', () => preview(active), arrow('Live demo', 'play'), { 'aria-haspopup': 'dialog' }))),
          h('div', { className: 'cj-playlist', role: 'group', 'aria-label': 'Choose a website' },
            ...collection.map((item, i) => action('', () => select(item.id),
              group(h('span', null, number(i)), item.name, icon('arrow', 18)),
              { key: item.id, 'aria-pressed': item.id === active.id }))))));
  }

  const steps = [
    ['Pick a starting point', 'Try a demo and compare features, starting prices and timelines.'],
    ['Plan your build', 'Choose the features you need and send your requirements to the studio.'],
    ['Follow your project', 'Check payment status, milestones and messages in your dashboard.']
  ];
  const questions = [
    ['Can I try a system before ordering?', 'Yes. Open Live demo on a design to explore sample content. Actions inside the demo do not place an order or take a payment.'],
    ['What does the starting price cover?', 'Open a design to see its included features. Extra modules and integrations can change the total. Review your selections and price before submitting.'],
    ['Can you adapt a design to my business?', 'Select Customize to choose a design style, add modules and describe your workflow. For a custom build, send the studio a short brief.'],
    ['How long will my project take?', 'Each service shows an estimated timeline. The studio confirms your delivery date in Messages once the scope is agreed.'],
    ['Where can I find my receipts?', 'Open Invoices in your client dashboard. Choose a payment and select Receipt.']
  ];

  function AboutStudio({ onContact }) {
    return group(
      h('section', { id: 'studio', className: 'cj-story', 'aria-labelledby': 'cj-studio-title' },
        box('cj-wrap',
          box('cj-intro',
            box('cj-lede',
              h('h2', { id: 'cj-studio-title' }, 'About Lambo Web'),
              h('a', { href: '#about', className: 'cj-link' }, arrow('Meet the studio', 'upRight'))),
            h('p', null, 'We build websites and the tools behind them. ',
              h('span', null, 'Your customers can book online while your team manages schedules, orders and stock.'))),
          h('h3', null, 'How it works'),
          h('ol', null, ...steps.map(([title, detail], i) => h('li', { key: title },
            h('span', null, '0' + (i + 1)), h('h4', null, title), h('p', null, detail)))))),
      h('section', { id: 'questions', className: 'cj-questions', 'aria-labelledby': 'cj-answers-title' },
        box('cj-wrap',
          box('cj-lede', h('h2', { id: 'cj-answers-title' }, 'Common questions'),
            action('cj-link', onContact, arrow('Ask the studio', 'upRight'))),
          box('cj-answers', ...questions.map(([question, answer]) =>
            h('details', { key: question }, h('summary', null, question, icon('plus', 21)), h('p', null, answer)))))));
  }

  function Home({ signedIn, projects: getProjects, onProject, onDashboard, onContact, syncEvent, children }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [, refresh] = React.useReducer(n => n + 1, 0);
    useEffect(() => {
      window.addEventListener(syncEvent, refresh);
      window.addEventListener('storage', refresh);
      return () => {
        window.removeEventListener(syncEvent, refresh);
        window.removeEventListener('storage', refresh);
      };
    }, [syncEvent]);
    const projects = getProjects();
    const picks = projects.filter(p => p.featured);
    const featured = [...picks, ...projects.filter(p => !p.featured)].slice(0, 2);
    const demo = projects.find(p => p.id === 'burgerbites-system') || featured[0];
    const onDemo = () => demo ? onProject(demo, true) : location.assign('#services');
    return h('div', { id: 'home', className: 'cj-home' },
      h('section', { className: 'cj-hero', 'aria-labelledby': 'cj-pitch' },
        box('cj-wrap',
          h('header', { className: 'cj-top' },
            h('a', { href: '#home', className: 'cj-brand', 'aria-label': 'Lambo Web home' }, brand()),
            h('nav', { 'aria-label': 'Main' },
              h('a', { href: '#home', 'aria-current': 'page' }, 'Home'),
              h('a', { href: '#services' }, 'Services'),
              action('', onDemo, 'Demo'),
              h('a', { href: '#projects' }, 'Projects'),
              action('', onContact, 'Contact')),
            action('cj-enter', onDashboard, arrow(signedIn ? compact('Client dashboard', 'Dashboard') : 'Log in', 'upRight'),
              { 'data-testid': 'client-dashboard' }),
            action('cj-icon cj-site-toggle', () => setMenuOpen(true), icon('menu', 22),
              { 'aria-label': 'Open menu', 'aria-expanded': menuOpen }),
            menuOpen && h(SiteMenu, { close: () => setMenuOpen(false), onDemo, onContact })),
          h('img', { className: 'cj-mascot', src: '/assets/photos/studio-orbit.webp',
            alt: '', width: 1935, height: 812, fetchPriority: 'high' }),
          box('cj-copy',
            h('h1', { id: 'cj-pitch' }, 'Websites &', h('span', null, 'business systems.')),
            h('p', null, compact(
              'Explore working demos, compare prices and choose a starting point for your business.',
              'Explore working demos and compare prices for your next project.')),
            box('cj-actions',
              h('a', { href: '#projects', className: 'cj-btn cj-accent' }, arrow('Browse projects')),
              action('cj-demo', onDemo, arrow(compact('Try a live demo', 'Try a demo'), 'play')))))),
      h('section', { className: 'cj-featured cj-wrap', 'aria-labelledby': 'cj-featured-title' },
        h('header', null, h('h2', { id: 'cj-featured-title' }, 'Featured projects'),
          h('a', { className: 'cj-link', href: '#projects' }, arrow('View all'))),
        box('cj-list', ...featured.map(p =>
          action('cj-feature', () => onProject(p),
            group(h(Work.Cover, { project: p, eager: true, compact: true }),
              h('span', { className: 'cj-facts' }, h('strong', null, p.name),
                h('span', null, p.priceFormatted || price(p.price))), icon('upRight', 20)),
            { key: p.id, 'aria-label': 'Preview ' + p.name }))),
        !featured.length && h('a', { href: '#services', className: 'cj-link' }, arrow('Explore services'))),
      children,
      h(AboutStudio, { onContact }));
  }

  const menu = [
    ['dashboard', 'Dashboard'], ['projects', 'My projects'], ['orders', 'Orders'],
    ['invoices', 'Invoices'], ['messages', 'Messages'], ['favorites', 'Saved']
  ];

  function Sidebar({ active, go, back, logout, profile, counts, mobile, onAlerts }) {
    const [expanded, expand] = useState(false);
    const rail = React.useRef(null);
    useEffect(() => {
      if (expanded && rail.current) rail.current.scrollTop = rail.current.scrollHeight;
    }, [expanded]);
    useEffect(() => { expand(false); }, [active]);
    const name = profile.fullName || 'Client';
    return h('nav', { className: 'cj-nav', ref: rail, 'aria-label': 'Client workspace' },
      !mobile && action('cj-brand', back, brand(), { 'aria-label': 'Back to Lambo Web home' }),
      box('cj-links', ...menu.map(([id, label]) =>
        action('cj-nav-item', () => go(id), group(icon(id, 20), label,
          id === 'messages' && counts.messages > 0 && h('small', null, counts.messages)),
          { key: id, 'data-testid': 'sidebar-tab-' + id, 'aria-current': active === id ? 'page' : undefined }))),
      action('cj-btn cj-accent', () => go('browse'), arrow('Browse projects'),
        { 'data-testid': 'sidebar-tab-browse', 'aria-current': active === 'browse' ? 'page' : undefined }),
      mobile && action('cj-nav-item', onAlerts, group(icon('bell', 19), 'Notifications')),
      box('cj-account',
        mobile ? box('cj-identity', h('strong', null, name), h('span', null, 'Client account')) :
          action('cj-identity', () => expand(!expanded), group(h('strong', null, name), h('span', null, 'Client account'), icon('down', 17)),
            { 'aria-expanded': expanded, 'aria-label': 'Account menu for ' + name }),
        (mobile || expanded) && box('cj-account-actions',
          action('cj-nav-item', () => go('profile'), group(icon('people'), 'My profile'), { 'data-testid': 'header-profile-btn' }),
          action('cj-nav-item', () => go('settings'), group(icon('settings'), 'Settings'), { 'data-testid': 'sidebar-tab-settings' }),
          action('cj-nav-item', back, group(icon('back'), 'Back to website')),
          action('cj-nav-item', logout, group(icon('logout'), 'Sign out')))));
  }

  function Alerts({ notifications, mark, go, close }) {
    return h(Dialog, { title: 'Notifications', close, className: 'cj-alerts' },
      box('cj-alert-list',
        notifications.some(n => n.unread) && action('cj-link', () => mark(), 'Mark all read'),
        ...notifications.map(n => action(n.unread ? 'cj-unread' : '', () => {
          mark(n.id); close(); go(n.tab);
        }, group(h('strong', null, n.title), h('span', null, n.body)), { key: n.id })),
        !notifications.length && h('p', null, 'No notifications yet.')));
  }

  function Toolbar(props) {
    const { active, go, back, query, search, notifications } = props;
    const [panel, setPanel] = useState('');
    const close = () => setPanel('');
    const unread = notifications.filter(n => n.unread).length;
    const target = ['orders', 'invoices'].includes(active) ? active : 'designs';
    const searchable = ['orders', 'invoices', 'favorites', 'browse'].includes(active);
    return group(
      h('nav', { className:'cj-shortcuts', 'aria-label':'Quick navigation' },
        ...[['dashboard','Home'], ['projects','Projects'], ['orders','Orders'], ['messages','Messages']].map(([id,label]) =>
          action('', () => go(id), group(icon(id,20), label), { key:id, 'aria-current':active === id ? 'page' : undefined }))),
      h('header', { className: 'cj-mobilebar' },
        action('cj-brand', back, brand(), { 'aria-label': 'Back to Lambo Web home' }),
        action('cj-icon', () => go('favorites'), icon('favorites', 21), { 'aria-label': 'Saved designs' }),
        action('cj-icon', () => setPanel('menu'), icon('menu', 23), { 'aria-label': 'Open navigation',
          'data-testid': 'header-three-dots-btn', 'aria-expanded': panel === 'menu' })),
      h('header', { className: 'cj-toolbar' },
        active === 'dashboard'
          ? box('cj-title', h('h1', null, 'Dashboard'), h('p', null, 'Welcome back, ', (props.profile.fullName || 'there').trim().split(/\s+/)[0], '.'))
          : searchable && h(Search, { value: query, change: search,
              placeholder: 'Search ' + target, shortcut: true }),
        action('cj-icon cj-bell', () => setPanel('alerts'), group(icon('bell', 24), unread > 0 && h('i')),
          { 'aria-label': 'Notifications, ' + unread + ' unread', 'data-testid': 'header-notifications-btn' })),
      panel === 'menu' && h(Dialog, { title: 'Menu', className: 'cj-menu', close },
        h(Sidebar, { ...props, mobile: true, onAlerts: () => setPanel('alerts'), go: id => { close(); go(id); } })),
      panel === 'alerts' && h(Alerts, { ...props, close }));
  }

  function OrderArt({ order, services, projects }) {
    const service = services.find(s => order.serviceId && s.id === order.serviceId) ||
      services.find(s => s.name === order.service);
    const project = projects.find(p => p.id === order.serviceId || p.name === order.service ||
      p.name === order.projectTitle || (service && p.linkedServiceId === service.id)) ||
      (service?.id === 'srv-restaurant-system' && projects.find(p => p.id === 'burgerbites-system'));
    if (project) return h(Work.Cover, { project, eager: true, compact: true });
    if (service) return h(Studio.Preview, { service });
    return box('cj-art-fallback', icon('projects', 36), h('span', null, order.service || 'Custom project'));
  }

  function SavedProjects({ projects, onPreview, remove, query }) {
    const items = projects.filter(p => p.name.toLowerCase().includes(query.trim().toLowerCase()));
    if (!items.length) return null;
    return h('section', { className:'cj-pinned' },
      h('h2', null, 'Saved projects'),
      ...items.map(p => h('div',{ className:'cj-pin',key:p.id },
        action('cj-pin-open', () => onPreview(p), group(h(Work.Cover,{project:p,compact:true}),
          box('cj-pin-title', h('strong',null,p.name),h('span',null,p.priceFormatted || price(p.price))))),
        action('cj-link', () => onPreview(p,true), arrow('Try demo','play')),
        action('cj-icon', () => remove(p), icon('favorites',19,true), { 'aria-label':'Remove ' + p.name + ' from saved' }))));
  }

  function Overview({ orders, builds, services, projects, go }) {
    // New requests are prepended to the same list shown in Orders.
    const [selected, setSelected] = useState('');
    const order = orders.find(o => o.id === selected) || orders[0];
    const build = order && builds.find(p => p.requestId === order.id);
    const status = order && describeOrder(order, build);
    const contact = () => go('messages');
    return h('div', { className: 'cj-overview' },
      orders.length > 1 && h('label', { className:'cj-switch-order' }, 'View order',
        h('select', { value:order.id, onChange:e => setSelected(e.target.value) },
          ...orders.map(o => h('option', {key:o.id,value:o.id}, o.id + ' · ' + (o.projectTitle || o.service))))),
      order ? h('section', { className: 'cj-order', 'aria-label': 'Order overview' },
        box('cj-art', h(OrderArt, { order, services, projects })),
        box('cj-summary', h('h2', null, action('cj-order-link', () => go('orders'), order.projectTitle || order.service)),
          h('p', null, 'Order ', order.id, order.price && h('span', null, '    /    ', price(order.price)))),
        box('cj-state', h('strong', null, status.title), h('p', null, status.text,
          status.extra && h('span', null, ' ', status.extra)),
          box('cj-order-actions',
            action('cj-link', () => go('orders'), arrow('View order')),
            action('cj-link', () => go('invoices'), arrow('Invoices')))))
      : box('cj-no-orders', h('h2', null, 'Start your first project'),
          h('p', null, 'Choose a website or system to see its features and try a live demo.'),
          action('cj-btn cj-dark', () => go('browse'), arrow('Browse projects'))),
      box('cj-bottom',
        h('section', { className: 'cj-progress' }, h('h2', null, 'Order progress'),
          h('ol', null, ...(status?.steps || emptySteps).map(([glyph, label, note], index) =>
            h('li', { key: label, className: glyph === 'check' ? 'is-done' : '', 'aria-current': index === status?.current ? 'step' : undefined },
              icon(glyph, 25), box('cj-step', h('strong', null, label), h('p', null, note)))))),
        h('aside', { className: 'cj-help' }, icon('messages', 25), h('h2', null, 'Talk to the studio'),
          h('p', null, 'Ask about a feature, payment or delivery date.'),
          action('cj-btn cj-dark', contact, arrow('Message studio')))),
      box('cj-mobile-actions',
        action('cj-btn cj-dark', contact, 'Message studio'),
        order && action('cj-link', () => go('browse'), arrow('Browse projects'))));
  }

  return { Home, Showcase, Sidebar, Toolbar, Overview, SiteMenu, SavedProjects };
}

const emptySteps = [
  ['browse', 'Choose a project', 'Explore designs and compare features.'],
  ['orders', 'Submit your order', 'Your order and payment status will appear here.'],
  ['projects', 'Follow the build', 'Track progress and contact the studio.']
];

export function describeOrder(order, build) {
  const state = order.status || 'Pending';
  const verified = order.paymentStatus === 'Verified Paid';
  const submitted = !!(order.proofImage || order.paymentReference || order.paidAmount || order.paymentStatus === 'Paid');
  const receipt = order.proofImage ? ['check', 'Receipt received', 'Your payment proof is attached.']
    : ['check', 'Payment submitted', 'Your payment details are on file.'];
  const kickoff = ['projects', 'Project kickoff', 'We’ll share your start date after verification.'];
  if (['Cancelled', 'Canceled', 'Rejected', 'Declined'].includes(state) || order.paymentStatus === 'Rejected') {
    const label = order.paymentStatus === 'Rejected' ? 'Payment rejected' : 'Order ' + state.toLowerCase();
    return { title: label, text: 'Open your order or message the studio for details.', current: 1,
      steps: [['check', 'Order received', 'Your request is on file.'], ['orders', label, 'Check the order details.'],
        ['messages', 'Contact the studio', 'Ask about the next steps.']] };
  }
  const phase = state === 'Completed' ? state : build?.status || state;
  const complete = phase === 'Completed';
  if (complete || build || ['Development', 'Testing', 'Planning', 'Design', 'Revision', 'In Revision', 'In Progress'].includes(phase)) {
    const detail = complete ? 'Your project is complete.' : build?.stage || 'The studio is working on your project.';
    return { title: complete ? 'Project completed' : phase, text: detail, current: complete ? 2 : 1,
      steps: [['check', 'Order received', 'Your request is on file.'],
        [complete ? 'check' : 'clock', complete ? 'Development complete' : phase, detail],
        [complete ? 'check' : 'projects', complete ? 'Handover' : 'Delivery', complete ? 'Check your project for deliverables.' :
          order.adminCompletionDate ? 'Target date: ' + order.deadline : 'The studio will confirm your delivery date.']] };
  }
  if (verified || state === 'Approved') {
    const title = verified ? 'Payment verified' : 'Order approved';
    const text = order.adminCompletionDate ? 'Target date: ' + order.deadline : 'The studio will confirm your schedule.';
    return { title, text, current: 2, steps: [submitted || verified ? receipt : ['check', 'Order received', 'Your request is on file.'],
      ['check', title, 'The studio has reviewed your request.'], ['clock', 'Project kickoff', text]] };
  }
  if (submitted) return { title: 'Payment under review', text: order.proofImage
      ? 'Your payment receipt is with the studio.' : 'Your payment details are with the studio.',
    extra: 'Check Messages for updates.', current: 1, steps: [receipt,
      ['clock', 'Review in progress', 'The studio is checking your payment.'], kickoff] };
  return { title: state === 'Under Review' ? 'Order under review' : 'Order received',
    text: 'Your request is with the studio.', current: 1,
    steps: [['check', 'Order received', 'Your request is on file.'],
      ['clock', 'Awaiting payment', 'Check Invoices for your balance.'], kickoff] };
}
