// شکل‌های فصل‌های ۱۱ تا ۱۵: درخت دودویی جست‌وجو و قرمز-سیاه، درهم‌سازی،
// درهم‌سازی فاخته‌ای، درخت بازه‌ای و گراف.
import { fa, r1, svg, T, TF, L, R, C, P, ARROW_DEFS } from './figures.mjs';

const num = (s) => (/^-?\d+(\.\d+)?$/.test(String(s)) ? fa(String(s).replace('-', '−').replace('.', '٫')) : String(s));

// ================================================================ درخت دودویی
// گره: [برچسب, چپ, راست, نوع] ؛ null یعنی فرزند ندارد.
// برچسبی که با «^» شروع شود یک زیردرخت (مثلث) است. نوع: r (قرمز)، b (سیاه)، hl، mid، new، gone، ok
function parseBT(s) {
  if (s == null) return null;
  const [t, l, r, k] = s;
  return { t: String(t), k: k || '', l: parseBT(l), r: parseBT(r) };
}
function inorderX(n, d, acc) {
  if (!n) return;
  n.d = d;
  inorderX(n.l, d + 1, acc);
  n.x = acc.x++;
  inorderX(n.r, d + 1, acc);
}
const NODE_CLS = { r: 'sv-rb-r', b: 'sv-rb-b', hl: 'sv-node-hl', mid: 'sv-node-mid', new: 'sv-trie-new', gone: 'sv-node-gone', ok: 'sv-node-ok' };
function btBody(spec, o = {}) {
  const { dx = 44, dy = 58, r = 17, x0 = 26, y0 = 26, ox = 0, oy = 0, nil = false, path = [], note = {} } = o;
  const root = parseBT(spec);
  inorderX(root, 0, { x: 0 });
  let maxX = 0, maxD = 0, edges = '', nodes = '';
  const X = (n) => ox + x0 + n.x * dx, Y = (n) => oy + y0 + n.d * dy;
  const onPath = (a, b) => path.includes(a.t) && path.includes(b.t);
  const visit = (n) => {
    if (!n) return;
    maxX = Math.max(maxX, n.x);
    maxD = Math.max(maxD, n.d + (nil && (!n.l || !n.r) && !n.t.startsWith('^') ? 0.6 : 0));
    const x = X(n), y = Y(n);
    [n.l, n.r].forEach((k, i) => {
      if (k) {
        const cls = k.k === 'new' ? 'sv-edge-new' : onPath(n, k) ? 'sv-edge-hl' : 'sv-edge';
        edges += L(x, y, X(k), Y(k), cls);
      } else if (nil && !n.t.startsWith('^')) {
        const nx = x + (i ? 1 : -1) * dx * 0.42, ny = y + dy * 0.62;
        edges += L(x, y, nx, ny - 7, 'sv-edge sv-faded');
        nodes += R(nx - 13, ny - 7, 26, 14, 'sv-rb-nil', 3) + T(nx, ny + 3.5, 'NIL', 'sv-rb-nilt');
      }
    });
    if (n.t.startsWith('^')) {
      const lab = n.t.slice(1);
      nodes += P(`M${r1(x)},${r1(y - r)} L${r1(x + r + 4)},${r1(y + r + 6)} L${r1(x - r - 4)},${r1(y + r + 6)} Z`, n.k === 'mid' ? 'sv-tri2' : 'sv-tri');
      nodes += T(x, y + r - 1, lab, 'sv-math sv-small');
    } else {
      const cls = NODE_CLS[n.k] || 'sv-node';
      nodes += C(x, y, r, cls);
      nodes += T(x, y + 5, num(n.t), `${n.k === 'r' || n.k === 'b' ? 'sv-rb-t' : 'sv-t sv-bold'} sv-node-t`);
    }
    if (note[n.t]) nodes += T(x + r + 4, y - r + 2, note[n.t], 'sv-tc sv-small sv-bold sv-halo', 'start');
    visit(n.l);
    visit(n.r);
  };
  visit(root);
  return { body: edges + nodes, w: ox + x0 * 2 + maxX * dx, h: oy + y0 * 2 + maxD * dy + 8 };
}
const btFig = (spec, o, label) => {
  const { body, w, h } = btBody(spec, o);
  return svg(w, h, body, label);
};
// چند درخت کنار هم، با عنوان و (اختیاری) پیکان بین آن‌ها
function btPanels(list, label, { gap = 18, titleH = 30, arrow = false } = {}) {
  let x = 0, body = ARROW_DEFS, H = 0;
  const parts = list.map((p) => {
    const t = btBody(p.spec, { ...p.o, oy: titleH });
    H = Math.max(H, t.h);
    return { ...p, ...t };
  });
  parts.forEach((p, i) => {
    body += R(x, 0, p.w, H + 6, p.bad ? 'sv-panel-bad' : 'sv-panel', 12);
    body += `<g transform="translate(${r1(x)},0)">${p.body}</g>`;
    if (p.title) body += TF(x + p.w / 2, 22, p.title, `sv-t sv-bold sv-small${p.bad ? ' sv-tw' : ''}`);
    x += p.w;
    if (i < parts.length - 1) {
      if (arrow) {
        body += `<line x1="${r1(x + 6)}" y1="${r1(H / 2 + 10)}" x2="${r1(x + gap + 14)}" y2="${r1(H / 2 + 10)}" class="sv-arrow" marker-end="url(#ah)"/>`;
        x += gap + 22;
      } else x += gap;
    }
  });
  return svg(x, H + 8, body, label);
}

