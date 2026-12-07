module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  const repo = 'Wiatt1706/autoforge-studio'
  const cleanNotes = (raw, ver) => {
    const t = String(raw || '').trim()
    // Never expose raw conventional git commit subjects like "fix(ci): ..." on public product surfaces
    if (!t || /^(fix|feat|chore|refactor|docs|ci|build|style|test)(\([^)]+\))?:/i.test(t)) {
      return `AutoForge Studio v${ver} 旗舰版发布：全新 Apple/Google 极简去线留白界面与棱镜品牌图标、免 CDP 通用网页元素拾取、调试自动收起磁吸浮条与人工干预原地接管续录、远程桌面智能视觉就绪守卫，以及全站 shadcn 组件升级。`
    }
    return t
  }

  const fallback = {
    version: '2.5.0',
    tag: 'v2.5.0',
    released_at: '',
    notes: cleanNotes('', '2.5.0'),
    mandatory: false,
    release_page: `https://github.com/${repo}/releases`,
    ready: false,
    windows: {
      filename: 'AutoForge-Studio-Setup-2.5.0.exe',
      url: `https://github.com/${repo}/releases/latest`,
      sha256: '',
      size_bytes: 0,
    },
    android: {
      filename: 'AutoForge-Companion-2.5.0.apk',
      url: `https://github.com/${repo}/releases/latest`,
      sha256: '',
      size_bytes: 0,
    },
  }

  // 1. Primary: direct GitHub Releases latest.json asset (CDN-served, zero API rate limit)
  try {
    const r = await fetch(`https://github.com/${repo}/releases/latest/download/latest.json`, {
      redirect: 'follow',
      headers: { 'User-Agent': 'AutoForge-Website-Edge/2.2.1' },
    })
    if (r.ok) {
      const data = await r.json()
      if (data && data.version) {
        const ver = String(data.version).replace(/^[vV]/, '')
        res.setHeader('Cache-Control', 'public, s-maxage=90, stale-while-revalidate=300')
        return res.status(200).json({
          ...data,
          version: ver,
          notes: cleanNotes(data.notes, ver),
          release_page: data.release_page || `https://github.com/${repo}/releases/tag/${data.tag || 'v' + ver}`,
          ready: true,
          source: 'latest.json',
        })
      }
    }
  } catch {
    // fallback below
  }

  // 2. Fallback: GitHub Releases REST API from clean Vercel cloud IP
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'AutoForge-Website-Edge/2.2.1',
      },
    })
    if (r.ok) {
      const rel = await r.json()
      const tag = String(rel.tag_name || '').trim()
      const version = tag.replace(/^[vV]/, '')
      const assets = Array.isArray(rel.assets) ? rel.assets : []
      const win = assets.find((a) => /\.exe$/i.test(a.name || ''))
      const apk = assets.find((a) => /\.apk$/i.test(a.name || ''))
      if (version) {
        res.setHeader('Cache-Control', 'public, s-maxage=90, stale-while-revalidate=300')
        return res.status(200).json({
          version,
          tag,
          released_at: rel.published_at || '',
          notes: cleanNotes(rel.body, version),
          mandatory: false,
          release_page: rel.html_url || `https://github.com/${repo}/releases/latest`,
          ready: Boolean(win || apk),
          source: 'github_api',
          windows: win
            ? {
                filename: win.name,
                url: win.browser_download_url,
                sha256: '',
                size_bytes: win.size || 0,
              }
            : fallback.windows,
          android: apk
            ? {
                filename: apk.name,
                url: apk.browser_download_url,
                sha256: '',
                size_bytes: apk.size || 0,
              }
            : fallback.android,
        })
      }
    }
  } catch {
    // fallback cleanly
  }

  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60')
  return res.status(200).json(fallback)
}
