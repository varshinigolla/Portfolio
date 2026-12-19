const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const sections = [...document.querySelectorAll('section[id]')];
function highlight() {
  const current = sections.filter(section => section.getBoundingClientRect().top <= 140).pop();
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === '#' + current?.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlight, {passive:true});
highlight();
const filters = document.querySelector('#filters');
filters.hidden = false;
filters.onclick = event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  const kind = selected.dataset.filter;
  for (const button of filters.children) button.setAttribute('aria-pressed', String(button === selected));
  for (const card of document.querySelectorAll('[data-kind]')) {
    card.hidden = kind !== 'all' && card.dataset.kind !== kind;
  }
};


const clock = document.querySelector('#clock');
const localTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', hourCycle: 'h23',
  hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'short'
});
const sparks = document.querySelector('#sparks');
for (let i = 0; i < 36; i++) {
  const ray = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  const angle = Math.PI * (i / 35 * 1.25 - .125);
  const range = 30 + Math.random() * 65;
  const x = Math.cos(angle) * range;
  const y = -Math.sin(angle) * range;
  ray.setAttribute('x2', x * .15);
  ray.setAttribute('y2', y * .15);
  ray.setAttribute('stroke', i % 2 ? '#ffac40' : '#fff2c4');
  ray.setAttribute('stroke-width', 1.8);
  ray.style.setProperty('--dx', x + 'px');
  ray.style.setProperty('--dy', y + 'px');
  ray.style.animationDelay = -Math.random() * .6 + 's';
  sparks.append(ray);
}
const motion = document.querySelector('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let timer;
function setMotion(playing) {
  document.documentElement.classList.toggle('paused', !playing);
  document.documentElement.classList.toggle('playing', playing);
  motion.textContent = playing ? 'Ⅱ' : '▶';
  motion.title = playing ? 'Pause motion' : 'Play motion';
  motion.setAttribute('aria-label', motion.title);
  cancelAnimationFrame(animationFrame);
  if (playing) frame();
  else if (reduced.matches) renderPortrait();
  clearInterval(timer);
  clock.textContent = playing ? localTime.format(new Date()) : 'New York';
  if (playing) timer = setInterval(() => clock.textContent = localTime.format(new Date()), 1000);
}
// Solve the two arm angles for each scan height so the nozzle stays on the cut.
let animationFrame;
const [upper, fore, wrist, scan, weld, exposure, badge] =
  ['upper','fore','wrist','scan','weld','exposure','badge'].map(id => document.getElementById(id));
function pose(y) {
  const dx = 204 - 93, dy = y - 338, a = 151, b = 146;
  const elbow = Math.acos((dx*dx + dy*dy - a*a - b*b) / (2*a*b));
  const shoulder = Math.atan2(dy, dx) - Math.atan2(b*Math.sin(elbow), a + b*Math.cos(elbow));
  const x = 93 + a*Math.cos(shoulder);
  const h = 338 + a*Math.sin(shoulder);
  upper.setAttribute('transform', 'translate(93 338) rotate(' + shoulder*180/Math.PI + ')');
  fore.setAttribute('transform', 'translate(' + x + ' ' + h + ') rotate(' + (shoulder+elbow)*180/Math.PI + ')');
  wrist.setAttribute('transform', 'translate(204 ' + y + ')');
}
const clamp = n => Math.min(1,Math.max(0,n));
const smooth = n => n*n*(3-2*n);
const belt = document.querySelector('#parts');
function renderPortrait() {
  const playing = document.documentElement.classList.contains('playing');
  const cycle = belt.getAnimations()[0];
  if (!playing && !cycle) {
    pose(284);
    exposure.setAttribute('height',322);
    scan.setAttribute('opacity',0);
    badge.setAttribute('opacity',1);
    return;
  }
  const t = ((cycle?.currentTime || 0) % 9000) / 9000;
  const progress = clamp(t/.42);
  const y = 66 + 318*progress;
  pose(y - 318*smooth(clamp((t-.76)/.24)));
  exposure.setAttribute('height',progress === 1 ? 322 : y-64);
  badge.setAttribute('opacity',clamp((1-t)/.075));
  scan.setAttribute('transform','translate(0 '+y+')');
  scan.setAttribute('opacity',clamp((.43-t)/.02));
  const sparkX = 249 + 143*(1-Math.cos(progress*10*Math.PI));
  weld.setAttribute('transform','translate('+sparkX+' 0)');
}
function frame() {
  if (document.documentElement.classList.contains('playing')) {
    renderPortrait();
    animationFrame = requestAnimationFrame(frame);
  }
}
setMotion(!reduced.matches);
motion.onclick = () => setMotion(document.documentElement.classList.contains('paused'));
reduced.onchange = () => setMotion(!reduced.matches);

const eventViewer = document.querySelector('#event-viewer');
const enlargedPhoto = eventViewer.querySelector('img');
for (const button of document.querySelectorAll('.event-photo')) {
  button.addEventListener('click', () => {
    const photo = button.querySelector('img');
    enlargedPhoto.src = photo.src;
    enlargedPhoto.alt = photo.alt;
    eventViewer.showModal();
  });
}
eventViewer.addEventListener('click', event => {
  if (event.target === eventViewer) eventViewer.close();
});
