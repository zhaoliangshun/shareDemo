# react-share 中文实战教程

> 适用版本：**react-share 6.x**（本文按 6.1.0 编写），React 18 / 19
> 项目内实现：[app/share-buttons.tsx](../app/share-buttons.tsx)

---

## 1. 这个包到底是干什么的

react-share 提供两套东西：

| 能力 | 组件 | 说明 |
| --- | --- | --- |
| 社交平台分享 | `WhatsappShareButton`、`XShareButton`、`TelegramShareButton` 等 20+ 个 | 点击后弹出该平台的**网页分享面板** |
| 系统原生分享 | `NativeShareButton` | 封装 `navigator.share()`，弹出 iOS / Android / macOS 的系统分享面板 |

**工作原理**：点击按钮时，用内部的 `buildXxxShareUrl()` 把 `url` + 文本拼成目标平台的分享地址（例如 `https://wa.me/?text=...`），再用 `window.open()` 弹出小窗。

所以它：

- 纯前端，**不需要**任何平台的 SDK、AppID、后端签名
- 分享出去的本质是**一条链接 + 一段文字**；标题、描述、缩略图由**链接页面的 OG 标签**决定
- **不支持微信**：微信没有网页分享协议，必须在微信内置浏览器里用微信 JS-SDK 分享，或者走系统原生分享

> 一句话：`react-share` = 把各个平台的「分享网址」封装成了 React 按钮。

---

## 2. 安装

```bash
pnpm add react-share
# 或 npm i react-share / yarn add react-share
```

React 版本要求：`^18 || ^19`。

---

## 3. 三分钟上手

App Router 下必须放在 **客户端组件** 里（点击时会用到 `window`）：

```tsx
// app/share-buttons.tsx
"use client";

import {
  FacebookIcon,
  FacebookShareButton,
  WhatsappIcon,
  WhatsappShareButton,
} from "react-share";

export default function ShareButtons() {
  const url = "https://example.com/race/5"; // 要分享的地址，必须是绝对地址

  return (
    <div style={{ display: "flex", gap: 12 }}>
      <WhatsappShareButton url={url} message="沙田馬場 · Race 5｜前四名 #3 #7 #1 #9">
        <WhatsappIcon size={40} round />
      </WhatsappShareButton>

      <FacebookShareButton url={url} hashtag="#racing">
        <FacebookIcon size={40} round />
      </FacebookShareButton>
    </div>
  );
}
```

页面里直接用：

```tsx
import ShareButtons from "./share-buttons";

export default function Page() {
  return <ShareButtons />;
}
```

规则只有两条：

1. `url` 必填，且是**带协议的绝对地址**；
2. `children` 一般是图标组件，也可以放任意 React 节点（纯文本、自己写的按钮样式）。

---

## 4. 组件结构：`ShareButton` + `Icon`

每个平台都是一对：

```tsx
<XShareButton url={url} text="看这个">   {/* 行为：拼链接 + 弹窗 */}
  <XIcon size={40} round />              {/* 外观：SVG 图标 */}
</XShareButton>
```

图标分两种风格：

| 类型 | 命名 | 特点 |
| --- | --- | --- |
| 经典图标（带圆形底色） | `WhatsappLegacyIcon` / `XLegacyIcon` … | props：`size`、`round`、`borderRadius`、`bgStyle`、`iconFillColor` |
| 纯图标（新） | `WhatsappIcon` / `XIcon` … | 只有 `size` 和 SVG 原生属性，背景要自己写样式 |

> 注意：新版纯图标**没有** `round` 属性，写 `<WhatsappIcon round />` 会报 TS 错误，这是最常见的踩坑点。

---

## 5. 通用 Props（所有 ShareButton 都有）

