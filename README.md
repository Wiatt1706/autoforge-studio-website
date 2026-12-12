# 序岚 Orlume Studio — Official Website

序岚 Orlume Studio 官方产品网站（静态网页与版本查询接口，零构建依赖，支持 Vercel 全球 Edge 秒级部署）。

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Wiatt1706/autoforge-studio-website)

## 自动同步最新双端安装包（零手动维护）

官网页面在访问时会自动请求主仓库 `Wiatt1706/autoforge-studio` 的 **GitHub Releases API**，自动完成：
- 更新最新版本号、发布日期与更新日志；
- 将下载按钮直接绑定到最新的 `AutoForge-Studio-Setup-X.Y.Z.exe`（Windows 安装包）与 `AutoForge-Companion-X.Y.Z.apk`（Android 伴侣安装包）。

> 只要主仓库通过 `.\scripts\release.ps1 -Version X.Y.Z -Push` 推送新版本标签，GitHub Actions 构建完双端安装包后，官网下载链接与已安装客户端的弹窗更新都会自动切换到最新版，**无需再手动修改官网代码**。

## 一键部署到 Vercel

1. 访问 [vercel.com/new](https://vercel.com/new) 并登录你的 GitHub 账号；
2. 导入仓库 `Wiatt1706/autoforge-studio-website`；
3. Framework Preset 保持 **Other**，Root Directory 保持 `.`，点击 **Deploy**（约 15 秒全球上线 HTTPS 域名，后续 `git push` 自动更新）。
