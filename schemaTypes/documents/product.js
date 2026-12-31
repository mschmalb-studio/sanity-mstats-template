// ============================================================================
// SCHEMA — PRODUTOS DA LOJA (product)
// ----------------------------------------------------------------------------
// Um documento por produto. Quando há variações (tamanhos, modelos), cada linha
// da lista corresponde a um item cadastrado na plataforma de vendas externa.
import {defineArrayMember, defineField, defineType} from 'sanity'
import {orderRankField, orderRankOrdering} from '@sanity/orderable-document-list'
import {getGlobalFooterField} from '../../utils/globalFooter'

const PRODUCT_TYPES = [
  {title: 'Print', value: 'print'},
  {title: 'Camiseta', value: 'tshirt'},
  {title: 'Original', value: 'original'},
  {title: 'Flash', value: 'flash'},
  {title: 'Roupa', value: 'clothing'},
  {title: 'Outro', value: 'other'},
]

const STATUS_OPTIONS = [
  {title: '🟢 Disponível', value: 'available'},
  {title: '🔴 Esgotado', value: 'soldOut'},
  {title: '🟡 Em breve', value: 'comingSoon'},
  {title: '⚪ Oculto (não aparece no site)', value: 'hidden'},
]

const PRICE_HINT = 'Só o número, sem R$ (ex: 120). Confira se está igual ao da loja on-line.'
const LINK_HINT = 'Copie o link do item na plataforma de vendas e cole aqui (começa com https://).'

const isAvailable = (document) => document?.status === 'available'
const formatPrice = (price) =>
  typeof price === 'number'
    ? price.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})
    : 'Sem preço'

