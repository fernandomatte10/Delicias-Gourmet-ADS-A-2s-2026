
import {defineField, defineType} from 'sanity'

// Schema responsável pelas imagens do carrossel
export const produtoEspecialType = defineType({
  name: 'produtoEspecial',
  title: 'Produtos Especiais',
  type: 'document',

  fields: [
    // Título usado apenas para identificação no Sanity
    defineField({
      name: 'titulo',
      title: 'Título da imagem',
      type: 'string',
    }),

    // Imagem exibida no carrossel do site
    defineField({
      name: 'imagem',
      title: 'Imagem',
      type: 'image',
      options: {
        hotspot: true,
      },
      validation: (Rule) => Rule.required(),
    }),

    // Define se a imagem será exibida no carrossel
    defineField({
      name: 'ativo',
      title: 'Exibir no carrossel',
      type: 'boolean',
      initialValue: true,
    }),
  ],
})