// ---------------------------------------------------------------- فصل ۱۱: BST
const BST0 = ['5', ['3', ['2', ['1']], ['4']], ['7', null, ['8']]];
export const bstExample = () => btFig(BST0, {}, 'درخت دودویی جست‌وجو با کلیدهای ۱ تا ۸');
export const bstYesNo = () =>
  btPanels(
    [
      { title: 'درخت دودویی جست‌وجو ✓', spec: BST0 },
      { title: 'درخت دودویی جست‌وجو نیست ✗', bad: true, spec: ['5', ['3', ['2'], ['4', ['1', null, null, 'hl']]], ['7', null, ['8']]] },
    ],
    'کدام درخت دودویی جست‌وجوست؟',
    { gap: 22 },
  );
export const bstCatalan3 = () =>
  btPanels(
    [
      { spec: ['1', null, ['2', null, ['3']]], o: { dx: 30 } },
      { spec: ['1', null, ['3', ['2']]], o: { dx: 30 } },
      { spec: ['2', ['1'], ['3']], o: { dx: 30 } },
      { spec: ['3', ['1', null, ['2']]], o: { dx: 30 } },
      { spec: ['3', ['2', ['1']]], o: { dx: 30 } },
    ],
    'پنج درخت دودویی جست‌وجو با کلیدهای ۱، ۲ و ۳',
    { gap: 10, titleH: 6 },
  );
export const bstSearch = () =>
  btPanels(
    [
      { title: 'جست‌وجوی ۴: پیدا شد', spec: ['5', ['3', ['2', ['1']], ['4', null, null, 'ok']], ['7', null, ['8']]], o: { path: ['5', '3', '4'] } },
      { title: 'درج ۴٫۵: زیر آخرین گرهٔ مسیر', spec: ['5', ['3', ['2', ['1']], ['4', null, ['4.5', null, null, 'new'], 'hl']], ['7', null, ['8']]], o: { path: ['5', '3', '4'] } },
    ],
    'جست‌وجو و درج در درخت دودویی جست‌وجو',
    { gap: 22 },
  );
const DEL0 = ['8', ['3', ['1'], ['6', ['4', null, ['5']], ['7']]], ['10', null, ['14', ['13']]]];
export const bstDelete = () =>
  btPanels(
    [
      { title: 'حالت ۲: حذف ۱۰ (یک فرزند)', spec: ['8', ['3', ['1'], ['6', ['4', null, ['5']], ['7']]], ['10', null, ['14', ['13'], null, 'mid'], 'gone']], o: { dx: 34, dy: 50, r: 15 } },
      { title: 'حالت ۳: حذف ۳ (دو فرزند)', spec: ['8', ['3', ['1'], ['6', ['4', null, ['5'], 'mid'], ['7']], 'hl'], ['10', null, ['14', ['13']]]], o: { dx: 34, dy: 50, r: 15 } },
    ],
    'حذف گره با یک فرزند و با دو فرزند',
    { gap: 16 },
  );
export const bstDeleteAfter = () =>
  btFig(['8', ['4', ['1'], ['6', ['5'], ['7']], 'mid'], ['10', null, ['14', ['13']]]], { dx: 40, dy: 54 }, 'درخت پس از حذف ۳');
export const bstChain = () =>
  btFig(['2', null, ['3', null, ['4', null, ['5', null, ['6', null, ['7', null, ['8']]]]]]], { dx: 40, dy: 40, r: 15 }, 'درخت دودویی جست‌وجوی زنجیره‌ای به ارتفاع n − 1');

export const rotation = () =>
  btPanels(
    [
      { title: 'قبل: X ریشه است', spec: ['X', ['Y', ['^A'], ['^B', null, null, 'mid']], ['^C']], o: { dx: 46 } },
      { title: 'بعد از چرخش راست حول X', spec: ['Y', ['^A'], ['X', ['^B', null, null, 'mid'], ['^C']]], o: { dx: 46 } },
    ],
    'چرخش راست: Y بالا می‌رود و زیردرخت B از Y به X منتقل می‌شود',
    { gap: 14, arrow: true },
  );
export const rotationBalance = () =>
  btPanels(
    [
      { title: 'قبل', spec: ['3', ['2'], ['5', ['4'], ['7', ['6'], ['8']], 'hl'], 'mid'], o: { dx: 36, r: 16 } },
      { title: 'بعد از چرخش چپ حول ۳', spec: ['5', ['3', ['2'], ['4'], 'mid'], ['7', ['6'], ['8']], 'hl'], o: { dx: 36, r: 16 } },
    ],
    'یک چرخش، درخت کج را کاملاً متوازن می‌کند',
    { gap: 14, arrow: true },
  );

// ---------------------------------------------------------------- فصل ۱۱: قرمز-سیاه
export const rbExample = () =>
  btFig(['5', ['3', ['2', null, null, 'b'], ['4', null, null, 'b'], 'r'], ['7', ['6', null, null, 'b'], ['8', null, null, 'b'], 'r'], 'b'], { nil: true, dx: 50, dy: 62 }, 'درخت قرمز-سیاه با فرزندان NIL');
export const rbYesNo = () =>
  btPanels(
    [
      { title: 'هست ✓', spec: ['6', ['3', null, null, 'b'], ['8', ['7', null, null, 'r'], null, 'b'], 'b'], o: { dx: 32, r: 15 } },
      { title: 'ریشه قرمز ✗', bad: true, spec: ['6', ['3', null, null, 'b'], ['8', null, null, 'b'], 'r'], o: { dx: 32, r: 15 } },
      { title: 'دو قرمز پشت هم ✗', bad: true, spec: ['6', ['3', null, null, 'r'], ['8', ['7', null, null, 'r'], null, 'r'], 'b'], o: { dx: 32, r: 15 } },
      { title: 'سیاه‌ها نابرابر ✗', bad: true, spec: ['6', ['3', null, null, 'b'], ['8', ['7', null, null, 'b'], null, 'b'], 'b'], o: { dx: 32, r: 15 } },
    ],
    'کدام درخت قرمز-سیاه است؟',
    { gap: 8 },
  );
