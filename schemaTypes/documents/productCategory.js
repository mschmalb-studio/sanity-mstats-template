// ============================================================================
// SCHEMA — CATEGORIAS DA LOJA (productCategory)
// ----------------------------------------------------------------------------
// Separadas das categorias dos trabalhos, para uma lista não se misturar com a
// outra. Nascem vazias: cada site cria as suas.
import {defineField, defineType} from 'sanity'
import {orderRankField, orderRankOrdering} from '@sanity/orderable-document-list'

export default defineType({
  name: 'productCategory',
  title: 'Categorias da Loja',
  type: 'document',

  orderings: [orderRankOrdering],

  fields: [
    // Campo oculto que gerencia a posição do arrastar e soltar nos bastidores
    orderRankField({type: 'productCategory'}),

    defineField({
      name: 'title',
      title: 'Nome da Categoria',
      type: 'string',
      description: 'Aparece como título do grupo na página da loja.',
      validation: (Rule) => Rule.required().error('Dê um nome à categoria.'),
    }),
  ],

  preview: {
    select: {title: 'title'},
  },
})
