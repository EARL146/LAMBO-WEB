// Close-ups of the actual tasks users can try in each demo.
const products = {
  'srv-restaurant-system': ['BistroOS', 'chef', 'Dining', 'Add dishes, send an order to the kitchen and track sales.', 'Try sending a table order to the kitchen.', '#b74115', '#ffdfc4'],
  'srv-pos-system': ['SwiftPOS', 'orders', 'Checkout', 'Ring up a sale, check change and review receipts.', 'Try a sample payment and check the receipt.', '#2558bf', '#c8ddff'],
  'srv-inventory-system': ['StockFlow', 'cube', 'Inventory', 'Spot low stock and adjust quantities across locations.', 'Find the low-stock item and restock it.', '#096554', '#bde9da'],
  'srv-school-system': ['CampusERP', 'school', 'Education', 'Confirm enrollment and check student grades.', 'Confirm an enrollment, then open the gradebook.', '#6440bb', '#e1d5ff'],
  'srv-employee-system': ['PeopleCore', 'people', 'HR & payroll', 'Review attendance, approve leave and check payroll.', 'Approve a leave request and review the roster.', '#2958bc', '#ceddff'],
  'srv-booking-system': ['daylight.', 'calendar', 'Reservations', 'Check availability and manage reservations by date.', 'Choose a date and reserve a room.', '#166057', '#c2e6df'],
  'srv-custom-fullstack': ['NexusOps', 'layers', 'Operations', 'Choose what each team member can access.', 'Switch roles and adjust billing permissions.', '#4743a8', '#d3d5ff'],
  'srv-business-website': ['Northstar', 'web', 'Business', 'Show your services and let clients book a consultation.', 'Explore services and try booking a consultation.', 'business_office', 'Advisory & operations'],
  'srv-portfolio-website': ['Elena Cruz Studio', 'web', 'Portfolio', 'Show selected work and take project inquiries.', 'Filter the portfolio and open a case study.', 'portfolio_desk', 'Selected work'],
  'srv-ecommerce-website': ['Sola Goods', 'orders', 'Online store', 'Showcase a collection and let shoppers build a cart.', 'Browse a collection and add a product to the bag.', 'ecommerce_store', 'The skincare edit'],
  'srv-corporate-website': ['Meridian Holdings', 'web', 'Corporate', 'Share company results, reports and open positions.', 'View a report or browse current openings.', 'corporate_building', 'Investor relations'],
  'srv-landing-page': ['Landing page', 'web', 'Marketing', 'Show your offer and collect new leads.', 'Explore the offer and inquiry form.', 'landing_hero', 'Launch campaign']
};

const highlights = {
  'srv-3d-luminex': 'Showcase your brand with light and motion.',
  'srv-3d-skyelite': 'Present aviation services with a cinematic aircraft scene.',
  'srv-3d-orbit': 'Introduce a Web3 platform with an animated coin scene.',
  'srv-3d-wealth': 'Present financial services with interactive visuals.',
  'srv-3d-brandly': 'Introduce a creative studio and its work in 3D.',
  'srv-3d-solaris': 'Bring an immersive 3D scene to your homepage.'
};