export const rb3 = () =>
  btPanels(
    [
      { title: 'فرزندان هر دو قرمز ✓', spec: ['2', ['1', null, null, 'r'], ['3', null, null, 'r'], 'b'], o: { dx: 40, nil: true } },
      { title: 'فرزندان هر دو سیاه ✓', spec: ['2', ['1', null, null, 'b'], ['3', null, null, 'b'], 'b'], o: { dx: 40, nil: true } },
      { title: 'زنجیره ✗', bad: true, spec: ['1', null, ['3', ['2', null, null, 'r'], null, 'r'], 'b'], o: { dx: 46, nil: true } },
    ],
    'رنگ‌آمیزی درخت‌های سه‌گرهی',
    { gap: 10 },
  );
export const rbInsertCases = () =>
  btPanels(
    [
      { title: 'حالت ۱: پدر سیاه', spec: ['6', ['3', ['0', null, null, 'r'], ['^'], 'b'], ['^', null, null, 'mid'], 'b'], o: { dx: 34, r: 15 } },
      { title: 'حالت ۲: پدر و عمو قرمز', spec: ['6', ['3', ['0', null, null, 'r'], ['^'], 'r'], ['7', null, null, 'r'], 'b'], o: { dx: 34, r: 15 } },
      { title: 'حالت ۳: پدر قرمز، عمو سیاه', spec: ['6', ['3', ['0', null, null, 'r'], ['^'], 'r'], ['7', null, null, 'b'], 'b'], o: { dx: 34, r: 15 } },
    ],
    'سه حالت اصلی درج ۰ زیر گرهٔ ۳',
    { gap: 10 },
  );
export const rbCase2 = () =>
  btPanels(
    [
      { title: 'قبل', spec: ['6', ['3', ['0', null, null, 'r'], null, 'r'], ['7', null, null, 'r'], 'b'], o: { dx: 40 } },
      { title: 'بعد از برگرداندن رنگ‌ها', spec: ['6', ['3', ['0', null, null, 'r'], null, 'b'], ['7', null, null, 'b'], 'r'], o: { dx: 40 } },
    ],
    'حالت ۲: رنگ پدر بزرگ و دو فرزندش جابه‌جا می‌شود',
    { gap: 14, arrow: true },
  );
export const rbCase3 = () =>
  btPanels(
    [
      { title: 'قبل', spec: ['6', ['3', ['0', ['^A'], ['^B'], 'r'], ['^C', null, null, 'mid'], 'r'], ['7', null, null, 'b'], 'b'], o: { dx: 38 } },
      { title: 'چرخش راست حول ۶ و تعویض رنگ ۳ و ۶', spec: ['3', ['0', ['^A'], ['^B'], 'r'], ['6', ['^C', null, null, 'mid'], ['7', null, null, 'b'], 'r'], 'b'], o: { dx: 38 } },
    ],
    'حالت ۳: یک چرخش و یک تعویض رنگ',
    { gap: 14, arrow: true },
  );
export const rbBigBefore = () =>
  btFig(
    ['-3', ['-4', null, null, 'b'], ['-1', ['-2', null, null, 'b'], ['6', ['3', ['0', null, null, 'r'], null, 'r'], ['7', null, null, 'r'], 'b'], 'r'], 'b'],
    { dx: 46 },
    'درج ۰ در درخت قرمز-سیاه: حالت ۲',
  );
export const rbBigMid = () =>
  btFig(
    ['-3', ['-4', null, null, 'b'], ['-1', ['-2', null, null, 'b'], ['6', ['3', ['0', null, null, 'r'], null, 'b'], ['7', null, null, 'b'], 'r'], 'r'], 'b'],
    { dx: 46, note: { 6: '!' } },
    'پس از برگرداندن رنگ‌ها: ۶ و ۱− هر دو قرمزند',
  );
export const rbBigAfter = () =>
  btFig(
    ['-1', ['-3', ['-4', null, null, 'b'], ['-2', null, null, 'b'], 'r'], ['6', ['3', ['0', null, null, 'r'], null, 'b'], ['7', null, null, 'b'], 'r'], 'b'],
    { dx: 46 },
    'درخت نهایی پس از چرخش چپ حول ۳−',
  );

// ================================================================ فصل ۱۲: درهم‌سازی
export function hashChain() {
  const rows = [['0', ['jocularly', 'seriously']], ['1', ['listen']], ['2', []], ['3', ['suburban', 'untravelled', 'considerating']], ['⋮', null], ['n−1', ['browsing']]];
  let b = ARROW_DEFS;
  const x0 = 16, cw = 66, rh = 44;
  rows.forEach(([lab, list], i) => {
    const y = 10 + i * rh;
    if (list === null) {
      b += T(x0 + cw / 2, y + 22, '⋮', 'sv-t sv-bold');
      return;
    }
    b += R(x0, y, cw, 32, 'sv-cell-sorted', 4) + T(x0 + cw / 2, y + 21, `H[${lab}]`, 'sv-math sv-small');
    if (!list.length) {
      b += T(x0 + cw + 18, y + 21, 'null', 'sv-math sv-small sv-tm', 'start');
      return;
    }
    let x = x0 + cw;
    list.forEach((w) => {
      const ww = w.length * 7.6 + 18;
      b += `<line x1="${x + 2}" y1="${y + 16}" x2="${x + 22}" y2="${y + 16}" class="sv-arrow" marker-end="url(#ah)"/>`;
      x += 24;
      b += R(x, y + 2, ww, 28, 'sv-cell', 4) + T(x + ww / 2, y + 21, w, 'sv-mono sv-small');
      x += ww;
    });
  });
  return svg(520, 10 + rows.length * rh, b, 'جدول درهم‌سازی با زنجیره‌سازی جداگانه');
}

