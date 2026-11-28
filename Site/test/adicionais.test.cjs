const {test} = require('node:test');
const assert = require('node:assert/strict');
const {validarItens} = require('../validar-pedido');
const {adicionaisDisponiveis} = require('../adicionais');
const fs = require('node:fs');
const vm = require('node:vm');
const addon = {_id: 'a1', nome: 'Bacon', valor: 4.25, disponibilidade: true};
const produto = {_id: 'p', nome: 'Pastel', preco: 10, disponivel: true, adicionais: [addon]};
const selecionado = {id: 'a1', nome: 'Bacon', valor: 4.25};
const item = {id: 'p', price: 10, quantity: 2, adicionais: [selecionado]};

test('usa vínculo do produto, mesmo fora da categoria shawarma, e calcula por unidade', () => {
  const r = validarItens([item], [produto]);
  assert.equal(r.alterados.length, 0);
  assert.equal(r.validos[0].adicionaisTotal, 4.25);
  assert.equal((r.validos[0].price + r.validos[0].adicionaisTotal) * 2, 28.5);
});
test('não confia em preços enviados e exige revisão quando mudam', () => {
  const r = validarItens([{...item, adicionais: [{...selecionado, valor: 0}]}], [produto]);
  assert.equal(r.alterados.length, 1);
  assert.equal(r.validos[0].adicionaisTotal, 4.25);
});
test('remove adicional indisponível, excluído ou desvinculado e pede revisão', () => {
  for (const adicionais of [[], [null], [{...addon, disponibilidade: false}], [{...addon, _id: 'outro'}]]) {
    const r = validarItens([item], [{...produto, adicionais}]);
    assert.equal(r.alterados.length, 1);
    assert.deepEqual(r.validos[0].adicionais, []);
  }
});
test('recusa seleção repetida e formato inválido', () => {
  assert.match(validarItens([{...item, adicionais: [selecionado, selecionado]}], [produto]).erro, /repetir/);
  for (const adicionais of [{}, [null], [42]]) {
    assert.match(validarItens([{...item, adicionais}], [produto]).erro, /inválidos/);
  }
});
test('migra nomes antigos apenas para adicionais vinculados e exige revisão', () => {
  const r = validarItens([{...item, adicionais: ['Bacon']}], [produto]);
  assert.equal(r.alterados.length, 1);
  assert.equal(r.validos[0].adicionais[0].id, 'a1');
});
test('aceita limites monetários e ignora valores fora do equivalente DECIMAL(5,2)', () => {
  for (const valor of [0, 0.29, 999.99]) assert.equal(adicionaisDisponiveis([{...addon, valor}]).length, 1);
  for (const valor of [-1, 1000, 1.001, NaN, Infinity, '5']) assert.equal(adicionaisDisponiveis([{...addon, valor}]).length, 0);
});

function carrinhoContext() {
  const elements = new Map();
  const element = () => ({textContent: '', hidden: false, dataset: {}, classList: {add(){}, remove(){}},
    setAttribute(){}, addEventListener(){}, innerHTML: ''});
  const document = {getElementById(id) {if (!elements.has(id)) elements.set(id, element()); return elements.get(id);},
    addEventListener(){}, querySelectorAll(){return [];}, body: element()};
  const context = vm.createContext({document, window: {atualizarBotaoPedido(){}},
    localStorage: {getItem(){return '[]';}, setItem(){}}, console, setTimeout(){}});
  vm.runInContext(fs.readFileSync(require.resolve('../js/carrinho.js'), 'utf8'), context);
  return context;
}
test('carrinho migra seleção antiga, atualiza preço e remove adicional desativado', () => {
  const context = carrinhoContext();
  context.opcoes = [selecionado];
  vm.runInContext("cart = [{id:'p', name:'Pastel', price:10, quantity:2, adicionais:['Bacon']}]; sincronizarAdicionais(cart[0], opcoes)", context);
  assert.equal(vm.runInContext('totalCart()', context), 28.5);
  context.opcoes = [{...selecionado, valor: 5}];
  vm.runInContext('sincronizarAdicionais(cart[0], opcoes); renderCart()', context);
  assert.equal(vm.runInContext('totalCart()', context), 30);
  vm.runInContext('sincronizarAdicionais(cart[0], []); renderCart()', context);
  assert.equal(vm.runInContext('totalCart()', context), 20);
});
test('renderiza nomes escapados e identifica adicionais pelo id', () => {
  const context = carrinhoContext();
  context.opcoes = [{...selecionado, nome: '<Bacon>'}];
  vm.runInContext("cart = [{id:'p', name:'Pastel', price:10, quantity:2, adicionais:[]}]; sincronizarAdicionais(cart[0], opcoes); renderCart()", context);
  const html = context.document.getElementById('cart-items').innerHTML;
  assert.match(html, /&lt;Bacon&gt;/);
  assert.match(html, /value="a1"/);
});

test('soma centavos sem acumular erro de ponto flutuante', () => {
  const context = carrinhoContext();
  assert.equal(vm.runInContext('totalAdicionais({adicionais:[{valor:0.1},{valor:0.2}]})', context), 0.3);
});

test('mantém linhas separadas para permitir seleções diferentes', () => {
  const context = carrinhoContext();
  context.card = {dataset: {id: 'p', price: '10', adicionais: JSON.stringify([selecionado])},
    querySelector(selector) {return selector === 'h3' ? {textContent: 'Pastel'} : {getAttribute(){return 'a.png';}};},
    closest(){return null;}};
  vm.runInContext('addToCart(card); addToCart(card)', context);
  assert.equal(vm.runInContext('cart.length', context), 2);
  vm.runInContext('cart[0].adicionais.push(cart[0].adicionaisDisponiveis[0])', context);
  assert.equal(vm.runInContext('cart[1].adicionais.length', context), 0);
  assert.equal(vm.runInContext('totalCart()', context), 24.25);
});
