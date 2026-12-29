import { useLayoutEffect, useRef, useState } from 'react'
import 'grow-ui/register/switch'
import 'grow-ui/register/cascader'
import 'grow-ui/register/menu'
import 'grow-ui/register/tooltip'

const places = [
  {
    label: '浙江',
    value: 'zj',
    children: [
      { label: '杭州', value: 'hz' },
      { label: '宁波', value: 'nb' }
    ]
  }
]
const initial = ['zj', 'hz']

export default function HydratedChoices() {
  const [enabled, setEnabled] = useState(true)
  const [path, setPath] = useState(initial)
  const [events, setEvents] = useState('')
  const field = useRef(null)
  const menu = useRef(null)
  useLayoutEffect(() => {
    // React server markup carries primitive attributes. Restore structured
    // properties and exact DOM event handlers on the hydrated nodes.
    const area = field.current
    const actions = menu.current
    const controller = new AbortController()
    const options = { signal: controller.signal }
    area.options = places
    actions.options = ['收藏']
    area.addEventListener('grow-open', () => setEvents((s) => s + '打开'), options)
    actions.addEventListener('select', (e) => setEvents((s) => s + e.detail.value), options)
    return () => controller.abort()
  }, [])
  useLayoutEffect(() => {
    field.current.path = path
  }, [path])
  return (
    <form
      onReset={(e) => {
        e.preventDefault()
        setEnabled(true)
        setPath(initial)
        setEvents('')
      }}
    >
      <grow-switch
        name="news"
        value="yes"
        checked={enabled}
        onChange={(e) => setEnabled(e.currentTarget.checked)}
      >
        订阅
      </grow-switch>
      <grow-cascader
        name="city"
        label="地区"
        ref={field}
        onChange={(e) => setPath(e.nativeEvent.detail.path)}
      />
      <grow-menu label="操作" ref={menu} />
      <grow-tooltip text="订阅和地区可随时更改">说明</grow-tooltip>
      <button
        type="button"
        onClick={() => {
          setEnabled(true)
          setPath(initial)
        }}
      >
        恢复地区
      </button>
      <button type="reset">重置</button>
      <output>{String(enabled) + '|' + path.join('/') + '|' + events}</output>
    </form>
  )
}