| Prop | 类型 | 默认值 | 作用 |
| --- | --- | --- | --- |
| `url` | `string` | 必填 | 被分享的页面地址 |
| `children` | `ReactNode` | 必填 | 按钮内容（图标 / 文本） |
| `onClick` | `(event, link) => void` | - | 点击回调，第二个参数是**最终拼好的分享链接**（做埋点很方便） |
| `beforeOnClick` | `() => void \| Promise<void>` | - | 打开弹窗前执行；返回 Promise 时等它 resolve 后再加载链接，reject 则取消分享 |
| `openShareDialogOnClick` | `boolean` | `true` | 设为 `false` 时只触发 `onClick`，不弹窗（完全自己控制流程） |
| `openInNewTab` | `boolean` | `false` | 用新标签页打开，而不是小弹窗 |
| `linkBehavior` | `'popup' \| 'navigate'` | `'popup'` | 弹小窗，还是当前页跳转 |
| `windowWidth` / `windowHeight` | `number` | `550` / `400` | 弹窗尺寸 |
| `windowPosition` | `'windowCenter' \| 'screenCenter'` | `'windowCenter'` | 弹窗位置 |
| `onShareWindowOpen` | `(win: Window \| null) => void` | - | 弹窗打开回调，`null` 表示被拦截 |
| `onShareWindowClose` | `() => void` | - | 弹窗关闭回调 |
| `disabled` | `boolean` | `false` | 禁用 |
| `disabledStyle` | `CSSProperties` | `{ opacity: 0.6 }` | 禁用态样式 |
| `resetButtonStyle` | `boolean` | `true` | 是否清掉浏览器的默认按钮样式 |
| `style` / `className` | - | - | 自定义样式 |
| `htmlTitle` | `string` | - | 原生 `title` 提示（避免和分享内容参数 `title` 混淆） |

---

## 6. 支持的平台一览

```tsx
BlueskyShareButton        EmailShareButton
FacebookShareButton       FacebookMessengerShareButton
FarcasterShareButton      GabShareButton
HatenaShareButton         InstapaperShareButton
LineShareButton           LinkedinShareButton
LivejournalShareButton    MailruShareButton
NativeShareButton         OKShareButton
PinterestShareButton      RedditShareButton
TelegramShareButton       ThreadsShareButton
TumblrShareButton         ViberShareButton
VKShareButton             WeiboShareButton
WhatsappShareButton       XShareButton
```

对应的图标：把 `ShareButton` 换成 `Icon`（新版）或 `LegacyIcon`（经典带底色）。
例如 `WhatsappShareButton` → `WhatsappIcon` / `WhatsappLegacyIcon`。

> **没有微信**。原因见第 1 节。

---

## 7. ⚠️ v6 的重要变化：`title` 属性被拆掉了

老教程里的写法在 v6 会失效：

```tsx
// ❌ v4/v5 写法，v6 里多数按钮已经没有 title 属性
<XShareButton url={url} title="比赛结果" />
```

v6 改成了**每个平台用自己的字段名**：

| 平台 | 传递内容的 props |
| --- | --- |
| WhatsApp | `message`、`phone`、`separator`、`mobileBehavior` |
| Telegram | `text`、`mobileBehavior` |
| LINE | `text` |
| X（Twitter） | `text`、`via`、`hashtags: string[]`、`related: string[]` |
| Facebook | `hashtag`（只支持话题标签） |
| 微博 | `shareTitle`、`image` |
| Reddit | `shareTitle` |
| Pinterest | `media`（必填，图片地址）、`description`、`pinId` |
| Email | `subject`、`body`、`to`、`separator` |
| Tumblr | `postTitle`、`caption`、`tags`、`posttype`、`content` |
| Bluesky | `text`、`separator` |
| Viber | `message`、`separator` |
| Farcaster | `text`、`channelKey`、`parentCastHash` |

示例：

```tsx
<WhatsappShareButton url={url} message="沙田馬場 · Race 5" />
<TelegramShareButton url={url} text="沙田馬場 · Race 5" />
<LineShareButton url={url} text="沙田馬場 · Race 5" />
<XShareButton url={url} text="沙田馬場 · Race 5" hashtags={["racing"]} via="hkracing" />
<WeiboShareButton url={url} shareTitle="沙田馬場 · Race 5" image="https://example.com/cover.jpg" />
<EmailShareButton url={url} subject="比赛结果" body="前四名：#3 #7 #1 #9" to="a@b.com" />
```

---

## 8. 图标样式

### 经典图标（推荐，开箱即用）

```tsx
<WhatsappLegacyIcon
  size={48}
  round                    // 圆形
  borderRadius={12}        // 或者圆角矩形
  iconFillColor="white"    // 图标颜色
  bgStyle={{ fill: "#128C7E" }}  // 底色
/>
```