// ردیف خانه‌های جدول با آدرس‌های from تا to ؛ items: { [slot]: [label, home] }
function slotRow(items, { from = 4, to = 13, dist = true, hl = {}, tomb = [], caption = '', above = null, cost = null } = {}) {
  const cw = 50, x0 = 26, y = above ? 60 : 30;
  const n = to - from + 1;
  let b = ARROW_DEFS;
  b += T(x0 - 14, y + 26, '…', 'sv-tm');
  b += T(x0 + n * cw + 12, y + 26, '…', 'sv-tm');
  for (let s = from; s <= to; s++) {
    const x = x0 + (s - from) * cw, it = items[s];
    const cls = hl[s] || (tomb.includes(s) ? 'sv-cell-gone' : it ? 'sv-cell-sorted' : 'sv-cell');
    b += R(x, y, cw - 4, 40, cls, 5);
    if (tomb.includes(s)) b += T(x + (cw - 4) / 2, y + 26, '✝', 'sv-tm sv-bold');
    if (it) {
      b += T(x + (cw - 4) / 2, y + 22, it[0], 'sv-math sv-bold');
      b += T(x + (cw - 4) / 2, y + 35, `(${fa(it[1])})`, 'sv-tm sv-xxsmall');
      if (dist) b += T(x + (cw - 4) / 2, y - 8, fa(s - it[1]), 'sv-tc sv-small sv-bold');
      if (cost) b += T(x + (cw - 4) / 2, y - 8, fa(s - it[1] + 1), 'sv-tc sv-small sv-bold');
    }
    b += T(x + (cw - 4) / 2, y + 58, fa(s), 'sv-tm sv-small');
  }
  if (above) {
    const x = x0 + (above.at - from) * cw;
    b += R(x + 2, 4, cw - 8, 30, 'sv-cell-key', 5) + T(x + (cw - 4) / 2, 20, above.t, 'sv-math sv-bold') + T(x + (cw - 4) / 2, 31, `(${fa(above.home)})`, 'sv-tm sv-xxsmall');
    if (above.d !== undefined) b += T(x - 6, 22, fa(above.d), 'sv-tc sv-small sv-bold', 'end');
  }
  return svg(x0 * 2 + n * cw, y + 68, b, caption || 'جدول درهم‌سازی خطی');
}
const LP = { 5: ['A', 5], 6: ['B', 5], 7: ['C', 5], 8: ['D', 8], 9: ['E', 7], 10: ['F', 6], 11: ['G', 5] };
export const lpFair = () => slotRow(LP, { dist: false, cost: true, caption: 'عدد بالای هر خانه: تعداد خانه‌هایی که جست‌وجوی آن عنصر می‌بیند' });
export const lpTomb = () =>
  slotRow({ 5: ['A', 5], 7: ['C', 5], 8: ['D', 8], 9: ['E', 7], 10: ['F', 6], 11: ['G', 5] }, { dist: false, tomb: [6], caption: 'B حذف شده و جایش سنگ قبر گذاشته شده است' });
const RH = { 5: ['A', 5], 6: ['B', 5], 7: ['C', 5], 8: ['G', 5], 9: ['F', 6], 10: ['E', 7], 11: ['D', 8], 12: ['H', 12], 13: ['I', 13] };
export const rhFinal = () => slotRow(RH, { caption: 'عدد بالای هر خانه: فاصله از خانهٔ اصلی' });
export const rhInsertE = () =>
  slotRow({ 5: ['A', 5], 6: ['B', 5], 7: ['C', 5], 8: ['D', 8] }, { above: { at: 8, t: 'E', home: 7, d: 1 }, hl: { 8: 'sv-cell-hl' }, caption: 'درج E: در خانهٔ ۸ فاصلهٔ E از خانه‌اش ۱ است و فاصلهٔ D صفر؛ E جای D را می‌گیرد' });
export const rhLookupJ = () =>
  slotRow(RH, { above: { at: 10, t: 'J', home: 6, d: 4 }, hl: { 10: 'sv-cell-hl' }, caption: 'جست‌وجوی ناموفق J با خانهٔ اصلی ۶: در خانهٔ ۱۰ فاصلهٔ J (۴) از فاصلهٔ E (۳) بیشتر است؛ پس J در جدول نیست' });
export const rhDelete = () =>
  slotRow({ 5: ['A', 5], 6: ['B', 5], 7: ['C', 5], 8: ['G', 5], 9: ['E', 7], 10: ['D', 8], 12: ['H', 12], 13: ['I', 13] }, { hl: { 9: 'sv-cell-a', 10: 'sv-cell-a' }, caption: 'پس از حذف F با جابه‌جایی رو به عقب: E و D هر کدام یک خانه به خانهٔ اصلی‌شان نزدیک شدند' });

// ================================================================ فصل ۱۳: درهم‌سازی فاخته‌ای
const CK_H = { a: [2, 5], b: [5, 7], c: [2, 0], d: [7, 4], e: [0, 4], f: [5, 2], g: [6, 3] };
function ckRow(T_, { moves = [], newKey = null, caption = '', m = 8 } = {}) {
  const cw = 52, x0 = 20, y = newKey ? 58 : 20;
  let b = ARROW_DEFS;
  for (let s = 0; s < m; s++) {
    const x = x0 + s * cw;
    const it = T_[s];
    b += R(x, y, cw - 6, 42, it ? 'sv-cell-sorted' : 'sv-cell', 6);
    if (it) b += T(x + (cw - 6) / 2, y + 27, it, 'sv-math sv-bold sv-big');
    b += T(x + (cw - 6) / 2, y + 60, fa(s), 'sv-tm sv-small');
  }
  if (newKey) {
    const x = x0 + newKey.at * cw;
    b += R(x + 4, 6, cw - 14, 30, 'sv-cell-key', 6) + T(x + (cw - 6) / 2, 27, newKey.t, 'sv-math sv-bold');
    b += `<line x1="${x + (cw - 6) / 2}" y1="37" x2="${x + (cw - 6) / 2}" y2="${y - 3}" class="sv-arrow-c" marker-end="url(#ahc)"/>`;
  }
  let ay = y + 72;
  moves.forEach(([from, to, lab], i) => {
    const x1 = x0 + from * cw + (cw - 6) / 2, x2 = x0 + to * cw + (cw - 6) / 2, y1 = y + 68;
    const dep = 26 + i * 14;
    b += `<path d="M${x1},${y1} C${x1},${y1 + dep * 1.3} ${x2},${y1 + dep * 1.3} ${x2},${y1 + 2}" class="sv-arrow-c" fill="none" marker-end="url(#ahc)"/>`;
    b += T((x1 + x2) / 2, y1 + dep, lab, 'sv-math sv-small sv-bold sv-halo');
    ay = Math.max(ay, y1 + dep + 14);
  });
  return svg(x0 * 2 + m * cw, ay, b, caption || 'جدول درهم‌سازی فاخته‌ای');
}
export const ckInsertD = () =>
  ckRow(['c', null, 'a', null, null, 'b', null, 'd'], {
    newKey: { t: 'd', at: 7 },
    moves: [[7, 5, 'b'], [5, 2, 'a'], [2, 0, 'c']],
    caption: 'درج d با (h₁, h₂) = (۷, ۴): d در ۷ می‌نشیند و b به ۵، a به ۲ و c به ۰ رانده می‌شوند',
  });
