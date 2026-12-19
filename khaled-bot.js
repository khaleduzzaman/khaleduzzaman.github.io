/* Avi assistant: guided enquiry chat that builds a structured message and opens it in WhatsApp.
   Nothing is stored or sent anywhere except the WhatsApp chat the visitor opens themselves. */
(function () {
  'use strict';
  var WA_NUMBER = '60172429670';

  var ROBOT = '<svg class="kb-robot" viewBox="0 0 64 64" aria-hidden="true"><g class="kb-dance">' +
    '<g class="kb-arm-l"><path d="M17 40 Q9 44 8 51" stroke="#dbe4ff" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="8" cy="52" r="3.6" fill="#fff"/></g>' +
    '<g class="kb-arm-r"><path d="M47 40 Q55 34 56 25" stroke="#dbe4ff" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="56" cy="23.5" r="3.8" fill="#fff"/></g>' +
    '<rect x="22" y="38" width="20" height="15" rx="6" fill="#dbe4ff"/><circle cx="32" cy="45.5" r="2.6" fill="#4ade80"/>' +
    '<g class="kb-head"><g class="kb-ant"><line x1="32" y1="9" x2="32" y2="3.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="3.5" r="3" fill="#4ade80"/></g>' +
    '<rect x="15" y="9" width="34" height="28" rx="11" fill="#fff"/>' +
    '<rect x="19" y="14" width="26" height="17" rx="8" fill="#0b1b4d"/>' +
    '<g class="kb-eyes"><ellipse class="kb-eye" cx="27" cy="22" rx="3" ry="3.4" fill="#5eead4"/><ellipse class="kb-eye" cx="37" cy="22" rx="3" ry="3.4" fill="#5eead4"/></g>' +
    '<path d="M28 27 q4 3 8 0" stroke="#5eead4" stroke-width="2" fill="none" stroke-linecap="round"/></g>' +
    '</g></svg>';
  var ICON_SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  var ICON_RESET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
  var ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.1-4.7-4.1-4.9-4.3-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.4.1.1.1.6-.1 1.2Z"/></svg>';

  var BUDGET = { key: 'budget', label: 'Budget', q: 'Roughly what budget do you have in mind?', options: ['Under US$300', 'US$300 – 1,000', 'US$1,000 – 3,000', 'US$3,000+', 'Not sure yet'] };
  var TIMELINE = { key: 'timeline', label: 'Timeline', q: 'When do you need it?', options: ['As soon as possible', 'Within 2 weeks', 'Within 1 month', '2–3 months', 'Flexible'] };

  var SERVICES = [
    { id: 'app', emoji: '📱', name: 'App Development', desc: 'Mobile apps, web apps, SaaS platforms and custom software',
      steps: [
        { key: 'type', label: 'Project type', q: 'Great choice! What do you want to build?', options: ['Mobile app', 'Web app', 'SaaS platform', 'Custom software'] },
        { key: 'stage', label: 'Current stage', q: 'Where are you starting from?', options: ['Just an idea', 'I have designs or a plan', 'Improve an existing app'] },
        { key: 'users', label: 'Main users', q: 'Who will mainly use it?', options: ['My customers', 'My staff', 'Both'] },
        BUDGET, TIMELINE] },
    { id: 'web', emoji: '🌐', name: 'Website Development', desc: 'Business websites, e-commerce, portfolios and web platforms',
      steps: [
        { key: 'type', label: 'Website type', q: 'What kind of website do you need?', options: ['Business website', 'E-commerce shop', 'Portfolio', 'Web platform or portal'] },
        { key: 'pages', label: 'Size', q: 'About how many pages?', options: ['1–5 pages', '6–15 pages', 'More than 15', 'Not sure'] },
        { key: 'domain', label: 'Domain & hosting', q: 'Do you already have a domain name and hosting?', options: ['Yes, both', 'Domain only', 'No, I need help', 'Not sure'] },
        { key: 'lang', label: 'Languages', q: 'Which languages should the site use?', options: ['English', 'Bangla', 'English + Bangla', 'English + Malay', 'Other'] },
        BUDGET, TIMELINE] },
    { id: 'docs', emoji: '📄', name: 'Document & Academic Services', desc: 'Research and thesis support, proposals, reports, CVs and documentation',
      note: 'For academic work I give guidance, editing, formatting and data analysis support, so the work you submit stays your own.',
      steps: [
        { key: 'type', label: 'Document type', q: 'Which document do you need help with?', options: ['Research paper guidance & editing', 'Thesis support', 'Proposal', 'Business report', 'CV & cover letter', 'Technical documentation'] },
        { key: 'help', label: 'Help needed', q: 'What kind of help do you need?', options: ['Structure & planning', 'Editing & proofreading', 'Formatting & references', 'Data analysis', 'Writing from my notes (business documents)'] },
        { key: 'level', label: 'Purpose', q: 'What is it for?', options: ['University / research', 'Job application', 'Business', 'Other'] },
        { key: 'deadline', label: 'Deadline', q: 'What is your deadline?', options: ['Within 3 days', 'Within 1 week', 'Within 2–4 weeks', 'Flexible'] }] },
    { id: 'design', emoji: '🎨', name: 'UI/UX & Design', desc: 'Website interfaces, dashboards, branding and graphic design',
      steps: [
        { key: 'type', label: 'Design type', q: 'What should I design?', options: ['Website UI', 'Mobile app UI', 'Dashboard', 'Branding & logo', 'Social media graphics'] },
        { key: 'brand', label: 'Existing brand', q: 'Do you already have a logo and brand colours?', options: ['Yes', 'Partly', 'No, start fresh'] },
        { key: 'output', label: 'Deliverable', q: 'What do you need at the end?', options: ['Design files only', 'Design + build it', 'Not sure'] },
        BUDGET, TIMELINE] },
    { id: 'ai', emoji: '🤖', name: 'AI & Automation', desc: 'AI integration, chatbots, business automation and workflows',
      steps: [
        { key: 'type', label: 'Solution', q: 'What would you like to automate?', options: ['Website or WhatsApp chatbot', 'WhatsApp messages & reminders', 'Reports & data entry', 'Add AI to my existing system', 'A whole workflow'] },
        { key: 'tools', label: 'Current tools', q: 'What do you use today?', options: ['Excel / Google Sheets', 'A CRM or software', 'WhatsApp', 'Mostly paper', 'Other'] },
        { key: 'volume', label: 'Team size', q: 'How many people would use it?', options: ['Just me', '2–10', '11–50', '50+'] },
        BUDGET, TIMELINE] },
    { id: 'consult', emoji: '💼', name: 'Business & IT Consulting', desc: 'Digital transformation, technical consulting and business solutions',
      steps: [
        { key: 'area', label: 'Area', q: 'Which area do you need advice on?', options: ['Digital transformation', 'Choosing or fixing software', 'Fintech & remittance operations', 'Compliance documents (KYC, AML/CFT)', 'Product & SaaS strategy'] },
        { key: 'business', label: 'Business type', q: 'What kind of business are you?', options: ['Startup', 'Small business', 'Money services / remittance', 'Education / agency', 'Other'] },
        { key: 'format', label: 'Format', q: 'How would you like to work together?', options: ['One-off call', 'A written plan', 'Ongoing support'] },
        TIMELINE] },
    { id: 'custom', emoji: '✨', name: 'Custom Projects', desc: 'Any other technical, professional or business requirement',
      steps: [
        { key: 'kind', label: 'Project kind', q: 'Tell me a little about it. Which is closest?', options: ['Technical', 'Business', 'Data or research', 'Something else'] },
        BUDGET, TIMELINE] }
  ];

  var TAIL = [
    { key: 'details', label: 'Requirements', q: 'Please describe what you need in a few sentences. Goals, features, examples you like: anything that helps.', input: 'text', min: 10, skip: "I'll explain on WhatsApp" },
    { key: 'name', label: 'Name', q: 'Thanks! What is your name?', input: 'text', min: 2 },
    { key: 'contact', label: 'Phone / email', q: 'What is the best phone number (with country code) or email to reach you?', input: 'contact' },
    { key: 'company', label: 'Company', q: 'Company or organisation name? (optional)', input: 'text', min: 1, skip: 'Skip' },
    { key: 'prefer', label: 'Preferred contact', q: 'How would you like me to reply?', options: ['WhatsApp', 'Email', 'Phone call'] }
  ];

  var state, root, panel, log, form, input, sendBtn, err, hello, launch, tipText, tipTimer, actTimer, lastPoint = null, lastMove = 0, seen = {};

  /* Proactive tips: chosen by the part of the page under the mouse (or in view on phones), shown in order. */
  var TIPS = {
    start: ["Hi, I'm Avi 👋 What do you need? How can I help you?", 'Need an app, a website or an automation? Get a quote in 2 minutes.', 'Tap me and tell me about your project. I will send it to Khaleduzzaman.'],
    'avigo-education': ['Running a coaching centre? Your first month of Avigo Education is free.', 'Fees, attendance and results in one app, in Bangla. Want to try it?'],
    'avigo-reach': ['Got a big customer list? Avigo Reach turns it into WhatsApp campaigns.', 'Want a 30-day Avigo Reach pilot? Tap me to book a demo.'],
    'msb-compliance': ['Running a remittance business? Get your KYC and AML/CFT policies written.', 'Need a Bank Negara-aligned agent SOP? Ask me for a quote.'],
    services: ['Not sure which service fits? Tap me and I will help you choose.', 'Fixed price and a written plan before any work starts. Ask me!'],
    contact: ['Faster than email: send your enquiry to WhatsApp through me.', 'Tell me what you need and get a reply within a day.'],
    people: ['Want to work with Khaleduzzaman? Tell me what you need.', 'Hiring for a role or a project? I can pass it on right away.'],
    work: ['Like what you see? Khaleduzzaman can build something similar for you.', 'Want an app like these for your business? Tap me.'],
    research: ['Need research guidance or data analysis? Ask me.', 'Requirements to sort out? The pipeline can help. Tap me.'],
    cv: ['Hiring? Tell me about the role and I will pass it on.', 'Prefer a quick chat over email? Tap me.']
  };
  var SECTION_TIPS = { products: 'start', about: 'people', journey: 'people', experience: 'people', skills: 'people', highlights: 'work', ventures: 'work', projects: 'work', research: 'research', cv: 'cv', contact: 'contact', services: 'services', 'avigo-education': 'avigo-education', 'avigo-reach': 'avigo-reach', 'msb-compliance': 'msb-compliance' };
  var ACTS = ['kb-act-dance', 'kb-act-look', 'kb-act-jump', 'kb-act-dance'];

  function sectionAt(x, y) {
    var n = document.elementFromPoint(x, y), hit = null;
    while (n && n !== document.body) { if (n.id && SECTION_TIPS[n.id]) { hit = n.id; break; } n = n.parentElement; }
    return hit;
  }
  function currentTopic() {
    var id = null;
    if (lastPoint && Date.now() - lastMove < 15000) id = sectionAt(lastPoint[0], lastPoint[1]);
    if (!id) id = sectionAt(innerWidth / 2, innerHeight * 0.45);
    return (id && SECTION_TIPS[id]) || 'start';
  }
  function nextTip() {
    var topic = currentTopic(), list = TIPS[topic], i = seen[topic] || 0;
    seen[topic] = i + 1;
    return list[i % list.length];
  }
  function trackPointer() {
    var raf = 0;
    document.addEventListener('mousemove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; lastPoint = [e.clientX, e.clientY]; lastMove = Date.now(); });
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { clearTimeout(tipTimer); hideTip(); } else schedule(4000); });
  }
  function setAct(cls) {
    root.classList.remove('kb-wave', 'kb-act-dance', 'kb-act-look', 'kb-act-jump');
    if (cls) root.classList.add(cls);
  }
  function hideTip() { hello.classList.remove('show'); setAct(null); }
  function schedule(ms) { clearTimeout(tipTimer); tipTimer = setTimeout(cycle, ms); }
  // One cycle: wave and say a tip (about 4.5 s), then do something else (about 3 s), then the next tip.
  function cycle() {
    if (!root || root.classList.contains('kb-open') || document.hidden) return;
    tipText.textContent = nextTip();
    setAct('kb-wave'); hello.classList.add('show');
    tipTimer = setTimeout(function () {
      hello.classList.remove('show');
      setAct(ACTS[Math.floor(Math.random() * ACTS.length)]);
      tipTimer = setTimeout(function () { setAct(null); tipTimer = setTimeout(cycle, 600); }, 2600);
    }, 4500);
  }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function scroll() { requestAnimationFrame(function () { log.scrollTop = log.scrollHeight; }); }
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

  function bot(text, cb, delay) {
    var t = el('div', 'kb-typing'); t.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(t); scroll();
    setTimeout(function () { t.remove(); log.appendChild(el('div', 'kb-msg kb-bot', text)); scroll(); if (cb) cb(); }, delay == null ? 550 : delay);
  }
  function me(text) { log.appendChild(el('div', 'kb-msg kb-me', text)); scroll(); }
  function clearChips() { var c = log.querySelectorAll('.kb-chips'); for (var i = 0; i < c.length; i++) c[i].remove(); }

  function chips(list, onPick, opts) {
    var wrap = el('div', 'kb-chips');
    list.forEach(function (o) {
      var b = el('button', 'kb-chip' + (opts && opts.svc ? ' kb-svc' : '') + (o.ghost ? ' kb-ghost' : ''));
      b.type = 'button';
      if (opts && opts.svc) {
        var em = el('em', null, o.emoji), sp = el('span'); sp.appendChild(document.createTextNode(o.name)); sp.appendChild(el('small', null, o.desc));
        b.appendChild(em); b.appendChild(sp);
      } else b.textContent = o.label || o;
      b.addEventListener('click', function () { clearChips(); onPick(o); });
      wrap.appendChild(b);
    });
    log.appendChild(wrap); scroll();
  }

  function setInput(on, placeholder) {
    input.disabled = !on; sendBtn.disabled = !on; input.value = ''; err.textContent = '';
    input.placeholder = on ? (placeholder || 'Type your answer…') : 'Choose an option above';
    if (on) setTimeout(function () { input.focus(); }, 50);
  }

  function start() {
    state = { svc: null, answers: [], i: 0, steps: [], awaiting: null };
    log.innerHTML = ''; setInput(false);
    bot("Hi, I'm Avi 👋 Khaleduzzaman's assistant.", function () {
      bot('What do you need? How can I help you? Pick a service:', function () {
        chips(SERVICES, pickService, { svc: true });
      });
    }, 350);
  }

  function pickService(s) {
    me(s.emoji + ' ' + s.name);
    state.svc = s; state.steps = s.steps.concat(TAIL); state.i = 0;
    if (s.note) bot(s.note, next); else next();
  }

  function next() {
    if (state.i >= state.steps.length) return summary();
    var st = state.steps[state.i];
    bot(st.q, function () {
      if (st.options) {
        setInput(false);
        chips(st.options, function (o) { me(o); answer(st, o); });
      } else {
        state.awaiting = st;
        setInput(true, st.input === 'contact' ? '+60 12 345 6789 or you@email.com' : (st.key === 'details' ? 'Describe your project…' : 'Type here…'));
        if (st.skip) chips([{ label: st.skip, ghost: true }], function (o) { state.awaiting = null; setInput(false); me(o.label); answer(st, st.key === 'details' ? '(Will explain on WhatsApp)' : '—'); });
      }
    });
  }

  function answer(st, value) { state.answers.push({ key: st.key, label: st.label, value: value }); state.i++; next(); }

  function submitText() {
    var st = state && state.awaiting; if (!st) return;
    var v = input.value.trim().replace(/\s+\n/g, '\n');
    if (st.input === 'contact') {
      var email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), digits = v.replace(/[^\d]/g, '');
      var phone = /^[+\d][\d\s()-]{6,}$/.test(v) && digits.length >= 8 && digits.length <= 15;
      if (!email && !phone) { err.textContent = 'Please enter a valid phone number (with country code) or email.'; return; }
    } else if (v.length < (st.min || 1)) {
      err.textContent = st.key === 'details' ? 'A little more detail please (at least a sentence).' : 'Please type your answer.'; return;
    }
    if (v.length > 1500) v = v.slice(0, 1500);
    clearChips(); state.awaiting = null; setInput(false); me(v); answer(st, v);
  }

  function ref() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return 'KZ-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + Math.floor(1000 + Math.random() * 9000);
  }

  function summary() {
    var id = ref(), lines = ['*New enquiry ' + id + '*', 'Service: ' + state.svc.name];
    state.answers.forEach(function (a) { if (a.key !== 'details') lines.push(a.label + ': ' + a.value); });
    var det = state.answers.filter(function (a) { return a.key === 'details'; })[0];
    if (det) lines.push('', 'Requirements:', det.value);
    lines.push('', 'Sent from ' + location.hostname + location.pathname);
    var text = lines.join('\n');
    var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);

    bot('Here is your enquiry. Tap the green button to send it to me on WhatsApp, and I will reply within one working day.', function () {
      var card = el('div', 'kb-card'); card.appendChild(el('h4', null, 'Enquiry ' + id));
      var dl = el('dl'); dl.appendChild(el('dt', null, 'Service')); dl.appendChild(el('dd', null, state.svc.name));
      state.answers.forEach(function (a) { dl.appendChild(el('dt', null, a.label)); dl.appendChild(el('dd', null, a.value)); });
      card.appendChild(dl);
      var acts = el('div', 'kb-actions');
      var wa = el('a', 'kb-wa'); wa.href = url; wa.target = '_blank'; wa.rel = 'noopener'; wa.innerHTML = ICON_WA; wa.appendChild(document.createTextNode('Send on WhatsApp'));
      var copy = el('button', 'kb-sec', 'Copy enquiry text'); copy.type = 'button';
      copy.addEventListener('click', function () {
        var done = function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy enquiry text'; }, 2000); };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { copy.textContent = 'Copy failed'; }); else copy.textContent = 'Copy not supported';
      });
      var again = el('button', 'kb-sec', 'Start a new enquiry'); again.type = 'button'; again.addEventListener('click', start);
      acts.appendChild(wa); acts.appendChild(copy); acts.appendChild(again); card.appendChild(acts);
      card.appendChild(el('p', 'kb-note', 'Nothing is saved on this website. Your details only go into the WhatsApp message you send.'));
      log.appendChild(card); scroll();
    });
  }

  var lockY = 0, locked = false, mq = window.matchMedia('(max-width: 600px)');
  function lockPage() {
    if (locked || !mq.matches) return;
    lockY = window.scrollY || window.pageYOffset; locked = true;
    document.documentElement.classList.add('kb-lock'); document.body.style.top = -lockY + 'px';
  }
  function unlockPage() {
    if (!locked) return; locked = false;
    var html = document.documentElement, sb = html.style.scrollBehavior;
    html.classList.remove('kb-lock'); document.body.style.top = '';
    html.style.scrollBehavior = 'auto'; window.scrollTo(0, lockY); html.style.scrollBehavior = sb;
  }
  // Keep the chat above the phone keyboard
  function fitViewport() {
    var vv = window.visualViewport;
    if (!vv || !mq.matches || !root.classList.contains('kb-open')) { panel.style.height = ''; panel.style.top = ''; return; }
    panel.style.height = vv.height + 'px'; panel.style.top = vv.offsetTop + 'px'; scroll();
  }

  function open() {
    lockPage(); fitViewport();
    root.classList.add('kb-open'); hideTip(); clearTimeout(tipTimer);
    launch.setAttribute('aria-expanded', 'true'); panel.setAttribute('aria-hidden', 'false');
    if (!state) start();
    setTimeout(function () { (input.disabled ? panel.querySelector('.kb-chip, .kb-close') : input).focus(); }, 250);
  }
  function close() {
    root.classList.remove('kb-open'); launch.setAttribute('aria-expanded', 'false'); panel.setAttribute('aria-hidden', 'true');
    unlockPage(); fitViewport(); launch.focus({ preventScroll: true });
    schedule(20000);
  }

  function build() {
    root = el('div', 'kb-root');
    hello = el('div', 'kb-hello'); hello.setAttribute('aria-hidden', 'true');
    tipText = el('span', 'kb-ht', ''); hello.appendChild(tipText);
    hello.appendChild(el('small', null, 'Tap to chat · quote in 2 minutes'));
    var hx = el('button', 'kb-x', '×'); hx.type = 'button'; hx.setAttribute('aria-label', 'Dismiss');
    hx.addEventListener('click', function (e) { e.stopPropagation(); hideTip(); clearTimeout(tipTimer); schedule(90000); });
    hello.appendChild(hx); hello.addEventListener('click', open);

    launch = el('button', 'kb-launch'); launch.type = 'button';
    launch.setAttribute('aria-label', 'Chat with Avi, the enquiry assistant'); launch.setAttribute('aria-expanded', 'false'); launch.setAttribute('aria-controls', 'kb-panel');
    launch.innerHTML = '<span class="kb-ring"></span>' + ROBOT + '<span class="kb-badge"></span>';
    launch.addEventListener('click', function () { root.classList.contains('kb-open') ? close() : open(); });

    panel = el('div', 'kb-panel'); panel.id = 'kb-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Avi enquiry assistant'); panel.setAttribute('aria-hidden', 'true');
    var head = el('div', 'kb-head'); var av = el('div', 'kb-av'); av.innerHTML = ROBOT;
    var who = el('div'); who.appendChild(el('b', null, 'Avi')); who.appendChild(el('span', null, "Khaleduzzaman's assistant · online"));
    var tools = el('div', 'kb-tools');
    var rs = el('button'); rs.type = 'button'; rs.setAttribute('aria-label', 'Start over'); rs.title = 'Start over'; rs.innerHTML = ICON_RESET; rs.addEventListener('click', start);
    var cl = el('button', 'kb-close'); cl.type = 'button'; cl.setAttribute('aria-label', 'Close chat'); cl.innerHTML = ICON_CLOSE; cl.addEventListener('click', close);
    tools.appendChild(rs); tools.appendChild(cl); head.appendChild(av); head.appendChild(who); head.appendChild(tools);
    log = el('div', 'kb-log'); log.setAttribute('aria-live', 'polite');
    err = el('div', 'kb-err'); err.setAttribute('role', 'alert');
    form = el('form', 'kb-form'); input = el('textarea'); input.rows = 1; input.setAttribute('aria-label', 'Your answer'); input.maxLength = 1500;
    sendBtn = el('button'); sendBtn.type = 'submit'; sendBtn.setAttribute('aria-label', 'Send'); sendBtn.innerHTML = ICON_SEND;
    form.appendChild(input); form.appendChild(sendBtn);
    form.addEventListener('submit', function (e) { e.preventDefault(); submitText(); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitText(); } });
    input.addEventListener('input', function () { err.textContent = ''; input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; });
    panel.appendChild(head); panel.appendChild(log); panel.appendChild(err); panel.appendChild(form);
    root.appendChild(panel); root.appendChild(hello); root.appendChild(launch);
    document.body.appendChild(root);
    setInput(false);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('kb-open')) close(); });
    trackPointer(); schedule(3000);
    if (window.visualViewport) { visualViewport.addEventListener('resize', fitViewport); visualViewport.addEventListener('scroll', fitViewport); }
    var onMq = function () { if (!root.classList.contains('kb-open')) return; if (mq.matches) { lockPage(); } else { unlockPage(); } fitViewport(); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
    // Any link or button marked data-khaled opens the assistant
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-khaled]'); if (t) { e.preventDefault(); open(); } });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