### 纯图标（自己做底色）

```tsx
<XShareButton url={url} text="hello">
  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black">
    <XIcon size={20} fill="white" />
  </span>
</XShareButton>
```

### 完全自定义按钮外观

`children` 可以是任何节点，也可以不传 children、自己传 `aria-label`：

```tsx
<TelegramShareButton url={url} text="hello" aria-label="分享到 Telegram">
  <span className="rounded bg-sky-500 px-3 py-2 text-white">分享</span>
</TelegramShareButton>
```

---

## 9. 系统原生分享：`NativeShareButton`

这是 v6 里最有用的能力：一次点击弹出系统面板（iOS 上包含微信、WhatsApp、AirDrop……）。

```tsx
import { NativeShareButton, NativeShareLegacyIcon } from "react-share";

<NativeShareButton url={url} title="比赛结果" text="#3 #7 #1 #9">
  <NativeShareLegacyIcon size={44} round />
</NativeShareButton>
```

内部逻辑：

- 渲染时调用 `canNativeShare(data)` 判断环境，**不支持就自动 `disabled`**（所以桌面 Chrome 上会看到灰掉的按钮，这是正常的）
- 点击后调用 `navigator.share(data)`
- 用户取消（`AbortError`）会被静默吞掉，不会抛错

也可以不用按钮，直接调函数：

```tsx
import { canNativeShare, shareNative } from "react-share";

async function handleShare() {
  if (!canNativeShare({ url })) return;
  await shareNative({ title: "比赛结果", text: "#3 #7 #1 #9", url });
}
```

### 带图片分享

`NativeShareData` 支持 `files`：

```tsx
const file = new File([blob], "result.jpg", { type: "image/jpeg" });

await shareNative({ files: [file], text: "#3 #7 #1 #9", url });
```

两个注意点：

1. 是否支持要用 `canNativeShare({ files })` 判断（内部会调 `navigator.canShare`）；
2. 必须在**用户手势的同步调用栈**里触发，不要在 `await` 之后再调用，否则 iOS 会拒绝。

### 为什么不直接自己写 `navigator.share`

`NativeShareButton` 已经处理了：环境检测、自动禁用、取消静默、按钮无障碍标签。自己写要重复这些判断。

---

## 10. 只要分享链接，不要按钮

每个平台都导出了 `build*ShareUrl()`，可以直接拿链接自己处理（比如生成二维码、复制到剪贴板）：

```tsx
import { buildWhatsappShareUrl, buildXShareUrl } from "react-share";

const waLink = buildWhatsappShareUrl(url, { message: "比赛结果" });
const xLink = buildXShareUrl(url, { text: "比赛结果", hashtags: ["racing"] });
```

可用函数：`buildBlueskyShareUrl`、`buildEmailShareUrl`、`buildFacebookShareUrl`、`buildFacebookMessengerShareUrl`、`buildFarcasterShareUrl`、`buildGabShareUrl`、`buildHatenaShareUrl`、`buildInstapaperShareUrl`、`buildLineShareUrl`、`buildLinkedinShareUrl`、`buildLivejournalShareUrl`、`buildMailruShareUrl`、`buildOKShareUrl`、`buildPinterestShareUrl`、`buildRedditShareUrl`、`buildTelegramShareUrl`、`buildThreadsShareUrl`、`buildTumblrShareUrl`、`buildViberShareUrl`、`buildVKShareUrl`、`buildWeiboShareUrl`、`buildWhatsappShareUrl`、`buildXShareUrl`。

---

## 11. 打开弹窗前先异步准备数据

比如分享前先请求一个短链：

```tsx
<XShareButton
  url={url}
  text="比赛结果"
  beforeOnClick={async () => {
    const shortUrl = await fetchShortUrl(url); // 弹窗会先打开，Promise resolve 后再加载分享页
    if (!shortUrl) throw new Error("取消分享");  // reject 会关闭弹窗
  }}
>
  <XLegacyIcon size={40} round />
</XShareButton>
```

> 注意：`beforeOnClick` 里拿到新地址无法替换 `url`，它只控制「什么时候加载链接」。要更换链接请自己拼好再传给 `url`。

