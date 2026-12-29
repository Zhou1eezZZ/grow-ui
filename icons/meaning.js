// Build input only. A glyph carries just its own motion ID into the browser.
const groups = {
  right: ['向右探出', 'arrow chevron play skip-next fast-forward sign-in sign-out redo export'],
  left: ['向左收回', 'back chevron-left backspace reply undo parcel-return'],
  up: ['向上提起', 'chevron-up arrow-up pin-to-top'],
  down: ['向下轻点', 'down arrow-down refresh'],
  fly: ['斜向起飞', 'diagonal send navigation trend-up external-link resize'],
  lift: ['离地上升', 'plane balloons dumbbell'],
  take: ['向上送出', 'upload share cloud-upload'],
  drop: ['落入托盘', 'download inbox archive cloud-download printer'],
  swap: ['双向交错', 'exchange signpost compare-horizontal shuffle translate sort replace'],
  fold: [
    '开合回弹',
    'book map mail folder window door laptop clapperboard study columns sidebar split-view folder-open glasses compass-tool filter layout spreadsheet'
  ],
  expand: [
    '两侧展开',
    'menu code crop frame curtains chevrons-up-down split-bill fullscreen maximize line-height'
  ],
  stack: ['层叠展开', 'layers copy box sandwich burger database shapes wardrobe'],
  plus: ['十字旋合', 'plus add-user first-aid heart-add cart-add video-call file-plus'],
  press: ['按下回弹', ''],
  snap: [
    '收紧释放',
    'minus pause stop pointer power keyboard mouse gamepad command calculator plug socket usb-drive sd-card hard-drive bluetooth user-minus game minimize save group move bandage'
  ],
  cross: [
    '交叉收束',
    'close circle-x mute eye-off notification-off microphone-off location-off wifi-off link-off'
  ],
  focus: ['对焦捕捉', 'search camera binoculars target vr-headset face-scan mirror zoom-in zoom-out'],
  scan: ['扫描掠过', 'scan'],
  check: [
    '勾选落笔',
    'check circle-check shield calendar medal bookmark-check order-check shopping-list package-check verified user-check shield-check list-check select-all'
  ],
  draw: [
    '沿线绘制',
    'route bezier lasso ruler underline receipt file-text clipboard ticket passport function sigma stethoscope rainbow bridge heart-break fingerprint strikethrough prism page-break'
  ],
  write: ['笔尖划过', 'edit pen-nib brush highlighter draft paint-roller eraser eyedropper'],
  cursor: ['光标闪动', 'terminal prompt text code-block binary cursor-text'],
  toggle: ['滑块吸附', 'toggle tape-measure wallet'],
  spring: ['舒展生长', 'sprout flower houseplant leaf spa tree pine palm cactus mushroom fire'],
  sun: ['光芒舒展', 'sun sunrise lightbulb lamp lighthouse flashlight'],
  spark: ['星光绽放', 'spark star moon wand discount reviews perfume'],
  turn: [
    '惯性回旋',
    'replay repeat repost refund settings rotate-screen hourglass contrast sync hurricane atom'
  ],
  spin: ['转轴旋动', 'fan washer vinyl'],
  dial: ['指针回摆', 'clock compass safe history watch'],
  orbit: ['星环掠过', 'planet'],
  axis: ['侧倾回正', 'globe eclipse at'],
  cells: ['单元跃动', 'grid matrix hashtag chip palette puzzle chart-pie'],
  beat: ['心跳双拍', 'heart message-heart record'],
  pulse: ['脉搏传递', 'motion pulse brain waveform smartwatch'],
  sound: [
    '声波扩散',
    'volume megaphone contactless rss wifi cast podcast radio live router satellite trumpet phone-call'
  ],
  music: ['节拍律动', 'music headphones support speaker mic guitar earbuds karaoke playlist'],
  bars: ['节奏起伏', 'equalizer piano chart-bar audiobook'],
  flash: ['瞬时点亮', 'bolt thunderstorm train projector'],
  bell: ['铃铛轻摆', 'bell'],
  dots: ['逐点弹起', 'dots grip-vertical message-dots'],
  land: [
    '落稳回弹',
    'pin home tent hotel mountain sofa bed table fridge oven bathtub store bank stamp toolbox briefcase parking suitcase backpack fuel bookmark tooth pet-house bowl crown bread croissant sushi chef-hat'
  ],
  swing: [
    '悬挂轻晃',
    'bag basket handbag price-tag hanger shirt dress ribbon cable-car bucket kettlebell store-bag'
  ],
  roll: ['车轮缓冲', 'cart truck bus car bicycle scooter'],
  rotor: ['旋翼起伏', 'helicopter'],
  hover: ['四旋翼起飞', 'drone'],
  float: ['水面浮动', 'ferry waves swimming whale turtle octopus'],
  steam: ['热气升腾', 'coffee flask'],
  rain: ['水滴飘落', 'rain snow hail shower faucet'],
  pour: ['倾斜倒入', 'watering-can teapot wine-glass beer juice water-bottle paint-bucket'],
  hop: ['蓄力弹跳', 'basketball football jump-rope donut rabbit paw'],
  race: ['蓄力前冲', 'sneaker running footprints racket boxing-glove delivery-bike'],
  wave: ['抬手示意', 'hand-wave peace thumb-up'],
  nod: [
    '点头回应',
    'person people contacts profile-card smile wow wink sad sticker yoga baby family cat dog panda fox bear elephant'
  ],
  pop: ['惊喜弹出', 'gift group-chat quote party trophy info alert-circle exclamation popcorn graduation'],
  blink: ['眨眼观察', 'eye robot bot-chat'],
  shutter: ['画面开合', 'photo video film cinema'],
  shake: ['短促振动', 'vibrate drill saw whistle'],
  lock: ['咬合回弹', 'key magnet link paperclip handshake privacy'],
  lid: ['启合轻晃', 'cloche cash-register piggy-bank'],
  swipe: ['刷卡掠过', 'credit-card membership cash red-envelope cassette comb'],
  tip: ['重心倾转', 'percent coupon'],
  coin: ['硬币弹起', 'coins'],
  flip: ['币面翻转', 'currency-yuan'],
  tumble: ['方块翻滚', 'dice'],
  piece: ['提子落定', 'chess'],
  tap: ['抡锤轻敲', 'hammer'],
  twist: ['定轴拧动', 'screwdriver wrench'],
  sweep: ['贴地轻扫', 'broom'],
  pivot: ['镜筒抬起', 'telescope'],
  inject: ['推杆按入', 'syringe'],
  rock: ['胶囊轻滚', 'pill'],
  curl: ['蜷曲回弹', 'shrimp'],
  slice: ['托起一角', 'pizza cake-slice'],
  scoop: ['奶球回弹', 'ice-cream'],
  fries: ['逐根弹起', 'fries'],
  leaf: ['叶片轻颤', 'apple carrot'],
  level: ['天平摆动', 'balance'],
  fill: ['蓄力充盈', 'thermometer lungs'],
  lines: ['逐行展开', 'chat subtitles align-left bold italic passcode'],
  rows: ['条目依次展开', 'list list-ordered quote-block indent'],
  snip: ['剪刀咬合', 'scissors'],
  cap: ['掀盖轻合', 'trash'],
  latch: ['锁梁回弹', 'lock unlock'],
  pair: ['餐具轻碰', 'utensils'],
  read: ['扫码识别', 'barcode qr-code payment-code'],
  drive: ['轻推滑行', 'stroller vacuum snail'],
  serve: ['夹起放下', 'noodles'],
  candle: ['烛光摇动', 'cake'],
  swim: ['摆尾前行', 'fish'],
  flutter: ['轻振双翼', 'bird bee'],
  wings: ['蝶翼开合', 'butterfly'],
  pearls: ['珍珠浮起', 'bubble-tea'],
  signal: ['节点接力', 'workflow network neuron circuit share-nodes merge branch history-versions'],
  facet: ['棱面翻动', 'diamond cube model snowflake'],
  ring: ['短促震铃', 'phone alarm'],
  drift: ['随风轻摆', 'cloud partly-cloudy cloud-night flag umbrella sailboat life-buoy'],
  gust: ['微风掠过', 'fog wind tornado air-conditioner'],
  drum: ['鼓槌交击', 'drum'],
  screen: ['屏幕唤醒', 'tv system tablet smartphone presentation'],
  charge: ['逐格点亮', 'battery server'],
  tune: ['滑钮微调', 'sliders'],
  weigh: ['刻度微调', 'scale'],
  needle: ['拨针回弹', 'metronome gauge timer']
}

export const motionLabels = Object.freeze(
  Object.fromEntries(Object.entries(groups).map(([id, [label]]) => [id, label]))
)

const motions = new Map()
for (const [id, [, names]] of Object.entries(groups)) {
  for (const name of names.split(' ')) {
    if (!name) continue
    if (motions.has(name)) throw new Error('Duplicate icon motion for ' + name)
    motions.set(name, id)
  }
}

export function motionFor(name) {
  return motions.get(name) || 'press'
}
