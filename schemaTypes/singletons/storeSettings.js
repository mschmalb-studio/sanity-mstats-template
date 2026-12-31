// ============================================================================
// SCHEMA — CONFIGURAÇÕES DA LOJA (storeSettings)
// ----------------------------------------------------------------------------
// O site é só a vitrine. Carrinho, pagamento, cadastro do cliente, estoque e
// entrega ficam na plataforma de vendas externa (ex: InfinitePay).
import {defineField, defineType} from 'sanity'
import {getGlobalFooterField} from '../../utils/globalFooter'

export default defineType({
  name: 'storeSettings',
  title: 'Configurações da Loja',
  type: 'document',

  fields: [
    defineField({
      name: 'showStore',
      title: 'Mostrar loja no site',
      type: 'boolean',
      initialValue: false,
      description:
        'Desligado: o botão, o item do menu, a amostra na página inicial e a página da loja somem do site. Os produtos cadastrados continuam guardados aqui.',
    }),
    defineField({
      name: 'title',
      title: 'Título da Loja',
      type: 'string',
      initialValue: 'Loja',
    }),
    defineField({
      name: 'intro',
      title: 'Texto de Abertura',
      type: 'text',
      rows: 3,
      description: 'Frase curta exibida no topo da página da loja.',
    }),
    defineField({
      name: 'storeUrl',
      title: 'Link Geral da Loja On-line',
      type: 'url',
      description: 'Endereço da sua loja na plataforma de vendas (começa com https://).',
      validation: (Rule) => Rule.uri({scheme: ['https']}).error('O link precisa começar com https://'),
    }),
    defineField({
      name: 'buttonText',
      title: 'Texto do Botão dos Produtos',
      type: 'string',
      initialValue: 'Ver na loja on-line',
      description: 'O mesmo texto vale para todos os produtos.',
    }),
    defineField({
      name: 'shippingInfo',
      title: 'Entregas e Trocas',
      type: 'text',
      rows: 5,
      description: 'Prazos, retirada no studio e regras de troca.',
    }),

    // --- RODAPÉ GLOBAL ---
    getGlobalFooterField(),
  ],

  preview: {
    select: {showStore: 'showStore'},
    prepare({showStore}) {
      return {
        title: 'Configurações da Loja',
        subtitle: showStore ? '🟢 Visível no site' : '⚪ Oculta no site',
      }
    },
  },
})
