import { checkoutView, checkoutSource, connectCheckout } from '../checkout.js'

export default {
  id: 'checkout',
  title: '订单确认',
  summary: '挑选规格、修改地址并用券。库存或优惠变化时，核对新价格再提交。',
  category: '购物',
  imports: ['forms', 'commerce', 'choices', 'navigation', 'feedback', 'social'],
  html: () => `<grow-card data-order pad="0">${checkoutView()}</grow-card>`,
  source: checkoutSource,
  mount(root, signal, options = {}) {
    return connectCheckout(root, signal, options)
  }
}
