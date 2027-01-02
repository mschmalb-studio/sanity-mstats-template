// ============================================================================
// SCHEMA — PROJETO / OBRA / ELEMENTO (project)
// ----------------------------------------------------------------------------
import {defineField, defineType} from 'sanity'
import {orderRankField, orderRankOrdering} from '@sanity/orderable-document-list'
import {getGlobalFooterField} from '../../utils/globalFooter'

export default defineType({
  name: 'project',
  title: 'Projetos / Elementos',
  type: 'document',

  orderings: [orderRankOrdering],

  fields: [
    // Campo oculto que gerencia a posição do arrastar e soltar nos bastidores. Itens novos entram no topo.
    orderRankField({type: 'project', newItemPosition: 'before'}),

    defineField({
      name: 'title',
      title: 'Título do Elemento / Obra',
      type: 'string',
      validation: (Rule) => Rule.required().error('O título é obrigatório.'),
    }),
    defineField({
      name: 'subtitle',
      title: 'Subtítulo / Resumo Curto',
      type: 'string',
      description: 'Texto de apoio ou subtítulo exibido abaixo do título principal.',
    }),
    defineField({
      name: 'slug',
      title: 'Slug (URL Amigável)',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required().error('O slug é obrigatório.'),
    }),
    
    // --- CLASSIFICAÇÃO E AUTORIA ---
    defineField({
      name: 'category',
      title: 'Categoria Principal (Filtro Rígido)',
      type: 'reference',
      to: [{type: 'category'}],
      validation: (Rule) => Rule.required().error('Selecione uma categoria para evitar vazamentos de dados.'),
      description: 'Define a macro-categoria deste item (ex: Pintura, Escultura, Curso, Projeto).',
    }),
    defineField({
      name: 'tags',
      title: 'Tags / Palavras-chave (Filtro Flexível)',
      type: 'array',
      of: [{type: 'string'}],
      options: {
        layout: 'tags',
      },
      description: 'Insira palavras-chave livres para cruzamentos (ex: 2026, destaque, serie-azul).',
    }),
    defineField({
      name: 'authorReference',
      title: 'Autor / Responsável (Colaborador da Casa)',
      type: 'reference',
      to: [{type: 'person'}],
      description: 'Opcional: Vincule a uma pessoa já cadastrada na aba "Pessoas / Colaboradores".',
    }),
    defineField({
      name: 'authorExternalName',
      title: 'Autor / Responsável (Nome Externo / Convidado)',
      type: 'string',
      description: 'Use este campo caso o autor não seja um colaborador fixo cadastrado (ex: Artista Convidado).',
    }),

    // --- MÍDIA E GALERIA ---
    defineField({
      name: 'mainImage',
      title: 'Imagem de Capa / Destaque',
      type: 'image',
      options: {hotspot: true},
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Texto Alternativo (Alt)',
        },
      ],
      validation: (Rule) => Rule.required().error('A imagem de capa é obrigatória.'),
    }),
    defineField({
      name: 'gallery',
      title: 'Carrossel / Galeria de Detalhes',
      type: 'array',
      of: [
        {
          type: 'image',
          options: {hotspot: true},
          fields: [
            {
              name: 'alt',
              type: 'string',
              title: 'Texto Alternativo (Alt)',
            },
            {
              name: 'caption',
              type: 'string',
              title: 'Legenda da Foto',
            },
          ],
        },
      ],
      description: 'Adicione múltiplas fotos ou ângulos para exibir nos detalhes do elemento.',
    }),

    // --- CONTEÚDO ---
    defineField({
      name: 'body',
      title: 'Descrição Completa',
      type: 'array',
      of: [{type: 'block'}],
      description: 'Texto detalhado sobre o elemento, ficha técnica, história ou especificações.',
    }),

    // --- RODAPÉ GLOBAL ---
    getGlobalFooterField(),
  ],

  preview: {
    select: {
      title: 'title',
      subtitle: 'subtitle',
      category: 'category.title',
      external: 'authorExternalName',
      internal: 'authorReference.name',
      media: 'mainImage',
    },
    prepare(selection) {
      const {title, category, external, internal, media} = selection
      const author = internal || external || 'Sem autor'
      return {
        title: title || 'Elemento sem Título',
        subtitle: `${category || 'Sem categoria'} | Por: ${author}`,
        media: media,
      }
    },
  },
})