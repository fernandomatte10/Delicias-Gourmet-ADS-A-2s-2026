import {defineField, defineType} from 'sanity'

// O Sanity gera o _id automaticamente; não é o SERIAL do PostgreSQL.
export const adicionalType = defineType({
  name: 'adicional',
  title: 'Adicional',
  type: 'document',
  fields: [
    defineField({
      name: 'nome', title: 'Nome', type: 'string',
      validation: (Rule) => Rule.required().max(50).custom((value) =>
        value === undefined || value.trim().length > 0 || 'Informe um nome que não esteja em branco.'),
    }),
    defineField({
      name: 'descricao', title: 'Descrição', type: 'string',
      validation: (Rule) => Rule.max(100),
    }),
    defineField({
      name: 'valor', title: 'Valor (R$)', type: 'number',
      description: 'De R$ 0,00 a R$ 999,99, com no máximo duas casas decimais.',
      validation: (Rule) => Rule.required().min(0).max(999.99).precision(2),
    }),
    defineField({
      name: 'disponibilidade', title: 'Disponível', type: 'boolean', initialValue: true,
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {title: 'nome', valor: 'valor', disponibilidade: 'disponibilidade'},
    prepare({title, valor, disponibilidade}) {
      return {title, subtitle: `${disponibilidade ? 'Disponível' : 'Indisponível'} • ${
        Number(valor || 0).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}`}
    },
  },
})