// گراف فاخته‌ای: رأس‌ها = خانه‌ها روی یک دایره، یال‌ها = کلیدها؛ نقطه = خانه‌ای که کلید در آن است
const CK_POS = { 0: [150, 40], 2: [250, 105], 5: [215, 215], 7: [85, 215], 4: [50, 105], 6: [355, 70], 3: [355, 190], 1: [355, 260] };
function ckGraph(keys, place, { hlKey = null, bad = false, label = 'گراف فاخته‌ای' } = {}) {
  const pos = (s) => CK_POS[s];
  let b = '';
  keys.forEach((k) => {
    const [u, v] = CK_H[k];
    const [x1, y1] = pos(u), [x2, y2] = pos(v);
    const len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    const bend = k === 'f' ? 38 : 0;
    const qx = (x1 + x2) / 2 + nx * bend, qy = (y1 + y2) / 2 + ny * bend;
    const cls = k === hlKey ? (bad ? 'sv-edge-fail' : 'sv-edge-new') : 'sv-edge sv-thick-edge';
    b += `<path d="M${r1(x1)},${r1(y1)} Q${r1(qx)},${r1(qy)} ${r1(x2)},${r1(y2)}" class="${cls}" fill="none"/>`;
    const lx = 0.25 * x1 + 0.5 * qx + 0.25 * x2 + nx * 10, ly = 0.25 * y1 + 0.5 * qy + 0.25 * y2 + ny * 10;
    b += T(lx, ly + 5, k, 'sv-math sv-bold sv-halo' + (k === hlKey && bad ? ' sv-tw' : ''));
    if (place[k] !== undefined) {
      const [px, py] = pos(place[k]);
      const dl = Math.hypot(qx - px, qy - py);
      b += C(px + ((qx - px) / dl) * 25, py + ((qy - py) / dl) * 25, 5, 'sv-dot-ink');
    }
  });
  for (let s = 0; s < 8; s++) {
    const [x, y] = pos(s);
    b += C(x, y, 18, 'sv-node') + T(x, y + 5, fa(s), 'sv-t sv-bold');
  }
  return { body: b, w: 400, h: 290, label };
}
export const ckGraphs = () => {
  const A = ckGraph(['a', 'b', 'c', 'd', 'e', 'g'], { a: 5, b: 7, c: 2, d: 4, e: 0, g: 6 }, { hlKey: 'e' });
  const B = ckGraph(['a', 'b', 'c', 'd', 'e', 'g', 'f'], { a: 5, b: 7, c: 2, d: 4, e: 0, g: 6 }, { hlKey: 'f', bad: true });
  let body = R(0, 0, 400, 326, 'sv-panel', 12) + `<g transform="translate(0,30)">${A.body}</g>` + TF(200, 22, 'یک دور: همهٔ درج‌ها موفق', 'sv-t sv-bold sv-small');
  body += R(418, 0, 400, 326, 'sv-panel-bad', 12) + `<g transform="translate(418,30)">${B.body}</g>` + TF(618, 22, 'دو دور در یک مؤلفه: درج ناموفق', 'sv-t sv-bold sv-small sv-tw');
  return svg(818, 328, body, 'گراف فاخته‌ای پیش و پس از درج f');
};
export function ckBipartite() {
  const items = ['a', 'b', 'c', 'd', 'e', 'g'];
  const place = { a: 5, b: 7, c: 2, d: 4, e: 0, g: 6 };
  const x1 = 70, x2 = 330, y0 = 46, dyI = 40, dyS = 30;
  let b = '';
  items.forEach((k, i) => {
    CK_H[k].forEach((s) => {
      const chosen = place[k] === s;
      b += L(x1 + 16, y0 + i * dyI + 10, x2 - 16, y0 + s * dyS, chosen ? 'sv-edge-ok' : 'sv-edge sv-faded');
    });
  });
  items.forEach((k, i) => (b += C(x1, y0 + i * dyI + 10, 15, 'sv-node-mid') + T(x1, y0 + i * dyI + 15, k, 'sv-math sv-bold')));
  for (let s = 0; s < 8; s++) b += R(x2 - 16, y0 + s * dyS - 12, 32, 24, place && Object.values(place).includes(s) ? 'sv-cell-sorted' : 'sv-cell', 5) + T(x2, y0 + s * dyS + 5, fa(s), 'sv-t sv-small sv-bold');
  b += TF(x1, 22, 'کلیدها', 'sv-t sv-bold sv-small');
  b += TF(x2, 22, 'خانه‌ها', 'sv-t sv-bold sv-small');
  return svg(400, y0 + 7 * dyS + 30, b, 'نمای دوبخشی جدول فاخته‌ای');
}
export function ckPhase() {
  const W = 520, H = 250, ox = 50, oy = 200, xw = 440, yh = 160;
  const sx = (a) => ox + a * xw, sy = (p) => oy - p * yh;
  let b = '';
  for (let i = 0; i <= 10; i++) b += L(sx(i / 10), oy, sx(i / 10), oy - yh, 'sv-grid');
  b += L(ox, oy, ox + xw, oy, 'sv-axis') + L(ox, oy, ox, oy - yh - 6, 'sv-axis');
  const curve = (a0, k) => {
    let d = '';
    for (let i = 0; i <= 200; i++) {
      const a = i / 200, p = 1 / (1 + Math.exp(k * (a - a0)));
      d += `${i ? 'L' : 'M'}${r1(sx(a))},${r1(sy(p))} `;
    }
    return d;
  };
  b += P(curve(0.5, 60), 'sv-curve sv-c1');
  b += L(sx(0.5), oy, sx(0.5), oy - yh, 'sv-split');
  for (let i = 0; i <= 10; i += 2) b += T(sx(i / 10), oy + 18, fa(i / 10).replace('.', '٫'), 'sv-tm sv-small');
  b += T(ox - 8, sy(1) + 4, '۱', 'sv-tm sv-small', 'end') + T(ox - 8, oy + 4, '۰', 'sv-tm sv-small', 'end');
  b += T(ox + xw + 4, oy + 18, 'α', 'sv-math sv-bold', 'start');
  b += TF(sx(0.25), sy(0.55), 'تقریباً همیشه موفق', 'sv-tc1 sv-small sv-bold');
  b += TF(sx(0.76), sy(0.55), 'تقریباً همیشه ناموفق', 'sv-tcw sv-small sv-bold');
  b += TF(ox + xw / 2, H - 6, 'احتمال موفقیت همهٔ درج‌ها بر حسب ضریب بار (طرح‌واره)', 'sv-tm sv-small');
  return svg(W, H, b, 'گذار فاز در درهم‌سازی فاخته‌ای در α = ½');
}

