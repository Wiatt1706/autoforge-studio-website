const steps = document.querySelector('#steps')
const examples = [
  [...steps.children].map(item => [item.firstChild.textContent, item.lastChild.textContent]),
  [
    ['读取库存', '定时访问库存列表，逐行提取可用数量。'],
    ['判断余量', '用条件分支筛出少于 10 件的商品。'],
    ['手机确认', '将截图发到手机，等你确认后继续处理。'],
  ],
  [
    ['下载发票', '打开开票记录，依次下载当月文件。'],
    ['读取票面', '用 OCR 识别票面上的日期和发票号码。'],
    ['整理文件', '用脚本按月份归档，遇到重名文件暂停确认。'],
  ],
]
const choices = document.querySelectorAll('.choices button')
choices.forEach((button, index) => {
  button.addEventListener('click', () => {
    choices.forEach(item => item.setAttribute('aria-pressed', String(item === button)))
    steps.replaceChildren(...examples[index].map(([title, body]) => {
      const li = document.createElement('li')
      const label = document.createElement('b')
      label.textContent = title
      li.append(label, body)
      return li
    }))
  })
})

async function syncRelease() {
  const response = await fetch('/api/latest')
  if (!response.ok) return
  const data = await response.json()
  if (!data.ready || !/^\d+\.\d+\.\d+$/.test(data.version)) return
  const version = 'v' + data.version
  document.querySelectorAll('[data-version]').forEach(el => { el.textContent = version })
  for (const button of document.querySelectorAll('[data-os]')) {
    const os = button.dataset.os
    const asset = data[os]
    const prefix = 'https://github.com/Wiatt1706/autoforge-studio/releases/download/' + version + '/'
    if (!asset?.url?.startsWith(prefix)) continue
    button.href = asset.url
    if (button.closest('.packages')) {
      const size = asset.size_bytes ? ' · ' + (asset.size_bytes / 1048576).toFixed(1) + ' MB' : ''
      button.textContent = (os === 'android' ? '下载 APK' : '下载 EXE') + size + ' ↓'
    }
  }
  if (data.notes) {
    const release = document.querySelector('#release')
    release.querySelector('p').textContent = data.notes
    release.hidden = false
  }
}
syncRelease().catch(() => { /* Static links lead to the latest GitHub release. */ })
