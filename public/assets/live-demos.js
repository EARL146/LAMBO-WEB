// Self-contained sample apps. State lives only for the current demo session.
export function createLiveDemos(React, icon) {
  const { createElement: h, useState, useRef, useEffect } = React;
  const block = (className, ...children) => h('div', { className }, ...children);
  const group = (...children) => h(React.Fragment, null, ...children);
  const bold = text => h('strong', null, text);
  const small = text => h('span', { className: 'ds-sub' }, text);
  const btn = (className, onClick, children, attrs) =>
    h('button', { className, onClick, type: 'button', ...attrs }, children);
  const control = (name, label, action, attrs) =>
    btn('ds-tool', action, icon(name, 17), { title: label, 'aria-label': label, ...attrs });
  const pesos = n => '₱' + n.toLocaleString('en-PH', { maximumFractionDigits: 2 });
  const photo = name => h('img', { src: '/assets/photos/' + name + '.jpg', alt: '', draggable: false });
  const total = items => items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const badge = (text, warn) => h('span', { className: 'ds-badge' + (warn ? ' pending' : '') }, text);
  const select = (label, options, value, update) => h('select', { 'aria-label': label, value, onChange: e => update(e.target.value) },
    options.map(option => h('option', { key: option }, option)));
  const search = (placeholder, value, update) => h('label', { className: 'ds-search' }, icon('search', 16),
    h('input', { type: 'search', 'aria-label': placeholder, value, placeholder, onChange: e => update(e.target.value) }));
  const heading = (title, hint, action) => block('ds-heading', block('', h('h3', null, title), hint && small(hint)), action);
  const status = message => message && h('div', { className: 'ds-feedback', role: 'status' }, icon('check', 16), message);
  const tabs = (label, options, active, set) => h('div', { className: 'ds-tabs', role: 'group', 'aria-label': label },
    options.map(([name, glyph, count]) => btn('', () => set(name),
      group(glyph && icon(glyph, 16), name, count != null && h('span', null, count)),
      { key: name, 'aria-pressed': active === name })));

  function appBar(brand, glyph, nav, detail) {
    return block('ds-appbar',
      block('ds-brand', h('span', null, icon(glyph, 21)), brand),
      nav,
      block('ds-user', block('', bold(detail), small('Demo workspace')), photo('avatar_1')));
  }

  function Stage({ service, close, choose, edit, children }) {
    const ref = useRef(null);
    const viewport = useRef(null);
    const [full, setFull] = useState(false);
    const [device, setDevice] = useState('desktop');
    const [session, setSession] = useState(0);
    const system = Object.hasOwn(apps, service.id);
    useEffect(() => {
      const dialog = ref.current;
      dialog.showModal();
      dialog.focus({ preventScroll: true });
      return () => dialog.close();
    }, []);
    useEffect(() => { viewport.current.scrollTop = 0; }, [session, device]);
    return h('dialog', {
      ref, className: 'ds-stage' + (full ? ' ds-full' : ''), 'aria-label': service.name + ' live demo',
      onCancel: close, onClick: event => { if (event.target === ref.current) close(); }
    }, block('ds-window',
      block('ds-toolbar',
        block('ds-title', block('ds-live', 'Live demo'), h('h2', null, service.name)),
        system && h('div', { className: 'ds-devices', role: 'group', 'aria-label': 'Preview width' },
          ['desktop', 'tablet', 'mobile'].map((size, i) => control(size, ['Desktop view', 'Tablet view', 'Mobile view'][i],
            () => setDevice(size), { key: size, 'aria-pressed': device === size }))),
        block('ds-tools',
          control('restart', 'Restart demo', () => setSession(n => n + 1)),
          control(full ? 'shrink' : 'expand', full ? 'Exit full screen' : 'Full screen', () => setFull(v => !v), { 'aria-pressed': full }),
          control('close', 'Close demo', close))),
      h('div', { ref: viewport, className: 'ds-viewport', 'data-size': device },
        h('div', { className: 'ds-canvas' + (system ? '' : ' ds-site'), key: session }, children)),
      block('ds-footer',
        block('ds-safety', icon('shield', 17), 'Practice mode', h('span', null, ' · No real transactions')),
        block('ds-options',
          edit && btn('ds-edit', edit, group(icon('edit', 15), 'Website editor')),
          block('ds-price', small('From '), bold(service.startingPrice), small(' · ' + service.timeline)),
          btn('ds-choose', choose, group('Customize', icon('arrow', 16)))))));
  }

  const dishes = [
    { name: 'Double bacon burger', price: 289, image: 'burger_bacon', type: 'Burgers' },
    { name: 'Pepperoni pizza', price: 349, image: 'pizza_pepperoni', type: 'Mains' },
    { name: 'Pasta carbonara', price: 219, image: 'pasta_carbonara', type: 'Mains' },
    { name: 'BBQ ribs platter', price: 429, image: 'steak_ribs', type: 'Mains' },
    { name: 'Hand-cut fries', price: 129, image: 'fries_crispy', type: 'Sides' },
    { name: 'Chocolate shake', price: 149, image: 'milkshake_choco', type: 'Drinks' },
    { name: 'Brioche burger', price: 249, image: 'burger_classic', type: 'Burgers' },
    { name: 'California rolls', price: 259, image: 'sushi_combo', type: 'Mains' },
    { name: 'Garlic rolls & dip', price: 159, image: 'chicken_crispy', type: 'Sides' }
  ];
  const goods = [dishes[0], dishes[4], dishes[5], dishes[6], dishes[1], dishes[8]];
  const sampleOrders = [
    { id: 204, table: 'Table 08', lines: [{ ...dishes[0], qty: 2 }, { ...dishes[4], qty: 1 }], ready: false },
    { id: 203, table: 'Table 01', lines: [{ ...dishes[3], qty: 1 }, { ...dishes[5], qty: 2 }], ready: true }
  ];

  function Register({ retail = false, brand }) {
    const [tab, setTab] = useState(retail ? 'Register' : 'Menu');
    const [filter, setFilter] = useState('All');
    const [query, setQuery] = useState('');
    const [lines, setLines] = useState([]);
    const [table, setTable] = useState('Table 04');
    const [orders, setOrders] = useState(retail ? [] : sampleOrders);
    const [method, setMethod] = useState('Cash');
    const [cash, setCash] = useState('500');
    const [selected, setSelected] = useState(null);
    const [showTicket, setShowTicket] = useState(false);
    const root = useRef(null);
    const subtotal = total(lines);
    const count = lines.reduce((n, item) => n + item.qty, 0);
    const cashSale = retail && method === 'Cash';
    const short = cashSale && (!Number.isFinite(+cash) || +cash < subtotal);
    const open = orders.filter(o => !o.ready).length;
    const menu = retail ? goods : dishes;
    const matches = menu.filter(d => (filter === 'All' || filter === d.type) &&
      d.name.toLowerCase().includes(query.trim().toLowerCase()));
    const navigate = name => {
      setShowTicket(false);
      setTab(name);
      const scroller = root.current.closest('.ds-viewport');
      if (scroller) scroller.scrollTop = 0;
    };
    function adjust(dish, delta) {
      setLines(old => old.some(x => x.image === dish.image)
        ? old.map(x => x.image === dish.image ? { ...x, qty: x.qty + delta } : x).filter(x => x.qty > 0)
        : [...old, { ...dish, qty: 1 }]);
    }
    function send() {
      if (!lines.length || short) return;
      const id = (orders[0]?.id || 100) + 1;
      const ticket = { id, lines, table: retail ? method : table, ready: retail, change: cashSale ? +cash - subtotal : 0 };
      setOrders([ticket, ...orders]);
      setSelected(id);
      setLines([]);
      navigate(retail ? 'Receipts' : 'Kitchen');
    }
    const nav = retail ? [['Register', 'orders'], ['Receipts', 'invoices', orders.length]] :
      [['Menu', 'dashboard'], ['Kitchen', 'chef', open], ['Sales', 'chart']];
    const cart = block('ds-ticket',
      block('ds-between', h('h3', null, retail ? 'Checkout' : 'Current order'),
        retail ? small('Register 01') : select('Order destination', ['Table 01', 'Table 04', 'Table 08', 'Takeout'], table, setTable)),
      block('ds-between ds-ticket-label', small(count + (count === 1 ? ' item' : ' items')),
        lines.length > 0 && btn('ds-clear', () => setLines([]), 'Clear all')),
      block('ds-lines', !lines.length && block('ds-empty', icon('orders', 27), bold('Your ticket is empty'), small('Select an item from the menu.')),
        lines.map(l => h('div', { className: 'ds-line', key: l.image },
          photo(l.image), block('ds-line-item', bold(l.name),
            block('ds-stepper',
              control('minus', 'Remove one ' + l.name, () => adjust(l, -1)), l.qty,
              control('plus', 'Add one ' + l.name, () => adjust(l, 1)))),
          bold(pesos(l.price * l.qty))))),
      retail && block('ds-payment',
        tabs('Payment method', [['Cash'], ['GCash'], ['Card']], method, setMethod),
        cashSale && h('label', { className: 'ds-between' }, 'Cash received (₱)',
          h('input', { type: 'number', value: cash, min: 0, onChange: e => setCash(e.target.value) })),
        cashSale && block('ds-between', short ? 'Still due' : 'Change', bold(pesos(Math.abs(+cash - subtotal))))),
      block('ds-summary',
        block('ds-between', bold('Total'), h('strong', { 'aria-live': 'polite' }, pesos(subtotal))),
        btn('ds-primary', send, group(retail ? 'Complete sample sale' : 'Send to kitchen', icon('arrow', 17)),
          { disabled: !lines.length || short }),
        btn('ds-back-menu', () => navigate(tab), group(icon('back', 15), 'Back to ' + tab.toLowerCase()))));
    const grid = block('ds-catalog',
      heading(retail ? 'Products' : 'Food menu', retail ? 'Pick a product, then try a sample payment.' : 'Pick a dish, then send your order to the kitchen.',
        search(retail ? 'Search products' : 'Search menu', query, setQuery)),
      !retail && tabs('Food category', [['All'], ['Burgers'], ['Mains'], ['Sides'], ['Drinks']], filter, setFilter),
      matches.length ? block('ds-grid', matches.map(d => {
        const qty = lines.find(x => x.image === d.image)?.qty;
        return btn('ds-food', () => adjust(d, 1),
          group(block('ds-food-photo', photo(d.image), qty && h('span', null, qty + ' added')),
            block('ds-food-label', block('', bold(d.name), small(pesos(d.price))), h('span', null, icon('plus', 18)))),
          { key: d.image, 'aria-label': 'Add ' + d.name + ', ' + pesos(d.price) });
      })) : block('ds-empty', 'No matches', btn('ds-action', () => { setQuery(''); setFilter('All'); }, 'Show all')),
      btn('ds-view-order', () => { setShowTicket(true); root.current.closest('.ds-viewport')?.scrollTo(0, 0); },
        group('View order (' + count + ')', bold(pesos(subtotal)), icon('arrow', 16))));
    function tickets() {
      return block('ds-area', heading(retail ? 'Sales receipts' : 'Kitchen queue',
        retail ? 'Sample receipts for this session.' : 'Mark a ticket ready when the food is prepared.',
        btn('ds-action', () => navigate(nav[0][0]), group(icon('plus', 16), retail ? 'New sale' : 'New order'))),
        status(selected && (retail ? 'Sample receipt #' + selected + ' created.' :
          'Order #' + selected + (orders[0].ready ? ' is ready to serve.' : ' sent to the kitchen.'))),
        !orders.length && block('ds-empty', 'Complete a sale to see a receipt here.'),
        block('ds-tickets', orders.map(o =>
          h('div', { key: o.id, className: 'ds-paper' },
            block('ds-between', bold('#' + o.id + ' · ' + o.table),
              badge(retail ? 'Sample' : o.ready ? 'Ready to serve' : 'Preparing', !o.ready)),
            block('ds-list', o.lines.map(l => h('div', { key: l.image, className: 'ds-between' },
              l.qty + ' × ' + l.name, pesos(l.qty * l.price)))),
            block('ds-between', 'Total', bold(pesos(total(o.lines)))),
            retail && o.table === 'Cash' && block('ds-between', 'Change', pesos(o.change)),
            !retail && btn(o.ready ? 'ds-action' : 'ds-primary',
              () => setOrders(orders.map(t => t.id === o.id ? { ...t, ready: !t.ready } : t)),
              o.ready ? 'Reopen ticket' : 'Mark ready')))));
    }
    function sales() {
      const sold = menu.map(d => ({ ...d, qty: orders.reduce((n,o) => n + (o.lines.find(l => l.image === d.image)?.qty || 0), 0) }))
        .filter(d => d.qty).sort((a,b) => b.qty - a.qty);
      return block('ds-area', heading('Sales overview', 'Includes the sample tickets in the kitchen queue.'),
        metrics([['Gross sales', pesos(total(sold))], ['Tickets', orders.length], ['Top seller', sold[0]?.name]]),
        block('ds-paper', h('h4', null, 'Sales by dish'), sold.map(d =>
          h('div', { key: d.image, className: 'ds-data-row' }, photo(d.image), bold(d.name), small(d.qty + ' sold'), bold(pesos(d.qty * d.price))))));
    }
    return h('div', { ref: root, className: 'ds-app ds-register' + (retail ? ' ds-retail' : '') },
      appBar(brand || (retail ? 'SwiftPOS' : 'BistroOS'), retail ? 'orders' : 'chef',
        tabs('Workspace', nav, tab, navigate), retail ? 'Cashier' : 'Front desk'),
      tab === 'Sales' ? sales() : tab === 'Kitchen' || tab === 'Receipts' ? tickets() :
        block('ds-split' + (showTicket ? ' ds-show-ticket' : ''), grid, cart));
  }

  const metricIcon = {
    'Gross sales': 'chart', 'Tickets': 'invoices', 'Top seller': 'chef',
    'Products': 'cube', 'Units on hand': 'layers', 'Low stock': 'bell',
    'Students': 'school', 'Team members': 'people', 'Enrolled': 'check',
    'Clocked in': 'clock', 'Pending': 'clock', 'On leave': 'calendar'
  };
  function metrics(pairs) {
    return block('ds-metrics', pairs.map(([label, value]) =>
      h('div', { key: label }, h('i', null, icon(metricIcon[label], 19)), small(label), bold(value))));
  }

  const initialStock = [
    ['SKU-1042', 'Angus beef patties', 'Cold storage', 42, 15, 'burger_bacon'],
    ['SKU-1088', 'Brioche buns', 'Central kitchen', 12, 20, 'chicken_crispy'],
    ['SKU-2015', 'Receipt paper rolls', 'Branch A', 86, 25, null],
    ['SKU-3091', 'Hand-cut fries', 'Cold storage', 29, 15, 'fries_crispy']
  ].map(([sku, name, warehouse, qty, reorder, image]) => ({ sku, name, warehouse, qty, reorder, image }));

  function Inventory() {
    const [stock, setStock] = useState(initialStock);
    const [filter, setFilter] = useState('All items');
    const [query, setQuery] = useState('');
    const [message, setMessage] = useState('');
    const low = stock.filter(row => row.qty <= row.reorder);
    const items = (filter === 'All items' ? stock : low).filter(row =>
      (row.sku + ' ' + row.name + ' ' + row.warehouse).toLowerCase().includes(query.trim().toLowerCase()));
    function adjust(row, count) {
      const qty = Math.max(0, row.qty + count);
      setStock(stock.map(item => row === item ? { ...row, qty } : item));
      setMessage(row.name + ' · ' + row.qty + ' → ' + qty + ' units in stock');
    }
    return block('ds-app ds-stock',
      appBar('StockFlow', 'cube', tabs('Stock status', [['All items','layers'], ['Low stock','bell',low.length]], filter, setFilter), 'Warehouse'),
      block('ds-area',
        heading('Inventory', 'Try adding 10 units to a low-stock item.', search('Search name or SKU', query, setQuery)),
        metrics([['Products', stock.length], ['Units on hand', stock.reduce((s,i) => s + i.qty, 0)], ['Low stock', low.length]]),
        status(message),
        block('ds-paper ds-records', !items.length && block('ds-empty', query ? 'No matching items.' : 'No items need restocking.'),
          items.map(r => h('div', { key: r.sku, className: 'ds-record' },
            block('ds-person', r.image ? photo(r.image) : block('ds-letter', icon('invoices', 21)), block('', bold(r.name), small(r.sku + ' · ' + r.warehouse))),
            block('ds-info', bold(r.qty + ' units'), small('Reorder at ' + r.reorder)),
            badge(r.qty <= r.reorder ? 'Low stock' : 'In stock', r.qty <= r.reorder),
            block('ds-adjust', btn('ds-action', () => adjust(r,-5), '−5', { disabled: !r.qty, 'aria-label': 'Remove up to 5 ' + r.name }),
              btn('ds-primary', () => adjust(r,10), '+10', { 'aria-label': 'Add 10 ' + r.name })))))));
  }

  const students = [
    ['Sofia Mendoza','Grade 12 · STEM','2026-0142','94.5',true],
    ['Daniel Reyes','Grade 11 · ABM','2026-0143','91.2',false],
    ['Clarisse Tan','Grade 10','2026-0144','96.0',true]
  ];
  const staff = [
    ['Miguel Santos','Lead engineer','9 AM – 6 PM','₱32,500','Clocked in'],
    ['Andrea Lim','Operations manager','8 AM – 5 PM','₱28,000','Clocked in'],
    ['Paolo Cruz','Finance specialist','10 AM – 7 PM','₱22,400','Leave pending']
  ];
  function Directory({ school = false }) {
    const pages = school ? ['Enrollment','Gradebook'] : ['Attendance','Payroll'];
    const [page,setPage] = useState(pages[0]);
    const [people,setPeople] = useState(school ? students : staff);
    const [query,setQuery] = useState('');
    const [message,setMessage] = useState('');
    const viewing = page === pages[1];
    const active = people.filter(p => school ? p[4] : p[4] === 'Clocked in').length;
    const matches = people.filter(p => p.slice(0,3).join(' ').toLowerCase().includes(query.toLowerCase().trim()));
    function update(person) {
      const value = school ? !person[4] : person[4] === 'On leave' ? 'Clocked in' : 'On leave';
      setPeople(people.map(p => p === person ? [...p.slice(0,4),value] : p));
      setMessage(person[0] + ' · ' + (school ? value ? 'Enrollment confirmed' : 'Enrollment pending' : value));
    }
    return block('ds-app ' + (school ? 'ds-school' : 'ds-staff'),
      appBar(school ? 'CampusERP' : 'PeopleCore',school ? 'school' : 'people',
        tabs('Workspace',[[pages[0],'people'],[pages[1],'invoices']],page, p => {setPage(p);setMessage('');}),school ? 'Registrar' : 'HR team'),
      block('ds-area',
        heading(page, school ? viewing ? 'Review quarter averages by student.' : 'Confirm a pending enrollment to update tuition status.'
          : viewing ? 'Review the sample payroll for this period.' : 'Approve a leave request to update the shift roster.', search(school ? 'Search students' : 'Search staff',query,setQuery)),
        metrics([[school ? 'Students' : 'Team members',people.length],[school ? 'Enrolled' : 'Clocked in',active],
          [school ? 'Pending' : 'On leave',school ? people.length-active : people.filter(p=>p[4]==='On leave').length]]),
        status(message),
        block('ds-paper ds-records',!matches.length && block('ds-empty','No matches. Try a different name.'),
          matches.map(p => {
            const [name,role,id,value,state] = p;
            const pending = school ? !state : state==='Leave pending';
            return h('div',{key:name,className:'ds-record'},
              block('ds-person',block('ds-letter', name.split(' ').map(n=>n[0]).join('')),block('',bold(name), small(role))),
              block('ds-info',small(school ? 'Student ID' : 'Shift'),bold(id)),
              viewing ? badge(school ? 'With honors' : state,pending) : badge(school ? state ? 'Enrolled' : 'Pending' : state,pending),
              viewing ? block('ds-info',small(school ? 'Quarter average' : 'Period pay'),bold(value)) :
                block('ds-adjust',school && small(state ? 'Paid' : '₱6,500 due'),
                  btn(pending ? 'ds-primary' : 'ds-action',()=>update(p),school ? state ? 'Undo' : 'Confirm' : pending ? 'Approve leave' : state==='On leave' ? 'Clock in' : 'Start leave')));
          }))));
  }

  function Booking() {
    const today = new Date();
    const start = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-');
    const [date,setDate] = useState(start);
    const [bookings,setBookings] = useState([]);
    const [message,setMessage] = useState('');
    const rooms = [['Poolside stay', '₱4,800 per night', 'booking_2'],['Private dining room', '₱1,500 deposit · 6 guests', 'restaurant_dining']];
    function toggle(id,name,reserved) {
      setBookings(reserved ? bookings.filter(x => x !== id) : [...bookings,id]);
      setMessage(name + (reserved ? ' released for ' : ' reserved for ') + date + '.');
    }
    return block('ds-app ds-booking',
      appBar('daylight.', 'calendar',null, 'Reservations'),
      block('ds-area', heading('Availability', 'Choose a date and try making a reservation.',
        h('label', {className:'ds-date'},'Check-in',h('input',{type:'date',min:start,value:date,onChange:e=>{setDate(e.target.value); setMessage('');}}))),
        status(message),
        block('ds-rooms', rooms.map(([name,rate,image])=>{
          const id=date+image, reserved=bookings.includes(id);
          return h('div',{key:name,className:'ds-room'},photo(image),
            block('ds-between',block('',bold(name),small(rate)),
              btn(reserved ? 'ds-action':'ds-primary',()=>toggle(id,name,reserved),reserved ? 'Cancel reservation' : 'Reserve',{disabled:!date||date<start})));
        }))));
  }

  function Access() {
    const [role,setRole]=useState('Super admin');
    const [roles,setRoles]=useState({'Super admin':[true,true,true,true],Operations:[true,true,false,true],'Client portal':[false,true,false,false]});
    const permissions = [['layers','API sync','Connect to external applications'],['invoices','Report exports','Download CSV and PDF reports'],
      ['orders','Billing','Manage invoices and payments'],['clock','Activity log','Review changes made by users']];
    return block('ds-app ds-access',appBar('NexusOps','layers',null,'Administrator'),
      block('ds-area',heading('Role permissions','Choose a role to edit its sample permissions.'),
        tabs('Role',Object.keys(roles).map(name=>[name]),role,setRole),
        block('ds-paper ds-records',permissions.map(([glyph,label,description],i)=>
          h('div',{className:'ds-between ds-permission',key:label},
            block('ds-person',block('ds-letter',icon(glyph,20)),block('',bold(label),small(description))),
            btn('ds-switch',()=>setRoles({...roles,[role]:roles[role].map((v,j)=>i===j?!v:v)}),
              roles[role][i]?'On':'Off',{role:'switch','aria-label':label,'aria-checked':roles[role][i]}))))));
  }

  const apps = {
    'srv-restaurant-system': Register,
    'srv-pos-system': ({ brand }) => h(Register, {retail:true, brand}),
    'srv-inventory-system': Inventory,
    'srv-school-system': () => h(Directory, {school:true}),
    'srv-booking-system': Booking,
    'srv-employee-system': Directory,
    'srv-custom-fullstack': Access
  };
  // Keep the bundled still visible until the animation has actually loaded.
  function MotionMedia({ service }) {
    const [state, setState] = useState(() => service.gifUrl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'loading' : 'still');
    const playing = state === 'playing';
    return group(
      !playing && h('img', { src: service.posterUrl || service.thumbnail, alt: service.name }),
      (state === 'loading' || playing) && h('img', {
        hidden: !playing, src: service.gifUrl, alt: service.name,
        onLoad: () => setState('playing'), onError: () => setState('error')
      }),
      service.gifUrl && h('figcaption', { role: 'status' },
        state === 'error' ? 'Still preview' : state === 'loading' ? 'Loading animation…' :
        btn('vs-motion-toggle', () => setState(playing ? 'still' : 'loading'),
          playing ? 'Stop animation' : 'Play animation'))
    );
  }
  return { Stage, apps, MotionMedia };
}