// ================================================================ فصل ۱۴: درخت بازه‌ای
// درخت کامل برای n = 8 ؛ vals: مقدار هر گره بر حسب شمارهٔ گره v (ریشه ۱)
function segFig(A, { op = (a, b) => a + b, mark = {}, tags = {}, over = {}, label = 'درخت بازه‌ای', cap = '' } = {}) {
  const n = A.length, levels = Math.log2(n) + 1, W = 560, dy = 70, top = 16, bw = 58, bh = 40;
  const val = {}, iv = {};
  const build = (v, l, r) => {
    iv[v] = [l, r];
    if (l === r) return (val[v] = A[l]);
    const m = (l + r) >> 1;
    return (val[v] = op(build(2 * v, l, m), build(2 * v + 1, m + 1, r)));
  };
  build(1, 0, n - 1);
  Object.assign(val, over);
  const pos = (v) => {
    const d = Math.floor(Math.log2(v)), p = v - 2 ** d;
    return [20 + ((p + 0.5) * (W - 40)) / 2 ** d, top + d * dy];
  };
  let b = '';
  for (let v = 2; v < 2 * n; v++) {
    const [x1, y1] = pos(v >> 1), [x2, y2] = pos(v);
    b += L(x1, y1 + bh, x2, y2, 'sv-edge');
  }
  for (let v = 1; v < 2 * n; v++) {
    const [x, y] = pos(v), [l, r] = iv[v];
    const w = v >= n ? 50 : bw;
    const cls = { full: 'sv-cell-b', part: 'sv-cell-key', path: 'sv-cell-hl', lazy: 'sv-cell-a', skip: 'sv-cell-gone' }[mark[v]] || 'sv-cell';
    b += R(x - w / 2, y, w, bh, cls, 6);
    b += T(x, y + 15, l === r ? `[${fa(l)}]` : `[${fa(l)},${fa(r)}]`, 'sv-tm sv-xxsmall');
    b += T(x, y + 33, String(val[v]) === 'Infinity' ? '∞' : fa(val[v]), 'sv-t sv-bold');
    if (tags[v] !== undefined) {
      b += R(x + w / 2 - 6, y - 10, 34, 18, 'sv-tag', 9) + T(x + w / 2 + 11, y + 3, `+${fa(tags[v])}`, 'sv-tagt');
    }
  }
  void cap;
  return svg(W, top + (levels - 1) * dy + bh + 14, b, label);
}
const SA = [2, 1, 3, 5, 4, 2, 7, 1];
export const segBuild = () => segFig(SA, { label: 'درخت بازه‌ای مجموع برای آرایهٔ ۸ عنصری', cap: 'هر گره بازهٔ [l,r] و مجموع عناصر آن بازه را نگه می‌دارد' });
export const segQuery = () =>
  segFig(SA, {
    mark: { 1: 'part', 2: 'part', 3: 'part', 5: 'full', 6: 'full', 7: 'part', 14: 'full', 4: 'skip', 15: 'skip' },
    label: 'پرس‌وجوی مجموع روی [۲,۶]',
    cap: 'نارنجی: هم‌پوشانی جزئی (به فرزندان می‌رود) · سبز: پوشش کامل (مقدارش برداشته می‌شود) · خط‌چین: بدون هم‌پوشانی',
  });
export const segUpdate = () =>
  segFig([2, 1, 3, 5, 4, 10, 7, 1], { mark: { 1: 'path', 3: 'path', 6: 'path', 13: 'path' }, label: 'به‌روزرسانی A[5] = 10', cap: 'فقط گره‌های مسیر برگ [۵] تا ریشه دوباره حساب می‌شوند: ۱۰، ۱۴، ۲۲، ۳۳' });
