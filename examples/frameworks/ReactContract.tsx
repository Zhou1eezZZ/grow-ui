// This file is compiled without local tag declarations. It checks editor
// inference on real JSX as well as direct imports from the type-only entry.
import { createRef } from 'react'
import type { JSX } from 'react'
import type { GrowTag, GrowProps } from 'grow-ui/react-types'
import type { GrowCascader, ChoiceChange, GrowIcon } from 'grow-ui/all'

type Assert<T extends true> = T
type Same<A, B> = [A, B] extends [B, A] ? true : false
type Tags = Extract<keyof HTMLElementTagNameMap, `grow-${string}`>
export type Coverage = [
  Assert<Same<GrowTag, Tags>>,
  Assert<Same<GrowTag, Extract<keyof JSX.IntrinsicElements, `grow-${string}`>>>,
  Assert<Same<JSX.IntrinsicElements['grow-cascader'], GrowProps<'grow-cascader'>>>
]

const area = createRef<GrowCascader>()
const icon = createRef<GrowIcon>()

export default function ReactContract() {
  return (
    <grow-stack gap={12} style={{ '--grow-icon-stroke': 2 }}>
      <grow-cascader
        label="地区"
        options={[{ label: '浙江', value: 'zj', children: ['杭州'] }] as const}
        ref={area}
        onChange={(e) => {
          const change: ChoiceChange = e.nativeEvent.detail
          const target: GrowCascader = e.currentTarget
          if (target.path.length !== change.path.length) throw new Error('路径未同步')
        }}
      />
      <grow-menu
        options={['稍后阅读']}
        onselect={(e) => {
          const item: string = e.detail.label
          e.currentTarget.label = item
        }}
      />
      <grow-autocomplete
        ongrow-select={(e) => {
          e.currentTarget.value = e.detail.value
        }}
      />
      <grow-table
        columns={[{ key: 'title' }]}
        rows={[{ title: '旅行' }]}
        onsort={(e) => {
          e.currentTarget.sortKey = e.detail.key
        }}
      />
      <grow-pull-refresh onrefresh={(e) => e.detail.finish()} />
      <grow-cropper
        onready={(e) => {
          e.currentTarget.title = String(e.detail.width)
        }}
      />
      <grow-loader state="thinking" />
      <grow-button onClick={() => area.current?.show()}>
        <grow-icon ref={icon} size={18} name="planet" animated duotone />
        挑选地区
      </grow-button>
    </grow-stack>
  )
}