export default defineType({
  name: 'product',
  title: 'Produtos',
  type: 'document',

  orderings: [orderRankOrdering],

  fields: [
    // Campo oculto que gerencia a posição do arrastar e soltar nos bastidores
    orderRankField({type: 'product'}),

    defineField({
      name: 'title',
      title: 'Nome do Produto',
      type: 'string',
      validation: (Rule) => Rule.required().error('O nome do produto é obrigatório.'),
    }),
    defineField({
      name: 'slug',
      title: 'Slug (URL Amigável)',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (Rule) => Rule.required().error('O slug é obrigatório.'),
    }),
    defineField({
      name: 'status',
      title: 'Situação',
      type: 'string',
      options: {list: STATUS_OPTIONS, layout: 'radio'},
      initialValue: 'available',
      description: 'Em "Esgotado", o site troca o botão pelo aviso de esgotado.',
      validation: (Rule) => Rule.required().error('Escolha a situação do produto.'),
    }),
    defineField({
      name: 'productType',
      title: 'Tipo de Produto',
      type: 'string',
      options: {list: PRODUCT_TYPES},
      validation: (Rule) => Rule.required().error('Escolha o tipo do produto.'),
    }),
    defineField({
      name: 'mainImage',
      title: 'Foto Principal',
      type: 'image',
      options: {hotspot: true},
      fields: [{name: 'alt', type: 'string', title: 'Texto Alternativo (Alt)'}],
      validation: (Rule) => Rule.required().error('A foto principal é obrigatória.'),
    }),
    defineField({
      name: 'gallery',
      title: 'Outras Fotos (Opcional)',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [{name: 'alt', type: 'string', title: 'Texto Alternativo (Alt)'}],
        }),
      ],
    }),
    defineField({
      name: 'description',
      title: 'Descrição',
      type: 'text',
      rows: 5,
      description: 'Inclua aqui material, medidas e tiragem.',
    }),

    // --- PREÇO E LINK (ITEM ÚNICO OU COM VARIAÇÕES) ---
    defineField({
      name: 'hasVariants',
      title: 'Este produto tem variações?',
      type: 'boolean',
      initialValue: false,
      description: 'Ligue para tamanhos ou modelos. Cada variação terá o seu próprio preço e link.',
    }),
    defineField({
      name: 'price',
      title: 'Preço (R$)',
      type: 'number',
      description: PRICE_HINT,
      hidden: ({document}) => Boolean(document?.hasVariants),
      validation: (Rule) =>
        Rule.positive()
          .precision(2)
          .custom((value, {document}) =>
            isAvailable(document) && !document?.hasVariants && value === undefined
              ? 'Informe o preço do produto.'
              : true,
          ),
    }),
    defineField({
      name: 'buyUrl',
      title: 'Link do Produto na Loja On-line',
      type: 'url',
      description: LINK_HINT,
      hidden: ({document}) => Boolean(document?.hasVariants),
      validation: (Rule) =>
        Rule.uri({scheme: ['https']}).custom((value, {document}) =>
          isAvailable(document) && !document?.hasVariants && !value
            ? 'Cole o link do produto na loja on-line.'
            : true,
        ),
    }),
    defineField({
      name: 'variants',
      title: 'Variações',
      type: 'array',
      description: 'Uma linha para cada item cadastrado na loja on-line. Arraste para mudar a ordem.',
      hidden: ({document}) => !document?.hasVariants,
      of: [
        defineArrayMember({
          type: 'object',
          name: 'variant',
          title: 'Variação',
          fields: [
            defineField({
              name: 'name',
              title: 'Nome da Variação',
              type: 'string',
              description: 'Ex: P, M, G, A4, A3.',
              validation: (Rule) => Rule.required().error('Dê um nome à variação.'),
            }),
            defineField({
              name: 'price',
              title: 'Preço (R$)',
              type: 'number',
              description: PRICE_HINT,
              validation: (Rule) =>
                Rule.required().positive().precision(2).error('Informe o preço da variação.'),
            }),
            defineField({
              name: 'buyUrl',
              title: 'Link desta Variação na Loja On-line',
              type: 'url',
              description: LINK_HINT,
              validation: (Rule) =>
                Rule.uri({scheme: ['https']}).custom((value, {document, parent}) =>
                  isAvailable(document) && !parent?.soldOut && !value
                    ? 'Cole o link desta variação na loja on-line.'
                    : true,
                ),
            }),
            defineField({
              name: 'soldOut',
              title: 'Esgotada',
              type: 'boolean',
              initialValue: false,
            }),
          ],
          preview: {
            select: {name: 'name', price: 'price', soldOut: 'soldOut'},
            prepare({name, price, soldOut}) {
              return {
                title: name || 'Variação sem nome',
                subtitle: `${formatPrice(price)}${soldOut ? ' • 🔴 Esgotada' : ''}`,
              }
            },
          },
        }),
      ],
      validation: (Rule) => [
        Rule.custom((variants, {document}) =>
          isAvailable(document) && document?.hasVariants && !variants?.length
            ? 'Adicione pelo menos uma variação ou desligue a opção acima.'
            : true,
        ),
        Rule.custom((variants) => {
          const links = (variants || []).map((variant) => variant?.buyUrl).filter(Boolean)
          return new Set(links).size === links.length
            ? true
            : 'Duas variações estão com o mesmo link. Confira se é isso mesmo.'
        }).warning(),
      ],
    }),

    defineField({
      name: 'featured',
      title: 'Mostrar na Página Inicial?',
      type: 'boolean',
      initialValue: false,
      description: 'Ligue para o produto entrar na amostra da loja na Home.',
    }),

    // --- RODAPÉ GLOBAL ---
    getGlobalFooterField(),
  ],

  preview: {
    select: {title: 'title', type: 'productType', status: 'status', media: 'mainImage'},
    prepare({title, type, status, media}) {
      const typeTitle = PRODUCT_TYPES.find((item) => item.value === type)?.title || 'Sem tipo'
      const statusTitle = STATUS_OPTIONS.find((item) => item.value === status)?.title
      return {
        title: title || 'Produto sem nome',
        subtitle: [typeTitle, statusTitle].filter(Boolean).join(' • '),
        media,
      }
    },
  },
})
