import { register, scan } from 'grow-ui/auto'
import { GrowIcon } from 'grow-ui'
import { symbolNames } from 'grow-ui/symbols'
import type { Choice, ChoiceChange } from 'grow-ui/choices'
import { GrowCascader, GrowCalendar, GrowSkuPicker } from 'grow-ui/all'
await register('cascader', 'calendar')
await scan()
GrowIcon.register({ 'extra-shape': ['M3 4h10', 'M12 17h8'] })
symbolNames.includes('star')
const choice: GrowCascader = document.createElement('grow-cascader')
choice.options = [{ label: '省', value: 'p', children: [{ label: '市', value: 'c' }] }] as const
choice.path = ['p', 'c']
choice.addEventListener('change', (event) => {
  const detail: ChoiceChange = event.detail
  const text: string = detail.labels.join(' ')
  const form = event.currentTarget.form
})
choice.addEventListener('keydown', (e) => e.key)
const sku: GrowSkuPicker = document.createElement('grow-sku-picker')
sku.addEventListener('change', (e) => e.detail.variant?.price)
const calendar: GrowCalendar = document.createElement('grow-calendar')
calendar.addEventListener('change', (e) => e.detail.days)
document.createElement('grow-virtual-list').addEventListener('change', (e) => e.detail.index)
document.createElement('grow-keypad').addEventListener('done', (e) => e.detail.value)
document.createElement('grow-reactions').addEventListener('beforechange', (e) => e.detail.items)
document.createElement('grow-cropper').addEventListener('ready', (e) => e.detail.width)
document.createElement('grow-copy').addEventListener('copy-error', (e) => e.detail.reason)

import { applyPalette, createPalette, checkPalette, resetPalette, paletteCSS } from 'grow-ui/colors'
const localPalette = createPalette('#ab73f9', { secondary: '#567fff', dark: { canvas: '#090b10' } })
const row = document.createElement('grow-stack')
if (!checkPalette(localPalette).length) applyPalette(localPalette, row)
resetPalette(row)
paletteCSS(createPalette({ primary: '#38a' }), 'light')
calendar.showYears()
calendar.showMonths()
calendar.today()
const picker = document.createElement('grow-date-picker')
picker.mode = 'range'
picker.showPicker()
picker.hidePicker(false)
