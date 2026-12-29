// Inset the paint, not the 44px pointer target. The background follows the
// content edge, so the padding also reduces its corner radius.
export const insetAction =
  'padding:6px;background-clip:content-box;border-radius:calc(var(--grow-radius-control) - 1px)'

// Only the field shell clips its contents. Floating panels stay outside this
// boundary, and the shell's own focus outline can still extend beyond it.
export const fieldFrame = `
  .frame{display:flex;align-items:center;min-width:0;min-height:46px;overflow:clip;
    border:1px solid var(--grow-border);border-radius:var(--grow-radius-control);
    background:var(--grow-surface) padding-box;box-shadow:inset 0 1px 2px #00000008;
    transition:border-color var(--grow-time-press),background-color var(--grow-time-color)}
  .frame:has([aria-invalid=true]){--_focus:var(--grow-danger);border-color:var(--_focus)}
  .frame:has([aria-expanded=true]){border-color:var(--_focus)}
  .frame:has(.text:focus-visible){outline:2px solid var(--_focus);outline-offset:2px;border-color:var(--_focus)}
  .frame button:has(>svg:only-child){${insetAction}}
`

// Changing the button's own transform can move its hit area away from
// the pointer between press and release. Only animate the glyph.
export const fieldActions = `
  @media(hover:hover){button:enabled:hover{background-color:var(--grow-soft)}}
  button:enabled:active:where(:not([data-picked])){background-color:var(--grow-soft)}
  @media(prefers-reduced-motion:no-preference){
    button>svg{transition:scale var(--grow-time-press) var(--grow-ease)}
    button:enabled:active:not([aria-readonly=true])>svg{scale:.9}
  }
`
