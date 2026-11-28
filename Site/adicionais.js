// Projeção compartilhada pelo cardápio e pela validação do pedido.
const projecaoAdicionais = '"adicionais": adicionais[]->{_id, nome, descricao, valor, disponibilidade}';

function adicionaisDisponiveis(lista) {
  const vistos = new Set();
  return (Array.isArray(lista) ? lista : []).filter((a) => {
    if (!a || typeof a._id !== 'string' || !a._id || vistos.has(a._id) ||
        typeof a.nome !== 'string' || !a.nome.trim() || a.nome.length > 50 ||
        a.disponibilidade !== true || !Number.isFinite(a.valor) || a.valor < 0 || a.valor > 999.99 ||
        Math.abs(a.valor * 100 - Math.round(a.valor * 100)) > 1e-8) return false;
    vistos.add(a._id);
    return true;
  }).map(({_id, nome, descricao, valor}) => ({id: _id, nome, descricao, valor}));
}

module.exports = {projecaoAdicionais, adicionaisDisponiveis};
