// Перетворює розмітку з <template id="site"> на компоненти Preact.
// {{ імʼя }} підставляє значення, <sc-if> показує за умовою, <sc-for> повторює список.
const { h, render, Component: DCLogic } = window.preact;
const read = (path, data) => path === 'true' ? true : path === 'false' ? false : path.split('.').reduce((v, k) => (v == null ? v : v[k]), data);
const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g, WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
const fill = (text, data) => {
  const one = text.match(WHOLE);
  return one ? read(one[1], data) : text.replace(HOLE, (_, path) => read(path, data) ?? '');
};
const EVENTS = { onclick: 'onClick', onsubmit: 'onSubmit', onchange: 'onInput' };
const build = (node, data, key) => {
  if (node.nodeType === 3) return node.data.includes('{{') ? node.data.replace(HOLE, (_, path) => read(path, data) ?? '') : node.data;
  if (node.nodeType !== 1) return null;
  const kids = (scope) => [...node.childNodes].map((n, i) => build(n, scope, i));
  if (node.localName === 'sc-if') return read(node.getAttribute('value').match(WHOLE)[1], data) ? h(preact.Fragment, { key }, kids(data)) : null;
  if (node.localName === 'sc-for') {
    const list = read(node.getAttribute('list').match(WHOLE)[1], data) || [], as = node.getAttribute('as');
    return h(preact.Fragment, { key }, list.map((item, i) => h(preact.Fragment, { key: i }, kids({ ...data, [as]: item }))));
  }
  const props = { key };
  for (const { name, value } of node.attributes) props[EVENTS[name] || name] = value.includes('{{') ? fill(value, data) : value;
  return h(node.localName, props, kids(data));
};
const mount = (Site) => {
  const tree = document.getElementById('site').content;
  Site.prototype.render = function () { const data = this.renderVals(); return [...tree.childNodes].map((n, i) => build(n, data, i)); };
  render(h(Site), document.getElementById('app'));
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
};