export function createProductGallery(React, icon) {
  const h = React.createElement;
  const box = (className,...children) => h('div',{className},...children);
  const strong = value => h('strong',null,value);
  const label = value => h('span',null,value);
  const photo = name => h('img',{src:'/assets/photos/' + name + '.jpg',alt:'',loading:'lazy'});
  const summary = s => products[s.id]?.[3] || highlights[s.id] || s.tagline || s.description;
  const type = s => products[s.id]?.[2] || (s.is3DWebsite ? '3D website' : s.category);
  const action = (text, glyph, click, primary, testId) => h('button', {
    type:'button',onClick:click,className:'pg-action' + (primary ? ' pg-main' : ''),
    'data-testid':testId, 'aria-haspopup': testId ? 'dialog' : undefined
  }, icon(glyph,17), text);

  function showcase(id) {
    if (id === 'srv-restaurant-system') {
      return box('pg-menu', ...[['burger_bacon','Double bacon burger','₱289'],['pizza_pepperoni','Pepperoni pizza','₱349']].map(
        ([image,name,price]) => h('div',{key:name},photo(image),strong(name),box('pg-line',label(price),icon('plus',14)))));
    }
    if (id === 'srv-pos-system') {
      return box('pg-receipt',
        box('pg-line',photo('burger_bacon'),strong('Double bacon burger'),label('₱289')),
        box('pg-line',photo('fries_crispy'),strong('Hand-cut fries'),label('₱129')),
        box('pg-line pg-charge',label('Total · 2 items'),strong('₱418')));
    }
    if (id === 'srv-booking-system') {
      return box('pg-hotel',photo('booking_2'),box('pg-line',strong('Poolside stay'),label('₱4,800 / night')));
    }
    if (id === 'srv-custom-fullstack') {
      return box('pg-list', ...[['Report exports',1],['Billing',0],['Activity log',1]].map(([name,on]) =>
        h('div',{key:name,className:'pg-line'},strong(name),h('i',{className:on ? 'pg-on' : ''}))));
    }
    const rows = {
      'srv-inventory-system': [['burger_bacon','Angus beef patties','42 units'],['chicken_crispy','Brioche buns','Low stock'],['fries_crispy','Hand-cut fries','29 units']],
      'srv-school-system': [['SM','Sofia Mendoza','Enrolled'],['DR','Daniel Reyes','Pending'],['CT','Clarisse Tan','Enrolled']],
      'srv-employee-system': [['MS','Miguel Santos','Clocked in'],['PC','Paolo Cruz','Leave pending'],['AL','Andrea Lim','Clocked in']]
    }[id];
    return box('pg-list',...rows.map(([image,name,state],index) =>
      h('div',{className:'pg-line',key:name},image.length===2 ? h('i',null,image) : photo(image),
        strong(name),h('span',{className:index===1?'pg-warn':''},state))));
  }

  function Cover({service:s,fallback}) {
    const product = products[s.id];
    if (!product || s.isCustomAdmin || s.is3DWebsite) {
      return s.is3DWebsite || s.isCustomAdmin || !fallback
        ? h('img',{alt:'',loading:'lazy',src:s.posterUrl || s.thumbnail}) : fallback;
    }
    const [brand, glyph, , , , accent, tint] = product;
    if (accent[0] !== '#') {
      return h('div',{className:'pg-web','aria-hidden':true},photo(accent),
        box('pg-caption',label(tint),strong(brand)));
    }
    return h('div',{className:'pg-art','aria-hidden':true,style:{'--tone':accent,'--wash':tint}},
      box('pg-sheet',box('pg-brand',h('i',null,icon(glyph)),strong(brand)),showcase(s.id)));
  }

  function Overview({service:s,preview,choose}) {
    const hint = products[s.id]?.[4] || (s.is3DWebsite ? 'Try the motion controls and change the accent color.' : 'Explore this design with sample data.');
    return h('section',{className:'pg-overview','aria-label':s.name},
      box('pg-overview-inner',
        box('pg-show',
          h('button',{type:'button',className:'pg-launch',onClick:preview,'aria-label':'Preview '+s.name,'aria-haspopup':'dialog'},
            h(Cover,{service:s})),
          box('pg-tour',icon('play',19),label(hint),action('Live demo','expand',preview,false,'toggle-live-demo-btn'))),
        box('pg-info',
          box('pg-kicker',icon(products[s.id]?.[1] || (s.is3DWebsite ? 'cube':'web'),16),type(s)),
          h('h1',null,s.name),
          h('p',null,summary(s)),
          box('pg-includes',strong('Key features'),
            h('ul',null,(s.features?.length?s.features:s.modules || []).map((f,i)=>
              h('li',{key:i},icon('check',15),f)))),
          box('pg-terms',
            box('',label('Starting price'),strong(s.startingPrice)),
            box('',label('Est. delivery'),strong(s.timeline))),
          action('Customize this design','sliders',choose,true))));
  }
  return {Cover,Overview,summary,type};
}
