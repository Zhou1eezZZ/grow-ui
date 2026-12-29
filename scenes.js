let checkoutSource
import { entries, icon, link } from './catalog.js'
import { destinations } from './examples/choices.js'
import { notify } from './grow-ui.js'

const photos = [
  {
    file: 'aurora',
    title: '极光之下',
    place: '北境 · 夜行',
    count: 126,
    text: '太阳落下很久之后，山脊上的光才慢慢亮起来。湖面没有风，像有第二片夜空。我们把相机放低，等那道薄荷色的光在雪峰上转一个弯。'
  },
  {
    file: 'tide',
    title: '潮水来信',
    place: '海边 · 清晨',
    count: 83,
    text: '海浪卷起，蓝色在最高的地方变得很薄。透过一层水看天光，眼前有一小片透明的世界。'
  },
  {
    file: 'dune',
    title: '日落的形状',
    place: '沙丘 · 暮色',
    count: 205,
    text: '最后一点阳光刚好落在坡顶，风吹过沙粒，脚印跟着消失。再过几分钟，这些山丘就会变成另一种颜色。'
  }
]
const photoMarkup = () => photos.map((p) => `<img src="./assets/${p.file}.webp" alt="${p.title}">`).join('')
const demos = {
  checkout: { name: '下单' },
  shop: {
    name: '购物',
    title: '选规格到结算',
    desc: '换一个版本，看看库存、数量上限和优惠条件如何一起变化。配送地址用三级选择器，选到区才生效。',
    guide: 'notes-01/002',
    used: [
      'sku-picker',
      'stepper',
      'cascader',
      'coupon',
      'cart-bar',
      'price',
      'favorite',
      'dialog',
      'result'
    ],
    html: () => `<grow-grid id="productCase" gap="24" columns="2">
      <grow-stack gap="16">
        <grow-image src="./assets/pods.webp" ratio="8/5" alt="雾白色无线头戴耳机"></grow-image>
        <grow-stack row spread>
          <h3>云雾 01</h3>
          <grow-favorite icon="bookmark" label="收藏"></grow-favorite>
        </grow-stack>
        <p>无线头戴式耳机 · 雾白</p>
        <grow-coupon heading="首单体验券" amount="50" threshold="699" precision="0"></grow-coupon>
      </grow-stack>
      <grow-stack gap="16" id="checkoutForm">
        <grow-sku-picker label="选择规格" required></grow-sku-picker>
        <grow-stack row spread wrap><b>数量</b><grow-stepper aria-label="购买数量" min="1" value="1" max="4"></grow-stepper></grow-stack>
        <grow-cascader label="配送地区" placeholder="请选择省 / 市 / 区" searchable clearable required></grow-cascader>
        <output id="discount" aria-live="polite"></output>
        <grow-cart-bar label="预览结算" count="1" disabled></grow-cart-bar>
      </grow-stack>
    </grow-grid>
    <grow-dialog heading="核对订单" id="orderPreview">
      <grow-stack gap="14">
        <grow-cell label="云雾 01" id="summaryItem"></grow-cell>
        <grow-cell label="配送地区" id="summaryArea"></grow-cell>
        <grow-stack row spread>合计<grow-price></grow-price></grow-stack>
        <small>本次只模拟结算，不会生成真实订单或扣款。</small>
      </grow-stack>
      <grow-button slot="footer" variant="secondary" data-modify>返回修改</grow-button>
      <grow-button slot="footer" data-submit>确认模拟订单</grow-button>
    </grow-dialog>
    <grow-result heading="模拟订单已确认" tone="success" hidden>
      <span id="orderMessage"></span>
      <grow-button slot="action" data-restart>再试一次</grow-button>
    </grow-result>`,
    bind(root) {
      const sku = root.querySelector('grow-sku-picker'),
        quantity = root.querySelector('grow-stepper'),
        area = root.querySelector('grow-cascader'),
        offer = root.querySelector('grow-coupon'),
        bar = root.querySelector('grow-cart-bar'),
        about = root.querySelector('#discount')
      sku.options = [
        { name: '版本', values: ['轻享版', '降噪版'] },
        { name: '配件', values: ['单机', '旅行套装'] }
      ]
      sku.variants = [
        { id: 'base', values: ['轻享版', '单机'], price: 599, original: 699, stock: 8 },
        { id: 'pack', values: ['轻享版', '旅行套装'], price: 669, original: 769, stock: 2 },
        { id: 'quiet', values: ['降噪版', '单机'], price: 799, original: 999, stock: 4 },
        { id: 'out', values: ['降噪版', '旅行套装'], price: 899, original: 1099, stock: 0 }
      ]
      area.options = destinations
      const review = root.querySelector('#orderPreview'),
        result = root.querySelector('grow-result')
      function reset() {
        sku.value = 'quiet'
        quantity.value = '1'
        area.value = 'binjiang'
        offer.claimed = false
        result.hidden = true
        root.querySelector('#productCase').hidden = false
        update()
      }
      function update() {
        const option = sku.selected
        if (option && Number(quantity.max) !== option.stock) {
          quantity.max = String(option.stock)
          if (quantity.valueAsNumber > option.stock) quantity.value = String(option.stock)
        }
        const qty = quantity.valueAsNumber
        const ok = !!option && Number.isInteger(qty) && qty > 0 && qty <= option.stock
        const total = ok ? option.price * qty : 0
        const saving = total >= offer.threshold && offer.claimed ? offer.amount : 0
        bar.amount = total - saving
        bar.original = saving ? total : null
        bar.count = ok ? qty : 0
        bar.disabled = !ok || !area.value
        offer.disabled = !ok || total < offer.threshold
        about.textContent = !option
          ? '请选齐版本和配件'
          : !ok
            ? '请检查购买数量'
            : !area.value
              ? '请选择完整配送地区'
              : saving
                ? '已抵扣 ¥' + saving
                : offer.disabled
                  ? '满 ¥699 可用体验券'
                  : '领取体验券可减 ¥50'
      }
      for (const field of [sku, quantity, area, offer]) {
        field.addEventListener('input', update)
        field.addEventListener('change', update)
      }
      bar.addEventListener('checkout', () => {
        if (bar.disabled) return
        root.querySelector('#summaryItem').value = sku.selection.join(' · ') + ' × ' + quantity.value
        root.querySelector('#summaryArea').value = area.labels.join(' · ')
        review.querySelector('grow-price').amount = bar.amount
        review.showModal()
      })
      review.querySelector('[data-modify]').onclick = () => review.close()
      review.querySelector('[data-submit]').onclick = () => {
        review.close()
        root.querySelector('#productCase').hidden = true
        result.hidden = false
        root.querySelector('#orderMessage').textContent =
          '云雾 01 × ' + bar.count + '，共 ¥' + bar.amount + '。没有发生真实交易。'
        result.querySelector('grow-button').focus({ preventScroll: true })
      }
      result.querySelector('grow-button').onclick = () => {
        reset()
        sku.focus()
      }
      reset()
    }
  },
  album: {
    name: '相册',
    title: '看图、点赞与归档',
    desc: '在相册里左右滑动，放大细看。每张相片分别记录点赞和归档位置，切换回来仍保留原状态。',
    guide: 'notes-11/018',
    used: ['carousel', 'image-viewer', 'favorite', 'avatar', 'menu', 'read-more', 'button'],
    html: () => `<grow-stack id="albumCase" gap="16">
      <grow-stack row spread>
        <grow-stack row gap="10">
          <grow-avatar name="林澈" src="./assets/tide.webp" size="39"></grow-avatar>
          <grow-stack gap="0"><b>林澈</b><small>光影旅行手记</small></grow-stack>
        </grow-stack>
        <grow-menu label="存入相册" id="savePhoto"></grow-menu>
      </grow-stack>
      <grow-carousel label="旅行摄影">${photoMarkup()}</grow-carousel>
      <grow-stack row spread wrap>
        <h3 id="photoName"></h3>
        <grow-stack row gap="6">
          <grow-favorite aria-label="点赞" count="126"></grow-favorite>
          <grow-button data-zoom variant="secondary" size="sm">看大图 ${icon('diagonal', 15)}</grow-button>
        </grow-stack>
      </grow-stack>
      <grow-read-more lines="2" more-label="展开拍摄手记"></grow-read-more>
      <output id="savedLocation" aria-live="polite"></output>
      <grow-image-viewer heading="查看原图">${photoMarkup()}</grow-image-viewer>
    </grow-stack>`,
    bind(root) {
      const carousel = root.querySelector('grow-carousel'),
        zoom = root.querySelector('grow-image-viewer'),
        like = root.querySelector('grow-favorite'),
        menu = root.querySelector('grow-menu')
      const data = photos.map((p) => ({ ...p, liked: false, saved: '' }))
      menu.options = [
        { label: '我的收藏', value: 'saved', children: ['壁纸', '旅行', '封面', '色彩灵感'] },
        { label: '共享相册', value: 'team', children: ['自然光', '海边', '极地'] },
        '稍后再看'
      ]
      function sync() {
        const current = data[carousel.index]
        if (!current) return
        root.querySelector('#photoName').textContent = current.title
        root.querySelector('grow-read-more').textContent = current.text
        like.checked = current.liked
        like.count = current.count
        root.querySelector('#savedLocation').textContent = current.saved
          ? '已存入 ' + current.saved
          : current.place
      }
      root.querySelector('[data-zoom]').onclick = () => zoom.showModal(carousel.index)
      zoom.addEventListener('change', () => carousel.goTo(zoom.index))
      carousel.addEventListener('change', sync)
      like.addEventListener('change', () =>
        Object.assign(data[carousel.index], { liked: like.checked, count: like.count })
      )
      menu.addEventListener('select', (e) => {
        data[carousel.index].saved = e.detail.labels.join(' / ')
        sync()
        notify('已存入「' + e.detail.label + '」', { tone: 'success' })
      })
      sync()
    }
  },
  chat: {
    name: '对话',
    title: '消息发送与失败重试',
    desc: '输入一条消息，观察发送、正在输入和已读状态。打开失败模拟，再从原气泡重试，输入内容只留在当前页面。',
    guide: 'notes-11/012',
    used: ['chat-bubble', 'typing', 'avatar', 'textarea', 'switch', 'stream', 'button'],
    html: () => `<grow-stack id="chatCase" gap="12">
      <grow-stack row spread wrap>
        <grow-stack row gap="10">
          <grow-avatar name="小满" color="mint" status="online" size="38"></grow-avatar>
          <grow-stack gap="0"><b>小满</b><small>本地模拟对话</small></grow-stack>
        </grow-stack>
        <grow-switch>模拟发送失败</grow-switch>
      </grow-stack>
      <div id="chatLog" role="log" aria-label="本地对话记录" tabindex="0">
        <grow-chat-bubble>周末去哪儿走走？</grow-chat-bubble>
        <grow-chat-bubble mine status="read">我想找一片安静的海。</grow-chat-bubble>
        <grow-chat-bubble>去灯塔边吧，那里的日落很美。</grow-chat-bubble>
      </div>
      <grow-textarea aria-label="消息" rows="2" autosize max-rows="3" maxlength="220" placeholder="输入消息…" hint="⌘ / Ctrl + 回车发送"></grow-textarea>
      <grow-stack row spread>
        <grow-button variant="ghost" data-fill>试一条示例</grow-button>
        <grow-button data-send disabled>发送 ${icon('arrow', 17)}</grow-button>
      </grow-stack>
    </grow-stack>`,
    bind(root, signal) {
      const input = root.querySelector('grow-textarea'),
        log = root.querySelector('#chatLog'),
        send = root.querySelector('[data-send]'),
        fault = root.querySelector('grow-switch')
      const replies = ['那我们傍晚五点在车站见。', '我带上相机，给你留一张好看的照片。', '好，路上见。']
      let counter = 0
      const scroll = () => {
        log.scrollTop = log.scrollHeight
      }
      const later = (fn, time) => {
        const timer = setTimeout(() => {
          if (!signal.aborted) fn()
        }, time)
        signal.addEventListener('abort', () => clearTimeout(timer), { once: true })
      }
      const transmit = (msg, fail) => {
        msg.status = 'sending'
        later(() => {
          if (fail) {
            msg.status = 'failed'
            scroll()
            return
          }
          msg.status = 'sent'
          const dots = document.createElement('grow-typing')
          dots.label = '小满正在输入'
          log.append(dots)
          scroll()
          later(() => {
            dots.remove()
            msg.status = 'read'
            const reply = document.createElement('grow-chat-bubble')
            reply.animated = true
            const stream = document.createElement('grow-stream')
            reply.append(stream)
            log.append(reply)
            stream.write(replies[counter++ % replies.length])
            stream.finish()
            scroll()
          }, 850)
        }, 340)
      }
      const update = () => {
        send.disabled = !input.value.trim()
      }
      input.addEventListener('input', update)
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing && !e.repeat) {
          e.preventDefault()
          send.click()
        }
      })
      root.querySelector('[data-fill]').onclick = () => {
        input.value = '好呀，几点见？'
        update()
        input.focus()
      }
      send.onclick = () => {
        if (!input.value.trim()) return
        const msg = document.createElement('grow-chat-bubble')
        msg.mine = true
        msg.animated = true
        msg.textContent = input.value.trim()
        msg.addEventListener('retry', () => {
          if (msg.status === 'failed') {
            fault.checked = false
            transmit(msg, false)
          }
        })
        log.append(msg)
        input.value = ''
        update()
        scroll()
        transmit(msg, fault.checked)
      }
    }
  },
  stay: {
    name: '出行',
    title: '日期与住宿预算',
    desc: '先选入住日，再跨月选择离店日。单价、晚数和房间数共同决定合计，选完前可以随时重来。',
    guide: 'notes-34/035',
    used: ['calendar', 'stepper', 'price', 'image', 'button'],
    html: () => `<grow-grid columns="2" gap="24" id="stayCase">
      <grow-stack gap="18">
        <grow-image src="./assets/dune.webp" ratio="8/5" alt="赤红沙丘与落日"></grow-image>
        <grow-stack gap="7">
          <h3>落日沙丘小屋</h3><small>双人房 · 每间每晚 ¥420</small>
        </grow-stack>
        <grow-stack row spread wrap><b>房间</b><grow-stepper min="1" max="5" value="1" aria-label="房间数"></grow-stepper></grow-stack>
        <grow-stack row spread wrap id="staySummary">
          <output aria-live="polite"></output><grow-price amount="840"></grow-price>
        </grow-stack>
      </grow-stack>
      <grow-stack gap="10">
        <grow-calendar mode="range" label="入住与离店日期"></grow-calendar>
        <grow-button id="resetStay" variant="secondary">重新选择</grow-button>
      </grow-stack>
    </grow-grid>`,
    bind(root) {
      const field = root.querySelector('grow-calendar'),
        qty = root.querySelector('grow-stepper'),
        amount = root.querySelector('grow-price')
      function add(days) {
        const d = new Date()
        d.setDate(d.getDate() + days)
        return [
          d.getFullYear(),
          String(d.getMonth() + 1).padStart(2, '0'),
          String(d.getDate()).padStart(2, '0')
        ].join('-')
      }
      field.setAttribute('min', add(0))
      field.setAttribute('max', add(365))
      field.month = add(4).slice(0, 7)
      field.value = add(4) + '/' + add(6)
      function update() {
        const valid = field.complete && field.days > 0 && qty.checkValidity() && qty.valueAsNumber > 0
        amount.hidden = !valid
        if (valid) amount.amount = 420 * field.days * qty.valueAsNumber
        root.querySelector('output').textContent = !field.start
          ? '请选择入住日'
          : !field.end
            ? '请选择离店日'
            : !field.days
              ? '至少选择一晚'
              : !valid
                ? '请检查房间数'
                : field.days + ' 晚 · ' + qty.value + ' 间'
      }
      field.addEventListener('input', update)
      qty.addEventListener('input', update)
      root.querySelector('#resetStay').onclick = () => {
        field.clear()
        field.focus()
        update()
      }
      update()
    }
  },
  post: {
    name: '创作',
    title: '裁剪照片，预览动态',
    desc: '试着拖动照片、放大细节，再给照片配一句话。预览和回应只在当前页面生效，返回编辑时保留草稿。',
    guide: 'notes-34/035',
    used: ['cropper', 'textarea', 'input', 'image', 'avatar', 'reactions', 'button'],
    html: () => `<grow-grid columns="2" gap="24" id="editPost">
      <grow-cropper src="./assets/aurora.webp" label="裁剪照片"></grow-cropper>
      <grow-stack gap="15">
        <grow-textarea label="动态正文" rows="3" max-rows="5" maxlength="140" autosize placeholder="写下此刻的感受"></grow-textarea>
        <grow-input label="图片描述" maxlength="90" hint="让听到描述的人也能了解画面"></grow-input>
        <grow-button id="previewPost" disabled>预览动态 ${icon('arrow', 17)}</grow-button>
        <small>照片只在本机处理，不会上传。切换到其他场景后草稿清空。</small>
        <output aria-live="polite"></output>
      </grow-stack>
    </grow-grid>
    <grow-grid columns="2" gap="24" id="draftPost" hidden>
      <grow-image ratio="1/1" alt="已裁剪的照片"></grow-image>
      <grow-stack gap="18">
        <grow-stack row gap="10">
          <grow-avatar name="林澈" color="mint" size="42"></grow-avatar>
          <grow-stack gap="1"><b>林澈</b><small>刚刚 · 仅预览</small></grow-stack>
        </grow-stack>
        <h3 tabindex="-1">我的动态</h3>
        <p id="postCaption"></p>
        <grow-reactions multiple label="回应这张照片"></grow-reactions>
        <grow-button id="editAgain" variant="secondary">${icon('edit', 16)} 继续编辑</grow-button>
      </grow-stack>
    </grow-grid>`,
    bind(root, signal) {
      const $ = (s) => root.querySelector(s)
      const crop = $('grow-cropper'),
        caption = $('grow-textarea'),
        description = $('grow-input')
      const edit = $('#editPost'),
        draft = $('#draftPost'),
        button = $('#previewPost'),
        photo = $('#draftPost grow-image'),
        note = $('output')
      let url,
        revision = 0
      caption.value = '在山谷里等到了一整片绿色的夜空。'
      description.value = '薄荷色极光照亮雪山，湖里映着山影。'
      const release = () => {
        if (url) {
          photo.removeAttribute('src')
          URL.revokeObjectURL(url)
          url = null
        }
      }
      const available = () => {
        button.disabled = !crop.ready || crop.loading
      }
      crop.addEventListener('grow-loadstart', () => {
        revision++
        note.textContent = ''
        description.value = ''
        $('grow-reactions').values = []
        available()
      })
      crop.addEventListener('ready', available)
      crop.addEventListener('grow-error', available)
      crop.addEventListener('input', () => revision++)
      available()
      button.onclick = async () => {
        if (!crop.ready || button.loading) return
        note.textContent = ''
        const target = revision
        button.loading = true
        try {
          const image = await crop.toBlob(720)
          if (signal.aborted || target !== revision) return
          release()
          url = URL.createObjectURL(image)
          photo.alt = description.value.trim() || '已裁剪的照片'
          photo.src = url
          $('#postCaption').textContent = caption.value.trim()
          edit.hidden = true
          draft.hidden = false
          draft.querySelector('h3').focus({ preventScroll: true })
          draft.scrollIntoView({ block: 'nearest' })
        } catch {
          if (!signal.aborted) note.textContent = '没有生成预览。请重试或重新选择图片。'
        } finally {
          button.loading = false
          available()
        }
      }
      $('#editAgain').onclick = () => {
        draft.hidden = true
        edit.hidden = false
        release()
        caption.focus({ preventScroll: true })
        edit.scrollIntoView({ block: 'nearest' })
      }
      signal.addEventListener('abort', release, { once: true })
    }
  },
  music: {
    name: '音乐',
    title: '音乐试听与播放设置',
    desc: '播放一段原创电子音乐。调整倍速和循环开关，打开控制面板后，只有点确定才会改变播放速度。',
    guide: 'notes-20/020',
    used: ['audio', 'picker', 'favorite', 'switch', 'cell', 'image', 'button'],
    html: () => `<grow-stack gap="18" id="musicCase">
      <grow-image src="./assets/aurora.webp" ratio="2/1" alt="湖面倒映极光"></grow-image>
      <grow-audio heading="Polar Drift" artist="极光漂流 · 20 秒" preload="metadata" src="./assets/drift.mp3"></grow-audio>
      <grow-stack row spread wrap>
        <grow-favorite label="喜欢" count="208"></grow-favorite>
        <grow-switch>单曲循环</grow-switch>
      </grow-stack>
      <grow-cell button label="播放速度" value="1×"></grow-cell>
      <grow-picker heading="选择播放速度" value="1">
        <option value="0.75">0.75×</option><option value="1">正常速度</option>
        <option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option>
      </grow-picker>
    </grow-stack>`,
    bind(root) {
      const audio = root.querySelector('grow-audio'),
        picker = root.querySelector('grow-picker'),
        cell = root.querySelector('grow-cell')
      root.querySelector('grow-switch').onchange = (e) => audio.toggleAttribute('loop', e.target.checked)
      cell.onclick = () => {
        picker.value = String(audio.playbackRate)
        picker.showModal()
      }
      picker.addEventListener('change', () => {
        audio.playbackRate = Number(picker.value)
      })
      audio.media.addEventListener('ratechange', () => {
        cell.value = audio.playbackRate + '×'
      })
    }
  }
}
// Assemble a fresh example from its template and binding function. Do not
// serialize the live DOM, which may contain an edited message or a local photo.
function exampleFile(key, modules) {
  const demo = demos[key]
  const base = new URL('.', import.meta.url).href
  const globals =
    key === 'checkout'
      ? checkoutSource()
      : key === 'shop'
        ? 'const destinations = ' + JSON.stringify(destinations, null, 2)
        : key === 'album'
          ? 'const photos = ' + JSON.stringify(photos, null, 2)
          : ''
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${demo.title} · grow-ui</title>
  <link rel="stylesheet" href="${base}scenes.css">
  <style>
    :root { --header: 0px; --grow-font: "PingFang SC", "Helvetica Neue", Arial, sans-serif }
    body { margin:0; background:var(--grow-canvas); color:var(--grow-fg); font:16px/1.6 var(--grow-font) }
    main { width:min(850px,92vw); margin:clamp(18px,6vw,70px) auto }
    h1 { font-size:clamp(24px,4vw,34px); line-height:1.35; margin:0 0 12px }
    h3,p { margin:0 }
    main > p { font-size:15px; color:var(--grow-muted); margin-bottom:24px }
  </style>
</head>
<body>
<main>
  <h1>${demo.title}</h1>
  <p>${demo.desc}</p>
  <grow-card id="liveScene" data-case="${key}">
    <h2 style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden">交互预览</h2>
    ${demo.html().replaceAll('./assets/', base + 'assets/')}
  </grow-card>
</main>
<script type="module">
// For a standalone project, replace these module and asset URLs with your own copies.
import { notify } from '${base}grow-ui.js'
${modules.map((name) => "import '" + base + name + ".js'").join('\n')}
${globals}

function ${demo.bind.toString()}

const controller = new AbortController()
bind(document.querySelector('#liveScene'),controller.signal)
window.addEventListener('pagehide',e=>{ if (!e.persisted) controller.abort() })
</script>
</body>
</html>`
}

const current = (key) => (Object.hasOwn(demos, key) ? key : 'shop')
const groups = (used) => [...new Set(used.map((x) => x.module).filter(Boolean))]
const lookup = (demo) => demo.used.map((id) => entries.find((x) => x.id === id)).filter(Boolean)
export async function view(key) {
  const name = current(key)
  if (name === 'checkout' && !checkoutSource) {
    const module = await import('./checkout.js')
    checkoutSource = module.checkoutSource
    demos.checkout = module.checkoutScene
  }
  const demo = demos[name]
  const used = lookup(demo)
  const modules = groups(used)
  await Promise.all(modules.map((name) => import('./' + name + '.js')))
  return `<section data-page id="stories">
    <grow-stack row spread wrap id="sceneHeading">
      <h1>消费场景</h1>
      <grow-segmented label="选择场景" value="${name}">
        ${Object.entries(demos)
          .map(([id, d]) => `<grow-option value="${id}">${d.name}</grow-option>`)
          .join('')}
      </grow-segmented>
    </grow-stack>
    <div id="storyLayout">
      <grow-card id="liveScene" data-case="${name}">
        <h2 data-sr>交互预览</h2>
        ${demo.html()}
      </grow-card>
      <section id="outlineCase">
        <grow-badge tone="accent" dot>交互示例</grow-badge>
        <h2>${demo.title}</h2>
        <p>${demo.desc}</p>
        <h3>用到的组件</h3>
        <grow-stack row wrap gap="8">
          ${used.map((e) => `<grow-button size="sm" variant="secondary" href="#components/${e.id}">${e.name} ${icon('diagonal', 13)}</grow-button>`).join('')}
        </grow-stack>
        ${link(demo.guide, '阅读设计依据 ' + icon('arrow', 16))}
        <grow-stack gap="6" id="exportScene">
          <grow-button data-export-scene variant="secondary" download="grow-ui-${name}.html">${icon('download', 17, 'animated')} 下载 HTML 示例</grow-button>
          <small>联网打开，包含初始数据和交互代码。</small>
        </grow-stack>
      </section>
    </div>
  </section>`
}

export function connect(root, key, signal) {
  const el = root.querySelector('#liveScene')
  root.querySelector('#sceneHeading grow-segmented').addEventListener('change', (e) => {
    location.hash = 'scenes/' + e.currentTarget.value
  })
  const name = current(key)
  demos[name].bind(el, signal)
  const sample = exampleFile(name, groups(lookup(demos[name])))
  const url = URL.createObjectURL(new Blob([sample], { type: 'text/html;charset=utf-8' }))
  root.querySelector('[data-export-scene]').setAttribute('href', url)
  signal.addEventListener('abort', () => URL.revokeObjectURL(url), { once: true })
}