export const segMin = () =>
  segFig([8, 3, 6, 2, 9, 4, 7, 5], {
    op: Math.min,
    mark: { 1: 'part', 2: 'part', 3: 'part', 4: 'part', 9: 'full', 5: 'full', 6: 'full', 7: 'part', 14: 'full', 8: 'skip', 15: 'skip' },
    label: 'درخت بازه‌ای کمینه و پرس‌وجوی [۱,۶]',
    cap: 'قطعه‌های کامل: [۱]=۳، [۲,۳]=۲، [۴,۵]=۴، [۶]=۷؛ کمینه = ۲',
  });
export const segLazy = () =>
  segFig(SA, {
    over: { 5: 14, 6: 12, 2: 17, 3: 20, 1: 37 },
    mark: { 5: 'lazy', 6: 'lazy', 1: 'path', 2: 'path', 3: 'path' },
    tags: { 5: 3, 6: 3 },
    label: 'پس از افزودن ۳ به بازهٔ [۲,۵] با انتشار تنبل',
    cap: 'آبی: گره‌های کاملاً پوشیده که برچسب +۳ گرفتند (فرزندانشان هنوز کهنه‌اند) · قرمز: اجدادی که دوباره حساب شدند',
  });

// ================================================================ فصل ۱۵: گراف
const mkr = (id, cls) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="${cls}"/></marker>`;
const GDEFS = `<defs>${mkr('ahg', 'sv-ah')}${mkr('aho', 'sv-ahc')}${mkr('ahb', 'sv-ah-back')}${mkr('ahf', 'sv-ah-fwd')}${mkr('ahx', 'sv-ah-cross')}</defs>`;
// nodes: {id: [x, y]} ؛ edges: [u, v, {w, cls, bend, lab}]
function gFig(nodes, edges, { dir = false, r = 16, W, H, hl = {}, label = 'گراف', extra = '', nodeLab = {} } = {}) {
  let b = dir ? GDEFS : '';
  edges.forEach(([u, v, o = {}]) => {
    const [x1, y1] = nodes[u], [x2, y2] = nodes[v];
    const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const bend = o.bend || 0;
    const mx = (x1 + x2) / 2 - uy * bend, my = (y1 + y2) / 2 + ux * bend;
    const sx = x1 + ux * r, sy = y1 + uy * r;
    const ex = x2 - ux * (r + (dir ? 3 : 0)), ey = y2 - uy * (r + (dir ? 3 : 0));
    const cls = o.cls || 'sv-edge';
    const mid = /back/.test(cls) ? 'ahb' : /fwd/.test(cls) ? 'ahf' : /cross/.test(cls) ? 'ahx' : /hl|ok/.test(cls) ? 'aho' : 'ahg';
    const mk = dir ? ` marker-end="url(#${mid})"` : '';
    if (bend) {
      // نقطه‌های شروع و پایان را روی دایره به سمت نقطهٔ کنترل می‌بریم
      const a1 = Math.atan2(my - y1, mx - x1), a2 = Math.atan2(my - y2, mx - x2);
      b += `<path d="M${r1(x1 + r * Math.cos(a1))},${r1(y1 + r * Math.sin(a1))} Q${r1(mx)},${r1(my)} ${r1(x2 + (r + 3) * Math.cos(a2))},${r1(y2 + (r + 3) * Math.sin(a2))}" class="${cls}" fill="none"${mk}/>`;
    } else b += `<line x1="${r1(sx)}" y1="${r1(sy)}" x2="${r1(ex)}" y2="${r1(ey)}" class="${cls}"${mk}/>`;
    if (o.w !== undefined) {
      const t = 0.5 + (o.wt || 0);
      const lx = bend ? 0.25 * x1 + 0.5 * mx + 0.25 * x2 : x1 + (x2 - x1) * t, ly = bend ? 0.25 * y1 + 0.5 * my + 0.25 * y2 : y1 + (y2 - y1) * t;
      b += T(lx, ly + 4, typeof o.w === 'number' ? fa(String(o.w).replace('-', '−')) : o.w, 'sv-t sv-small sv-bold sv-halo');
    }
  });
  b += extra;
  Object.entries(nodes).forEach(([id, [x, y]]) => {
    b += C(x, y, r, hl[id] || 'sv-node') + T(x, y + 5, nodeLab[id] || num(id), 'sv-math sv-node-t sv-bold');
  });
  return svg(W, H, b, label);
}
const G8 = { 1: [150, 30], 2: [90, 85], 3: [210, 85], 4: [35, 150], 5: [150, 150], 6: [150, 215], 7: [270, 30], 8: [270, 150] };
const G8E = [[1, 2], [1, 3], [2, 3], [2, 4], [2, 5], [3, 5], [3, 7], [3, 8], [4, 5], [5, 6], [7, 8]];
export const grBasic = () => gFig(G8, G8E, { W: 305, H: 245, label: 'گراف بی‌جهت با ۸ رأس و ۱۱ یال' });
export const grBFS = () => {
  const N = { 1: [200, 30], 2: [130, 95], 3: [270, 95], 4: [40, 165], 5: [150, 165], 7: [260, 165], 8: [350, 165], 6: [150, 235] };
  const tree = ['1-2', '1-3', '2-4', '2-5', '3-7', '3-8', '5-6'];
  const E = G8E.map(([u, v]) => [u, v, { cls: tree.includes(`${u}-${v}`) ? 'sv-gedge' : 'sv-edge-fail' }]);
  let extra = '';
  ['L₀', 'L₁', 'L₂', 'L₃'].forEach((t, i) => {
    extra += L(10, 30 + i * 68.3 + 34, 420, 30 + i * 68.3 + 34, 'sv-grid');
    extra += T(410, 30 + i * 68.3 + 6, t, 'sv-tc sv-bold', 'end');
  });
  return gFig(N, E, { W: 420, H: 262, label: 'لایه‌های BFS از رأس ۱', extra, hl: { 1: 'sv-node-hl' } });
};
export const grDFS = () => {
  const N = { a: [60, 40], b: [180, 40], c: [300, 40], d: [60, 150], e: [180, 150], f: [300, 150] };
  const E = [
    ['a', 'b', { cls: 'sv-gedge' }], ['b', 'e', { cls: 'sv-gedge' }], ['e', 'd', { cls: 'sv-gedge' }], ['d', 'b', { cls: 'sv-arrow-back' }],
    ['a', 'd', { cls: 'sv-arrow-fwd', bend: 0 }], ['c', 'e', { cls: 'sv-arrow-cross' }], ['c', 'f', { cls: 'sv-gedge' }],
  ];
  return gFig(N, E, { dir: true, W: 360, H: 190, label: 'انواع یال در DFS جهت‌دار', nodeLab: {} });
};
export const grBipartite = () => {
  const N = { 1: [60, 40], 2: [60, 100], 3: [60, 160], 4: [200, 40], 5: [200, 100], 6: [200, 160] };
  const E = [[1, 4], [1, 5], [2, 4], [2, 6], [3, 5], [3, 6]];
  const left = gFig(N, E, { W: 260, H: 200, hl: { 1: 'sv-node-red', 2: 'sv-node-red', 3: 'sv-node-red', 4: 'sv-node-blue', 5: 'sv-node-blue', 6: 'sv-node-blue' } });
  const ang = (k) => [130 + 70 * Math.sin((2 * Math.PI * k) / 5), 108 - 70 * Math.cos((2 * Math.PI * k) / 5)];
  const N2 = Object.fromEntries([1, 2, 3, 4, 5].map((k) => [k, ang(k - 1)]));
  const right = gFig(N2, [[1, 2], [2, 3], [3, 4], [4, 5], [5, 1, { cls: 'sv-edge-fail' }]], { W: 260, H: 200, hl: { 1: 'sv-node-red', 2: 'sv-node-blue', 3: 'sv-node-red', 4: 'sv-node-blue', 5: 'sv-node-red' } });
  const inner = (s) => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  let body = R(0, 0, 260, 236, 'sv-panel', 12) + `<g transform="translate(0,30)">${inner(left)}</g>` + TF(130, 22, 'دوبخشی ✓', 'sv-t sv-bold sv-small');
  body += R(278, 0, 260, 236, 'sv-panel-bad', 12) + `<g transform="translate(278,24)">${inner(right)}</g>` + TF(408, 22, 'دور فرد: دوبخشی نیست ✗', 'sv-t sv-bold sv-small sv-tw');
  return svg(538, 238, body, 'گراف دوبخشی و دور به طول ۵');
};
const DAG_N = { 1: [40, 100], 2: [130, 40], 3: [130, 160], 4: [230, 40], 5: [230, 160], 6: [330, 100] };
const DAG_E = [[1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6], [2, 5]];
export const grDAG = () => gFig(DAG_N, DAG_E.map(([u, v]) => [u, v]), { dir: true, W: 370, H: 200, label: 'گراف جهت‌دار بی‌دور', nodeLab: { 1: 'v₁', 2: 'v₂', 3: 'v₃', 4: 'v₄', 5: 'v₅', 6: 'v₆' } });
export const grDijkstra = () => {
  const N = { s: [30, 125], 2: [150, 40], 3: [340, 40], 6: [160, 140], 5: [275, 180], 4: [470, 140], 7: [160, 260], t: [440, 260] };
  const spt = ['s-2', 's-6', 's-7', '2-3', '3-5', '5-4', '5-t'];
  const E = [
    ['s', '2', 9], ['s', '6', 14], ['s', '7', 15], ['2', '3', 23], ['6', '3', 18], ['6', '5', 30], ['6', '7', 5], ['7', '5', 20], ['7', 't', 44],
    ['3', '5', 2], ['3', 't', 19], ['5', '4', 11], ['5', 't', 16], ['4', '3', 6], ['4', 't', 6],
  ].map(([u, v, w]) => [u, v, { w, cls: spt.includes(`${u}-${v}`) ? 'sv-edge-hl' : 'sv-edge' }]);
  const d = { s: 0, 2: 9, 6: 14, 7: 15, 3: 32, 5: 34, 4: 45, t: 50 };
  let extra = '';
  Object.entries(d).forEach(([k, v]) => {
    const [x, y] = N[k];
    const w = String(v).length * 8 + 12;
    extra += R(x + 8, y - 32, w, 17, 'sv-tag', 8) + T(x + 8 + w / 2, y - 19.5, fa(v), 'sv-tagt');
  });
  return gFig(N, E, { dir: true, r: 15, W: 500, H: 290, label: 'شبکهٔ کوتاه‌ترین مسیر و درخت کوتاه‌ترین مسیرها', extra, hl: { s: 'sv-node-hl', t: 'sv-node-mid' } });
};
export const grNegDijkstra = () => {
  const N = { s: [40, 90], u: [170, 30], v: [170, 150] };
  return gFig(N, [['s', 'u', { w: 2 }], ['s', 'v', { w: 1 }], ['u', 'v', { w: -6, cls: 'sv-edge-fail' }]], { dir: true, W: 220, H: 185, label: 'دایکسترا با یال منفی اشتباه می‌کند' });
};

export const FIGS6 = {
  bstExample, bstYesNo, bstCatalan3, bstSearch, bstDelete, bstDeleteAfter, bstChain, rotation, rotationBalance,
  rbExample, rbYesNo, rb3, rbInsertCases, rbCase2, rbCase3, rbBigBefore, rbBigMid, rbBigAfter,
  hashChain, lpFair, lpTomb, rhFinal, rhInsertE, rhLookupJ, rhDelete,
  ckInsertD, ckGraphs, ckBipartite, ckPhase,
  segBuild, segQuery, segUpdate, segMin, segLazy,
  grBasic, grBFS, grDFS, grBipartite, grDAG, grDijkstra, grNegDijkstra,
};
