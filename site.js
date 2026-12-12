let preference
try { preference = localStorage.getItem('runfold.language') } catch {}
const lang = new URLSearchParams(location.search).get('lang') || preference || navigator.language
const zh = lang.toLowerCase().startsWith('zh')
document.documentElement.lang = zh ? 'zh-CN' : 'en'
if (zh) {
  document.title = 'Runfold · 桌面与网页自动化'
  document.querySelectorAll('[data-zh]').forEach(el => { el.textContent = el.dataset.zh })
}
document.querySelector('#language').onclick = () => {
  const url = new URL(location.href)
  const next = zh ? 'en' : 'zh'
  try { localStorage.setItem('runfold.language', next) } catch {}
  url.searchParams.set('lang', next)
  location.replace(url)
}

const views = {
  studio: ['Describe a task, start recording, or open a saved workflow.', '描述一项任务、开始录制或打开已有流程。'],
  chat: ['Ask for changes, review the steps and open the draft in the editor.', '用对话调整步骤，确认后进入流程编辑器。'],
  recorder: ['Pause, undo or extract data while recording. Press Esc to finish.', '录制过程中可以暂停、撤销、提取数据。按 Esc 完成。'],
  schedules: ['Check the next run, pause a schedule or start a workflow now.', '查看下次执行时间、暂停计划或立即运行流程。'],
  companion: ['Review a request and resume a paused workflow from your phone.', '在手机上处理审批，让暂停的流程继续运行。'],
}
const buttons = document.querySelectorAll('.tabs button')
function show(view) {
  const description = views[view][zh ? 1 : 0]
  buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)))
  document.querySelector('.stage').dataset.view = view
  const image = document.querySelector('#preview')
  image.src = './' + view + (zh ? '-zh' : '') + (view === 'recorder' ? '.png' : '.webp')
  image.alt = description
  document.querySelector('#zoom').href = image.src
  document.querySelector('#description').textContent = description
}
buttons.forEach(b => b.onclick = () => show(b.dataset.view))
show('studio')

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
      button.textContent = (zh ? '下载 ' : 'Download ') + (os === 'android' ? 'APK' : 'EXE') + size + ' ↓'
    }
  }
  if (data.notes) {
    const release = document.querySelector('#release')
    const paragraphs = data.notes.trim().split(/\n\s*\n/)
    const local = paragraphs.filter(line => /[\u4e00-\u9fff]/.test(line) === zh)
    release.querySelector('p').textContent = local.length && paragraphs.length > 1 ? local.join('\n\n') : data.notes
    release.hidden = false
  }
}
if (location.protocol === 'https:') syncRelease().catch(() => { /* Static links lead to the latest GitHub release. */ })
