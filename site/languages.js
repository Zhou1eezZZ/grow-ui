import { setLanguage } from './i18n.js'
import './register/calendar.js'
import './register/stepper.js'
import './register/hold-confirm.js'

export function languagePreview() {
  return `<grow-card data-language-demo pad="16" style="margin-block:24px">
   <grow-stack gap="18">
     <grow-stack row spread wrap gap="12">
       <grow-segmented label="预览语言" value="zh-CN">
         <grow-option value="zh-CN">中文</grow-option>
         <grow-option value="en-US">English</grow-option>
       </grow-segmented>
       <grow-switch>从右向左</grow-switch>
     </grow-stack>
     <grow-grid lang="zh-CN" dir="ltr" gap="18" style="--grow-min:238px;align-items:center">
       <grow-calendar value="2028-02-29" style="width:100%"></grow-calendar>
       <grow-stack gap="15">
         <grow-input label="姓名" value="林夏"></grow-input>
         <grow-stack row wrap spread gap="6"><span>人数</span><grow-stepper aria-label="人数" min="1" max="5" value="2"></grow-stepper></grow-stack>
         <grow-hold-confirm></grow-hold-confirm>
         <grow-button variant="link" size="sm">重置确认</grow-button>
       </grow-stack>
     </grow-grid>
   </grow-stack>
 </grow-card>`
}
export function connectLanguages(main) {
  const el = main.querySelector('[data-language-demo]')
  const grid = el.querySelector('grow-grid')
  const direction = el.querySelector('grow-switch')
  const language = el.querySelector('grow-segmented')
  const reset = grid.querySelector('grow-button')
  reset.onclick = () => grid.querySelector('grow-hold-confirm').reset()
  direction.onchange = () => {
    grid.dir = direction.checked ? 'rtl' : 'ltr'
  }
  language.onchange = () => {
    const en = language.value === 'en-US'
    setLanguage(language.value, grid)
    grid.querySelector('grow-input').label = en ? 'Name' : '姓名'
    const people = grid.querySelector('span')
    people.textContent = en ? 'Guests' : '人数'
    grid.querySelector('grow-stepper').setAttribute('aria-label', people.textContent)
    reset.textContent = en ? 'Reset confirmation' : '重置确认'
  }
}
