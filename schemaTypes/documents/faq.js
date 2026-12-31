// ============================================================================
// SCHEMA — PERGUNTAS FREQUENTES / FAQ (faq)
// ----------------------------------------------------------------------------
import {defineField, defineType} from 'sanity'
import {orderRankField, orderRankOrdering} from '@sanity/orderable-document-list'
import {getGlobalFooterField} from '../../utils/globalFooter'

export default defineType({
  name: 'faq',
  title: 'Perguntas Frequentes (FAQ)',
  type: 'document',
  
  // Adiciona a ordenação padrão do plugin de arrastar e soltar
  orderings: [orderRankOrdering],

  fields: [
    // Campo oculto que gerencia a posição do arrastar e soltar nos bastidores
    orderRankField({type: 'faq'}),

    defineField({
      name: 'question',
      title: 'Pergunta',
      type: 'string',
      validation: (Rule) => Rule.required().error('A pergunta é obrigatória.'),
    }),
    defineField({
      name: 'category',
      title: 'Categoria / Tópico (Opcional)',
      type: 'reference',
      to: [{type: 'category'}],
      description: 'Associe a uma categoria para filtrar perguntas por seção no site.',
    }),
    defineField({
      name: 'answer',
      title: 'Resposta Detalhada',
      type: 'array',
      of: [{type: 'block'}],
      validation: (Rule) => Rule.required().error('A resposta é obrigatória.'),
      description: 'Explicação detalhada para a dúvida frequente.',
    }),

    // --- RODAPÉ GLOBAL ---
    getGlobalFooterField(),
  ],

  preview: {
    select: {
      title: 'question',
      subtitle: 'category.title',
    },
    prepare(selection) {
      const {title, subtitle} = selection
      return {
        title: title || 'Pergunta sem título',
        subtitle: subtitle ? `Categoria: ${subtitle}` : 'FAQ Geral',
      }
    },
  },
})