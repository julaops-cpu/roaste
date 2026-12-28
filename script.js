// Меню, кошик, столик, оплата, анімації
class Site extends DCLogic {
constructor(props) {
super(props);
this.state = { tab: 0, pick: -1, cart: {}, order: false, step: 0, sent: false, way: 0, pay: 0, table: '', tableOpen: false, draft: '', tableError: '', addr: '', bw: [0, 0, 0], bg: [0, 0, 0], name: '', phone: '', error: '' };
this.about = (n) => { this.el = n; };
this.sub = (n) => { this.line = n; };
this.menuRef = (n) => { this.menu = n; };
this.films = [];
// відео грає лише те, яке видно: широке на компʼютері, вертикальне на телефоні
this.roll = () => this.films.forEach((n) => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (still || n.away || getComputedStyle(n).display === 'none') { n.pause(); return; }
const start = n.play();
if (start) start.catch(() => {});
});
// відео грає лише тоді, коли його видно на екрані
this.shipRef = (n) => { this.ship = n; };
this.near = new IntersectionObserver((list) => { list.forEach((e) => { e.target.away = !e.isIntersecting; }); this.roll(); }, { rootMargin: '200px 0px' });
this.film = (n) => {
if (!n) { this.films = []; this.near.disconnect(); return; }
n.away = true;
n.muted = true; n.loop = true; n.playsInline = true;
this.films.push(n);
this.near.observe(n);
};
this.tableInput = (n) => { if (n && !this.tableEl) n.focus({ preventScroll: true }); this.tableEl = n; };
}
componentDidMount() {
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let queued = 0;
const draw = () => {
queued = 0;
if (!this.el) return;
const b = this.el.getBoundingClientRect(), vh = window.innerHeight;
const t = calm.matches ? 0 : Math.max(-1, Math.min(1, (b.top + b.height / 2 - vh / 2) / ((vh + b.height) / 2)));
const k = window.innerWidth < 860 ? .6 : 1;
this.el.querySelectorAll('[data-move]').forEach((n) => { n.style.translate = '0px ' + (t * k * n.dataset.move).toFixed(1) + 'px'; });
};
const rows = this.line ? [...this.line.children].map((n, i) => {
const a = n.animate(calm.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 600 + i * 600, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
a.pause();
return a;
}) : [];
const seen = new IntersectionObserver(([e]) => rows.forEach((a) => { if (e.isIntersecting) a.play(); else { a.pause(); a.currentTime = 0; } }));
if (this.line) seen.observe(this.line);
const wide = matchMedia('(min-width: 861px)');
wide.addEventListener('change', this.roll);
calm.addEventListener('change', this.roll);
this.roll();
const ask = () => { if (!queued) queued = requestAnimationFrame(draw); };
document.addEventListener('scroll', ask, { capture: true, passive: true });
window.addEventListener('resize', ask);
calm.addEventListener('change', ask);
this.stop = () => { wide.removeEventListener('change', this.roll); calm.removeEventListener('change', this.roll); seen.disconnect(); rows.forEach((a) => a.cancel()); cancelAnimationFrame(queued); document.removeEventListener('scroll', ask, { capture: true }); window.removeEventListener('resize', ask); calm.removeEventListener('change', ask); };
ask();
}
componentWillUnmount() { if (this.stop) this.stop(); }
renderVals() {
const st = this.state, items = [["Еспресо", 60], ["Американо", 65], ["Лате", 85], ["Капучино", 80], ["Раф", 95], ["Флет-вайт", 90], ["Фісташкова сфера", 165], ["Шоколадний фондан", 145], ["Тирамісу", 140], ["Наполеон", 130], ["Карамельний чизкейк", 135], ["Апельсиновий чизкейк", 145], ["Карамельний тарт", 140], ["Шоколадне морозиво", 110]];
const MAX = 10; // найбільша кількість однієї позиції
const cap = (n) => ({ full: n >= MAX, stop: n >= MAX ? 'true' : 'false', dim: n >= MAX ? '.35' : '1' });
const change = (i, d) => () => { this.added = Date.now(); this.setState((q) => ({ cart: { ...q.cart, [i]: Math.min(MAX, Math.max(0, (q.cart[i] || 0) + d)) } })); };
const o = {}, lines = [];
let count = 0, total = 0;
items.forEach(([name, price], i) => {
const n = st.cart[i] || 0;
o['i' + i] = { n, ...cap(n), none: n === 0, some: n > 0, plus: change(i, 1), minus: change(i, -1), on: n > 0 || st.pick === i ? 'yes' : 'no',
pick: (e) => { if (e.target.closest('button')) this.setState({ pick: -1 }); else this.setState((q) => ({ pick: q.pick === i ? -1 : i })); } };
if (n) { lines.push({ name, n, ...cap(n), sum: n * price, plus: change(i, 1), minus: change(i, -1) }); count += n; total += n * price; }
});
const drinks = count;
const packs = [["Бразилія", 290, 1050], ["Колумбія", 320, 1160], ["Ефіопія", 360, 1300]], weights = ['250 г', '1 кг'], grinds = ['у зернах', 'для еспресо', 'для турки', 'для фільтра'], g = {};
packs.forEach(([name, small, big], i) => {
const w = st.bw[i], key = (a, b) => 'b' + i + a + b, now = key(w, st.bg[i]), n = st.cart[now] || 0;
const put = (k, v) => () => this.setState((q) => ({ [k]: q[k].map((x, j) => (j === i ? v : x)) }));
let any = 0;
[small, big].forEach((price, a) => grinds.forEach((grind, b) => {
const k = key(a, b), m = st.cart[k] || 0;
if (!m) return;
any += m; count += m; total += m * price;
lines.push({ name: name + ', ' + weights[a] + ', ' + grind, n: m, ...cap(m), sum: m * price, plus: change(k, 1), minus: change(k, -1) });
}));
g['p' + i] = { price: w ? big : small, n, ...cap(n), none: n === 0, some: n > 0, on: any ? 'yes' : 'no', plus: change(now, 1), minus: change(now, -1), grind: String(st.bg[i]), setGrind: (e) => put('bg', Number(e.target.value))(), w0: put('bw', 0), w1: put('bw', 1), on0: w === 0, on1: w === 1, bg0: w ? 'transparent' : '#EBD9BC', bg1: w ? '#EBD9BC' : 'transparent', ink0: w ? '#EBD9BC' : '#2B1D16', ink1: w ? '#2B1D16' : '#EBD9BC' };
});
const post = count > 0 && drinks === 0, byPost = post && st.way === 0, atTable = !post && st.way === 0, phoneBad = st.phone.replace(/\D/g, '').length < 9;
const word = count % 10 === 1 && count % 100 !== 11 ? 'позиція' : count % 10 > 1 && count % 10 < 5 && (count % 100 < 10 || count % 100 > 20) ? 'позиції' : 'позицій';
const tab = this.state.tab, show = (i) => (tab === 0 || tab === i ? 'block' : 'none');
return {
about: this.about, sub: this.sub, menuRef: this.menuRef, max: MAX, film: this.film, ...this.hours(), o, g, lines, total, count: count + ' ' + word,
bar: count > 0 && !st.order, panel: st.order, editing: !st.sent && st.step === 0, form: !st.sent && st.step === 1, filled: count > 0, moreLabel: count ? 'Замовити ще' : 'Перейти до меню', sent: st.sent, name: st.name, phone: st.phone, error: st.error,
orderTitle: st.sent ? 'Дякуємо, ' + st.name.trim() : st.step ? 'Оформлення' : count ? 'Ваше замовлення' : 'Тут поки порожньо',
sentText: count + ' ' + word + ' на ' + total + ' ₴, ' + (st.pay === 0 ? 'оплата карткою' : byPost ? 'оплата при отриманні' : 'оплата готівкою') + '. ' + (byPost ? 'Надішлемо Новою поштою: ' + st.addr.trim() + '. Зателефонуємо, щоб підтвердити.' : st.way ? 'Зателефонуємо, щойно буде готово. Підходьте до стійки й забирайте.' : 'Принесемо до столика № ' + st.table + '.'),
openOrder: () => { if (Date.now() - (this.added || 0) > 600) this.setState({ order: true, step: 0 }); },
closeOrder: () => this.setState(st.sent ? { order: false, step: 0, sent: false, cart: {} } : { order: false, step: 0, error: '' }),
more: () => { this.setState({ order: false, step: 0 }); this.toMenu(); },
reset: () => { this.setState({ order: false, step: 0, sent: false, cart: {}, tab: atTable && tab === 3 ? 0 : tab }); this.toMenu(); },
toForm: () => this.setState({ step: 1, error: '' }), toList: () => this.setState({ step: 0, error: '' }),
atTable, byPost, needPhone: !atTable, addr: st.addr, setAddr: (e) => this.setState({ addr: e.target.value, error: '' }),
postNote: total >= 1000 ? 'Доставка безкоштовна.' : 'Доставка за тарифом пошти. До безкоштовної бракує ' + (1000 - total) + ' ₴.',
seated: Number(st.table) > 0, tableOpen: st.tableOpen, draft: st.draft, tableError: st.tableError, tableInput: this.tableInput,
openTable: () => this.setState({ tableOpen: true, draft: st.table, tableError: '' }), closeTable: () => this.setState({ tableOpen: false }),
setDraft: (e) => this.setState({ draft: e.target.value.replace(/\D/g, '').slice(0, 3), tableError: '' }),
saveTable: (e) => {
e.preventDefault();
if (!Number(st.draft)) { this.setState({ tableError: 'Впишіть номер столика, він є на столі.' }); return; }
this.setState({ table: st.draft, way: 0, tableOpen: false, tab: tab === 3 ? 0 : tab });
if (this.menu) this.menu.scrollIntoView({ block: 'start' });
},
 table: st.table, setTable: (e) => this.setState({ table: e.target.value.replace(/\D/g, '').slice(0, 3), error: '' }),
pays: ['Карткою', byPost ? 'При отриманні' : 'Готівкою'].map((label, i) => ({ label, on: i === st.pay, bg: i === st.pay ? '#EBD9BC' : 'transparent', ink: i === st.pay ? '#2B1D16' : '#EBD9BC', pick: () => this.setState({ pay: i }) })),
payNote: st.pay === 0 ? 'Оплата онлайн одразу: картка, Apple Pay або Google Pay.' : byPost ? 'Заплатите на пошті, коли забиратимете посилку.' : atTable ? 'Розрахуєтесь, коли принесемо замовлення.' : 'Розрахуєтесь на касі, коли забиратимете.',
sendLabel: st.pay === 0 ? 'Сплатити ' + total + ' ₴' : 'Підтвердити замовлення', againLabel: atTable ? 'Замовити ще до столика' : 'Повернутися до меню',
setName: (e) => this.setState({ name: e.target.value, error: '' }), setPhone: (e) => this.setState({ phone: e.target.value, error: '' }),
ways: [post ? 'Нова пошта' : 'До столика', 'Заберу сам'].map((label, i) => ({ label, on: i === st.way, bg: i === st.way ? '#EBD9BC' : 'transparent', ink: i === st.way ? '#2B1D16' : '#EBD9BC', pick: () => this.setState({ way: i, error: '' }) })),
send: (e) => {
e.preventDefault();
const error = !count ? 'Додайте хоча б одну позицію.' : atTable && !Number(st.table) ? 'Впишіть номер столика, щоб ми знали, куди нести.' : !st.name.trim() ? 'Напишіть імʼя.' : !atTable && phoneBad ? 'Перевірте номер телефону: у ньому замало цифр.' : byPost && !st.addr.trim() ? 'Впишіть місто й відділення.' : '';
this.setState({ error, sent: !error });
}, coffee: show(1), sweets: show(2), grains: show(3), shipRef: this.shipRef,
// доставка стосується лише зерен, тому відкриває цей розділ меню
toShip: () => { if (tab === 1 || tab === 2) { this.setState({ tab: 3 }); setTimeout(() => { if (this.ship) this.ship.scrollIntoView({ block: 'start' }); }, 80); } },
tabs: ['Усе', 'Кава', 'Десерти', 'Кава в зернах'].map((label, i) => ({ label, on: i === tab, bg: i === tab ? '#EBD9BC' : 'transparent', ink: i === tab ? '#2B1D16' : '#FFF9F0', pick: () => this.setState({ tab: i }) }))
};
}
toMenu() {
const m = this.menu;
if (!m) return;
const b = m.getBoundingClientRect(), vh = window.innerHeight;
if (b.top > vh * .6 || b.bottom < vh * .4) m.scrollIntoView({ block: 'start' });
}
hours() {
const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Kyiv' }));
const h = { from: 420, to: 1200, a: '7:00', b: '20:00' };
const m = now.getHours() * 60 + now.getMinutes();
if (m >= h.from && m < h.to) return { status: 'Відкрито зараз', until: 'до ' + h.b };
return { status: 'Зараз зачинено', until: 'з ' + h.a };
}
}

mount(Site);
