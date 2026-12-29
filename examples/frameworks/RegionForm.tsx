import { useRef, useState } from 'react'
import type {} from 'grow-ui/react-types'
import 'grow-ui/choices'
import 'grow-ui/button'
import 'grow-ui/layout'
import type { Choice, GrowCascader } from 'grow-ui/choices'

const cities = [
  { label: '浙江省', value: 'zj', children: ['杭州', '宁波'] },
  { label: '江苏省', value: 'js', children: ['南京', '苏州'] }
] as const satisfies readonly Choice[]

export default function RegionForm() {
  const area = useRef<GrowCascader>(null)
  const [path, setPath] = useState<string[]>([])
  return (
    <form onReset={() => setPath([])}>
      <grow-stack gap={14}>
        <grow-cascader
          ref={area}
          label="配送地区"
          name="area"
          options={cities}
          path={path}
          required
          clearable
          searchable
          onChange={(event) => setPath(event.nativeEvent.detail.path)}
        />
        <output>{path.join(' / ') || '未选择'}</output>
        <grow-button type="reset" variant="secondary">
          重置
        </grow-button>
      </grow-stack>
    </form>
  )
}
