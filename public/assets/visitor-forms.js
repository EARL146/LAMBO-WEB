// Public forms use the existing account callbacks and the studio's email address.
export function createVisitorForms(React, icon) {
  const { createElement: h, useRef, useState, useEffect } = React;
  const box = (className, ...children) => h('div', { className }, ...children);
  const group = (...children) => h(React.Fragment, null, ...children);
  const button = (className, onClick, label, attrs) =>
    h('button', { type: 'button', className, onClick, ...attrs }, label);
  const wordmark = () => box('vf-logo', h('img', { src: '/logo.png', width: 40, height: 38, alt: '' }), 'LAMBO WEB®');
  const linkText = (text, name = 'arrow') => group(text, icon(name, 18));
  const studioEmail = 'LamboWebph@gmail.com';
  const services = ['Business website', 'Web design and full-stack systems', '3D modeling and rendering',
    'Motion design and animation', 'Custom SaaS or admin dashboard', 'Branding and visual identity'];
  function Modal({ titleId, className, close, locked, children }) {
    const ref = useRef(null);
    React.useLayoutEffect(() => {
      const dialog = ref.current;
      const trigger = document.activeElement;
      dialog.querySelector('h2')?.setAttribute('autofocus', '');
      dialog.showModal();
      const mobile = window.matchMedia('(max-width:700px), (pointer:coarse)').matches;
      const focusTarget = mobile ? dialog.querySelector('h2') : dialog.querySelector('input');
      focusTarget?.focus({ preventScroll:true });
      dialog.scrollTop = 0;
      return () => {
        dialog.close();
        if (trigger?.isConnected) trigger.focus({ preventScroll:true });
      };
    }, []);
    return h('dialog', { ref, 'aria-labelledby': titleId, className: 'vf-modal ' + className,
      onCancel: event => { event.preventDefault(); if (!locked) close(); },
      onClick: event => { if (event.target === ref.current && !locked) close(); } },
      box('vf-content', children, button('vf-close', close, icon('close', 21),
        { 'aria-label': 'Close', disabled: locked })));
  }
  function field(id, label, control) {
    return box('vf-field', h('label', { htmlFor: id }, label), control);
  }
  function googleLogo() {
    return h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', 'aria-hidden': true },
      h('path', { fill: '#4285F4', d: 'M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z' }),
      h('path', { fill: '#34A853', d: 'M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z' }),
      h('path', { fill: '#FBBC05', d: 'M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z' }),
      h('path', { fill: '#EA4335', d: 'M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z' }));
  }
  function Account({ project, reason, mode, switchMode, email, setEmail, fullName, setFullName, password, setPassword,
    err, busy, authSource, close, submit, google }) {
    const [reveal, show] = useState(false);
    const previousMode = useRef(mode);
    useEffect(() => {
      if (previousMode.current !== mode) {
        document.getElementById(mode === 'signin' ? 'auth-name' : 'auth-email')?.focus();
        previousMode.current = mode;
      }
    }, [mode]);
    const signup = mode === 'signin';
    const eye = h('svg', { viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none',
      stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', 'aria-hidden': true },
      h('path', { d: 'M2 12Q12 -3 22 12Q12 27 2 12Z' }), h('circle', { cx: 12, cy: 12, r: 3 }),
      reveal && h('path', { d: 'M4 3l16 18' }));
    return h(Modal, { titleId: 'auth-modal-title', className: 'vf-account', close, locked: busy },
      wordmark(),
      h('h2', { id: 'auth-modal-title', tabIndex: -1 }, signup ? 'Create an account' : project ? (reason === 'heart' ? 'Log in to save' : 'Log in to order') : 'Welcome back'),
      project && box('vf-selection',
        box('vf-selection-copy', h('strong', null, project.name), h('small', null, project.filterCategory || project.category)),
        h('span', null, project.priceFormatted || '₱' + Number(project.price).toLocaleString('en-PH'))),
      h('p', { className: 'vf-sub' }, signup ? 'Set up your demo workspace with sample details.' :
        'This is a demo. Use a sample email and password.'),
      h('form', { onSubmit: submit, 'aria-busy': busy },
        signup && field('auth-name', 'Full name', h('input', { id: 'auth-name', name: 'name', autoComplete: 'name',
          required: true, value: fullName, onChange: e => setFullName(e.target.value) })),
        field('auth-email', 'Email address', h('input', { id: 'auth-email', type: 'email', name: 'email',
          autoComplete: 'username', required: true, spellCheck: false, autoCapitalize: 'none', placeholder: 'you@example.com', value: email,
          onChange: e => setEmail(e.target.value) })),
        field('auth-password', 'Password', box('vf-password',
          h('input', { id: 'auth-password', name: 'password', required: true,
            autoComplete: signup ? 'new-password' : 'current-password', type: reveal ? 'text' : 'password',
            value: password, onChange: e => setPassword(e.target.value) }),
          button('vf-eye', () => show(v => !v), eye, { 'aria-label': reveal ? 'Hide password' : 'Show password' }))),
        err && h('p', { className: 'vf-error', role: 'alert' }, err),
        h('button', { type: 'submit', className: 'vf-primary', disabled: busy },
          linkText(busy && authSource === 'email' ? 'Please wait…' : signup ? 'Create account' : 'Log in'))),
      !signup && group(box('vf-divider', 'or'),
        button('vf-google', google, group(googleLogo(), busy && authSource === 'google' ?
          'Opening demo…' : 'Continue with Google', h('span', null, 'Demo')), { disabled: busy })),
      box('vf-switch', signup ? 'Already have an account? ' : 'New to Lambo Web? ',
        button('vf-link', () => { show(false); switchMode(signup ? 'login' : 'signin'); },
          signup ? 'Log in' : 'Sign up', { disabled: busy })));
  }

  function ProjectOrder({ project, close, ask, Cover }) {
    const [notes, setNotes] = useState('');
    const [reference, setReference] = useState('');
    const heading = useRef(null);
    useEffect(() => { if (reference) heading.current?.focus(); }, [reference]);
    const name = project.name;
    const amount = project.priceFormatted || '₱' + Number(project.price).toLocaleString('en-PH');
    return h(Modal, { titleId:'vf-order-title', className:'vf-order', close },
      wordmark(),
      h('h2', { id:'vf-order-title', tabIndex:-1, ref:heading }, reference ? 'Sample order complete' : 'Review your order'),
      box('vf-order-item', h(Cover, {project, compact:true, eager:true}),
        box('', h('strong',null,name), h('p',null,amount))),
      reference ? group(h('p', {role:'status'}, 'Demo reference ', h('strong',null,reference)),
        notes && h('p', {className:'vf-message'}, notes),
        h('p', {className:'vf-sub'}, 'This was a practice order. No payment or order was sent to the studio.'),
        button('vf-primary', () => ask(notes), linkText('Ask the studio')),
        button('vf-link', close, 'Back to browsing'))
      : h('form', {onSubmit:e => {
          e.preventDefault();
          setReference('LW-' + Math.floor(100000 + Math.random()*900000));
        }},
        field('vf-order-notes', 'Project notes (optional)', h('textarea', { name:'notes', id:'vf-order-notes',
          rows:3, maxLength:1200, placeholder:'Add your business name or a feature you need…',
          value:notes, onChange:e=>setNotes(e.target.value) })),
        h('p', {className:'vf-sub'}, 'Try the order process with sample details. For a real inquiry, send your notes to the studio by email.'),
        h('button', {type:'submit', className:'vf-primary'}, linkText('Try a sample order')),
        button('vf-link', () => ask(notes), 'Prepare an email inquiry')));
  }

  function Contact({ close, project, notes = '' }) {
    const [draft, setDraft] = useState(null);
    const [notice, setNotice] = useState('');
    const form = useRef(null);
    const review = useRef(null);
    useEffect(() => { if (draft) review.current?.focus(); }, [draft]);
    async function copy(value, label) {
      try {
        await navigator.clipboard.writeText(value);
        setNotice(label + ' copied.');
      } catch { setNotice('Select the text and copy it manually.'); }
    }
    function prepare(event) {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const value = name => String(formData.get(name) || '').trim();
      if (!value('name') || !value('message')) {
        setNotice('Enter your name and a short message.');
        return;
      }
      const topic = value('service') || 'Project inquiry';
      const body = value('message') + '\n\n' + value('name') + '\n' + value('email');
      setDraft({ topic, body, url: 'mailto:' + studioEmail + '?subject=' + encodeURIComponent(topic) + '&body=' + encodeURIComponent(body) });
      setNotice('');
    }
    return h(Modal, { titleId: 'contact-modal-title', className: 'vf-contact', close },
      h('div', { className: 'vf-contact-layout', 'data-testid': 'contact-modal-view' },
        box('vf-invite', wordmark(),
          h('h2', { id: 'contact-modal-title', tabIndex: -1 }, 'Let’s talk', h('span', null, '.')),
          h('p', null, 'Tell us what you’re building, or ask about a design you’ve seen.')),
        box('vf-brief',
          h('h3', { ref: review, tabIndex: -1 }, draft ? 'Review your email' : 'Project inquiry'),
          h('form', { onSubmit: prepare, ref: form, hidden: !!draft },
            box('vf-pair',
              field('contact-name', 'Your name', h('input', { id: 'contact-name', name: 'name', autoComplete: 'name', required: true, maxLength: 100 })),
              field('contact-email', 'Email address', h('input', { id: 'contact-email', name: 'email', autoComplete: 'email', type: 'email', spellCheck: false, autoCapitalize: 'none', required: true, placeholder: 'you@example.com' }))),
            field('contact-service', 'What do you need?', h('select', { id: 'contact-service', name: 'service', defaultValue: project || '' },
              h('option', { value: '' }, 'I’m still deciding'), project && h('option', { value: project }, project),
              ...services.map(s => h('option', { key: s, value: s }, s)))),
            field('contact-message', 'Message', h('textarea', { id: 'contact-message', name: 'message', defaultValue: notes, rows: 5, required: true, maxLength: 1200,
              placeholder: project ? 'What would you like to know about this project?' : 'What do you want to build, and who will use it?' })),
            h('button', { type: 'submit', className: 'vf-primary' }, linkText('Review email')),
            h('p', { className: 'vf-hint' }, 'You’ll send the message from your email app.')),
          draft && box('vf-review',
            h('p', null, 'To ', h('strong', null, studioEmail)), h('h4', null, draft.topic),
            h('p', { className: 'vf-message' }, draft.body),
            h('a', { className: 'vf-primary', href: draft.url }, linkText('Open email app', 'upRight')),
            box('vf-buttons', button('vf-link', () => { setDraft(null); setNotice('');
              requestAnimationFrame(() => form.current?.elements.namedItem('message')?.focus()); }, 'Edit message'),
              button('vf-link', () => copy(draft.body, 'Message'), 'Copy message')),
            h('p', { className: 'vf-hint' }, 'Send it in your email app, or copy the text into Messenger.')),
          h('div', { role: 'status', className: 'vf-notice' }, notice)),
        h('address', { className: 'vf-channels' },
          box('', h('span', null, 'Email'), box('vf-email', h('a', { href: 'mailto:' + studioEmail }, studioEmail),
            button('', () => copy(studioEmail, 'Email address'), h('svg', { width: 17, height: 17, viewBox: '0 0 24 24',
              'aria-hidden': true, stroke: 'currentColor', fill: 'none', strokeWidth: 1.7 },
              h('path', { d: 'M8 8h13v13H8zM16 5V3H3v13h2' })), { 'aria-label': 'Copy email address' }))),
          box('', h('span', null, 'Messenger'), h('a', { href: 'https://m.me/LamboWebPH', target: '_blank',
            rel: 'noreferrer' }, linkText('Message Lambo Web', 'upRight'))),
          box('', h('span', null, 'Studio hours'), 'Mon–Sat, 9 AM–6 PM (PHT)'))));
  }
  return { Account, Contact, ProjectOrder };
}
