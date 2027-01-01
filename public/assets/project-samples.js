// Local sample data only. Restarting a preview remounts its workspace.
export function createProjectSamples(React, tools) {
  const { createElement:h, useState } = React;
  const { box, button, icon, peso, photo } = tools;
  const head = (title, hint) => box('vs-head', h('h3', null, title), h('p', null, hint));
  const pair = (label, detail) => box('vs-pair', h('strong', null, label), h('span', null, detail));
  const line = (label, detail, value) => box('vs-line', pair(label, detail), value);
  const action = (text, callback, props) => button('vs-action', callback, text, props);
  const output = text => h('p', { className:'vs-status', role:'status' }, text);
  const choices = (title, list, selected, choose, format = val => val) =>
    h('div', { className:'vs-options', role:'group', 'aria-label':title },
      list.map(item => button('', () => choose(item), format(item), { key:item, 'aria-pressed':item === selected })));
  const metrics = (...items) => box('vs-metrics', ...items.map(([label, value]) =>
    box('', h('span', null, label), h('strong', null, value))));
  function page(brand, tone, mark, tabs, ...body) {
    return h('div', { className:'vs-work', style:{ '--brand':tone }},
      box('vs-bar', box('vs-brand', icon(mark, 23), brand), tabs),
      box('vs-body', ...body));
  }

  function Ponds() {
    const [area, setArea] = useState('Stock');
    const [kg, setKg] = useState(50);
    const [sales, setSales] = useState([]);
    const sold = sales.reduce((total, amount) => total + amount, 0);
    const stock = 2150 - sold;
    const sale = box('vs-panel', head('Wholesale order', 'Harvest from Pond B at ₱145 per kg.'),
      choices('Harvest weight', [25,50,100,200], kg, setKg, value => value + ' kg'),
      action(stock < kg ? 'Not enough stock' : 'Log sale for ' + peso(kg * 145), () => setSales([kg, ...sales]),
        { disabled:stock < kg }),
      output(sales.length ? 'Last sale recorded. Pond B has ' + stock.toLocaleString() + ' kg left.' : ''));
    return page('Hito House', '#12658a', 'layers',
      choices('Farm sections', ['Stock','Wholesale','Ledger'], area, setArea),
      metrics(['Pond stock', (4250 - sold).toLocaleString() + ' kg'], ['Sold today', sold + ' kg'], ['Sales', peso(sold * 145)]),
      area === 'Ledger' ? box('vs-panel', head('Sales ledger', sales.length ? 'Today’s wholesale orders' : 'Log a wholesale order to see it here.'),
        ...sales.map((value,i) => line('Sale ' + (sales.length - i), value + ' kg from Pond B', peso(value * 145))))
        : box('vs-columns', area === 'Stock' && box('vs-panel', head('Pond inventory', 'Current stock by location'),
          line('Pond A', 'Grow-out', '1,420 kg'), line('Pond B', 'Ready to harvest', stock.toLocaleString() + ' kg'),
          line('Pond C', 'Fingerlings', '680 kg')), sale));
  }

  function Fiber() {
    const [tab, setTab] = useState('Overview');
    const [paid, setPaid] = useState(false);
    const [issue, setIssue] = useState('Slow connection');
    const [ticket, setTicket] = useState('');
    const bill = box('vs-panel', head('Monthly bill', 'Fiber 300 · Residential'),
      line('April', paid ? 'Paid' : 'Due on April 15', '₱1,599'),
      tab === 'Billing' && line('March', 'Paid', '₱1,599'),
      !paid && action('Try a sample payment', () => setPaid(true)), output(paid ? 'Sample payment recorded.' : ''));
    return page('Pacific.net', '#2059b9', 'web',
      choices('Account sections', ['Overview','Billing','Tickets'], tab, setTab),
      metrics(['Plan','Fiber 300'],['Usage','124 GB'],['Due', paid ? '₱0' : '₱1,599']),
      tab === 'Tickets' ? box('vs-panel', head('Support tickets', 'Choose a connection issue to open a sample ticket.'),
        h('select', { 'aria-label':'Connection issue', value:issue, onChange:e => setIssue(e.target.value) },
          ...['Slow connection','No internet','Change address'].map(text => h('option', { key:text }, text))),
        action('Create ticket', () => setTicket(issue), {disabled:!!ticket}),
        output(ticket ? 'Ticket 085 · ' + ticket + ' · Open' : ''))
        : box('vs-columns', tab === 'Overview' && box('vs-panel', head('Connection', 'Your line is active.'),
          line('Download','Current speed','300 Mbps'), line('Upload','Current speed','300 Mbps'),
          line('Uptime','This month','99.98%')), bill));
  }

  function Clinic() {
    const [count, setCount] = useState(0);
    const [filter, setFilter] = useState('Today');
    const visits = [['09:30','Checkup'], ['10:00','Follow-up'], ['10:30','Consultation'], ['11:00','Checkup']];
    const pending = visits.slice(count);
    return page('MediCare', '#096754', 'plus',
      choices('Show appointments', ['Today', 'Waiting', 'Completed'], filter, setFilter),
      metrics(['This week', '146 visits'],['Waiting',pending.length],['Completed',count]),
      box('vs-panel', head('Appointment queue', 'Select the next appointment to mark it complete.'),
        ...visits.map(([time,type], i) => {
          if (filter === 'Waiting' && i < count || filter === 'Completed' && i >= count) return null;
          return line('A0' + (i + 1) + ' · ' + type, time, i === count ?
            action('Complete', () => setCount(count+1), { 'aria-label':'Complete ' + time + ' appointment' })
            : i < count ? 'Completed' : 'Waiting');
        }), output(filter === 'Completed' && !count ? 'No completed visits yet.' : !pending.length ? 'All visits complete.' : '')));
  }

  function Realty() {
    const [type, setType] = useState('Studio');
    const [saved, setSaved] = useState([]);
    const units = { Studio:['24 m²','₱3.2M','booking_2'], '1 bedroom':['42 m²','₱5.8M','booking_3'],
      '2 bedrooms':['76 m²','₱8.6M','booking_hotel'] };
    const [area, price, image] = units[type];
    const selected = saved.includes(type);
    return page('Skyline Realty','#795528','web',
      choices('Unit size', Object.keys(units), type, setType),
      box('vs-place', photo(image,true), box('vs-panel', head('The Park Residences', 'Makati City, Philippines'),
        line(type,area,price), action(selected ? 'Remove from shortlist' : 'Add to shortlist',
          () => setSaved(selected ? saved.filter(item => item !== type) : [...saved,type]), { 'aria-pressed':selected }),
        output(saved.length ? 'Shortlisted units · ' + saved.join(', ') : ''))));
  }

  function Insights({ finance }) {
    const [period, setPeriod] = useState('7 days');
    const options = ['7 days','30 days','1 year'];
    const index = options.indexOf(period);
    const series = [[3,5,4,6,7,6,9],[4,3,7,6,4,5,8,10,8,9],[1,3,4,2,5,7,9,7,8,9,11,10]][index];
    const amount = (finance ? [63418,59110,43600] : [82540,334280,4215080])[index];
    const sources = finance ? [['Savings',50],['Stocks',35],['Cash',15]] : [['Website',62],['Mobile',25],['Direct',13]];
    return page(finance ? 'FinTech' : 'Admin', finance ? '#105e54' : '#315da5','chart',
      choices('Date range', options, period, setPeriod),
      box('vs-columns', box('vs-panel', head(finance ? 'Portfolio value' : 'Revenue', 'Last ' + period),
        h('strong', { className:'vs-total' }, peso(amount)),
        h('svg', { viewBox:'0 0 360 134', className:'vs-chart', role:'img', 'aria-label':'Trend over the last ' + period },
          h('path', { d:'M0 20H360 M0 70H360 M0 120H360', stroke:'#dee4eb' }),
          h('polyline', { points:series.map((val,i) => (i*356/(series.length-1)+2)+','+(130-10*val)).join(' '),
            stroke:'currentColor', strokeWidth:3.5, strokeLinejoin:'round', fill:'none' }))),
        box('vs-panel', head(finance ? 'Allocation' : 'Channels', 'Share of total'),
          ...sources.map(([name,pct]) => line(name,pct + '%',peso(Math.round(amount*pct/100)))))));
  }
  return {
    'hito-house-system': Ponds,
    'pacific-net-portal': Fiber,
    'medicare-clinic-ehr': Clinic,
    'skyline-realty-website': Realty,
    'admin-dashboard-ui': Insights,
    'fintech-saas-ui-kit': () => h(Insights, { finance:true })
  };
}