---

## 12. 接入埋点

`onClick` 的第二个参数就是最终分享链接：

```tsx
<WhatsappShareButton
  url={url}
  message="比赛结果"
  onClick={(event, link) => {
    console.log("分享到 WhatsApp", link);
    // 或者 event.preventDefault() 阻止默认弹窗，自己处理
  }}
>
  <WhatsappLegacyIcon size={40} round />
</WhatsappShareButton>
```

---

## 13. Next.js（App Router）注意事项

### 13.1 必须加 `"use client"`

按钮内部会访问 `window`，放在 Server Component 里会报错。

### 13.2 当前页面地址怎么拿

`window.location.href` 在服务端不存在，直接写会导致水合不一致 / 报错。推荐用 `useSyncExternalStore`：

```tsx
const subscribe = () => () => {};
const getSnapshot = () => window.location.href;
const getServerSnapshot = () => "";   // 服务端渲染时先返回空

const url = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
if (!url) return null;                // 水合完成后再渲染按钮
```

> 也可以从环境变量 / 接口传入一个固定的结果页地址，就不用依赖 `window` 了。

### 13.3 弹窗被拦截

浏览器只允许**用户点击**触发 `window.open`。不要在 `useEffect`、定时器里调用；`beforeOnClick` 里如果有 `await`，注意不要先 `await` 再让组件弹出（库已帮忙先开窗，但 `openInNewTab` 模式下依然可能被拦）。

### 13.4 分享卡片里没有图 / 没有标题

这不是 react-share 的问题：卡片信息来自**被分享页面**的 `<meta property="og:*">` 标签，需要目标页配置 `og:title`、`og:description`、`og:image`。

---

## 14. 本项目里的完整实现

- 数据与文案：[app/race-result.ts](../app/race-result.ts)
- 分享按钮组：[app/share-buttons.tsx](../app/share-buttons.tsx)
- 页面：[app/page.tsx](../app/page.tsx)

核心代码：

```tsx
"use client";

import { useSyncExternalStore } from "react";
import {
  NativeShareButton,
  NativeShareLegacyIcon,
  WhatsappLegacyIcon,
  WhatsappShareButton,
} from "react-share";

const ICON_SIZE = 44;
const subscribe = () => () => {};
const getSnapshot = () => window.location.href;
const getServerSnapshot = () => "";

export default function ShareButtons() {
  const url = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!url) return null;

  const title = "沙田馬場 Sha Tin · Race 5";
  const message = `${title}｜模拟前四名：#3 → #7 → #1 → #9`;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <NativeShareButton url={url} title={title} text={message}>
        <NativeShareLegacyIcon size={ICON_SIZE} round />
      </NativeShareButton>

      <WhatsappShareButton url={url} message={message}>
        <WhatsappLegacyIcon size={ICON_SIZE} round />
      </WhatsappShareButton>
    </div>
  );
}
```

---

## 15. 常见问题速查

| 现象 | 原因 / 解决 |
| --- | --- |
| 点按钮没反应 | 弹窗被浏览器拦截；检查是否在用户手势里调用 |
| TS 报 `round` 不存在 | 用了新版纯图标，改用 `XxxLegacyIcon` 或自己加圆角容器 |
| `title` 传了没效果 | v6 已移除，改用平台专属字段（`text` / `message` / `shareTitle`） |
| 原生分享按钮是灰的 | 当前浏览器不支持 `navigator.share`（如桌面 Chrome/Firefox），`canNativeShare` 自动禁用 |
| 想分享到微信 | 微信不支持网页分享协议：用 `NativeShareButton`，或在微信内用 JS-SDK |
| 分享出去只有链接，没有标题图 | 配置目标页的 OG 标签 |
| 按钮样式很丑 / 被全局样式影响 | 保留默认 `resetButtonStyle`，或传 `className` 覆盖 |
| 移动端想直接拉起 App | WhatsApp / Telegram 支持 `mobileBehavior="app"`（默认 `auto`） |

---

## 16. 一句话总结

`react-share` 把「各平台分享网址」封装成了图标按钮：**传一个绝对地址 + 平台对应的文案字段**即可；原生分享用 `NativeShareButton`；微信需要另走系统分享或微信 JS-SDK。
