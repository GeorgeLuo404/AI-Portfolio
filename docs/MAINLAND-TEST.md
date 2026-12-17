# Mainland test

Use this guide for a reported network issue or a hosting evaluation. For a single slow interaction, start with the affected carrier and page. Record the time to the headline separately from the wait for an image or control. Keep visitor details and raw browser logs out of the public repo.

## Full carrier check

- **Networks:** China Telecom, China Unicom, and China Mobile. Mobile data and home broadband both count, so write down which one it was. Cover all three carriers.
- **No VPN:** no VPN, proxy, or "accelerator" app.
- **Timing:** test once during the day and once during the evening in China. Both sessions can be on the same date. One connection is enough for the evening repeat.
- **Page:** open `https://georgeluo.dev`. How many seconds until the headline and the dotted background show? Do the fonts and the photo show? The photo appears when you press "我长啥样" or "Show my face".
- **Chat:** open the AI twin ("问我的 AI 分身" or "Ask my AI twin") and send one short question. Does the reply appear word by word, all at once after a wait, or not at all? How many seconds until the first words?
- **Both pages:** most mainland visitors land on `/zh`, because `/` follows the browser's language. Try `/en` once too.

## Separating connection time from paint

Test a direct visit to `/zh` or `/en` in a fresh Chrome profile with no artificial throttling. Close all private windows between trials to avoid reusing an open connection. Capture a separate repeat visit for comparison. Keep navigation and interaction recordings separate. A Lighthouse screenshot alone cannot distinguish connection setup from the wait for response headers.

After the page settles, run this read-only snippet in DevTools on the home page. It sends nothing. Share just the table with the locale, network, city and approximate time. Avoid exporting a whole browser log with cookies or chat traffic.

```js
{
  const n = performance.getEntriesByType("navigation")[0]
  const paint = performance.getEntriesByName("first-contentful-paint")[0]
  const ms = Math.round
  const observer = new PerformanceObserver((list) => {
    observer.disconnect()
    const lcp = list.getEntries().at(-1)
    console.table({
      protocol: n.nextHopProtocol,
      beforeDNS: ms(n.domainLookupStart),
      DNS: ms(n.domainLookupEnd - n.domainLookupStart),
      connectBeforeTLS: ms((n.secureConnectionStart || n.connectEnd) - n.connectStart),
      TLS: n.secureConnectionStart ? ms(n.connectEnd - n.secureConnectionStart) : 0,
      requestToFirstByte: ms(n.responseStart - n.requestStart),
      TTFB: ms(n.responseStart),
      documentEnd: ms(n.responseEnd),
      firstPaintWithContent: ms(paint?.startTime),
      largestPaint: ms(lcp.startTime),
      afterFirstByte: ms(lcp.startTime - n.responseStart),
      element: lcp.element?.tagName
    })
  })
  observer.observe({type: "largest-contentful-paint", buffered: true})
}
```

Times are milliseconds. TTFB includes connection setup. The browser can paint while the rest of the document is downloading. Compare the first byte with `/icon.svg` in the Network panel on a separate cold connection. If connection time dominates both, compare delivery routes on the affected carriers before changing the page again. If only the page is slow after the first byte, inspect its transfer timeline and the main thread through first paint.

## Message for the tester

Chinese:

```text
麻烦帮我测一下我的个人网站在国内网络能不能正常打开。请先关掉 VPN，用手机流量或家里的宽带。

网址：https://georgeluo.dev ，请告诉我：
1. 能打开吗？大概几秒后能看到大标题和点阵背景？
2. 点“我长啥样”按钮，能看到一张黑白照片吗？
3. 点蓝色的“问我的 AI 分身”按钮，随便问一句（比如“你做过什么项目？”）。回答是一个字一个字出来的，还是等一会儿一下子全出来，还是没反应？大概几秒后开始出字？
4. 你用的是中国移动、联通还是电信？是手机流量还是家里宽带？在哪个省？现在的日期和时间是？

请在北京时间晚上用其中一个网络再测一次，当天晚上就可以。有问题请截图发给我。

聊天框里输入的内容不会保存在我的网站上，但会发给 AI 服务来生成回答，所以请只问无关紧要的问题，不要输入个人信息。谢谢！
```

English:

```text
Could you test my website from mainland China? Please turn off any VPN, and use mobile data or your home broadband.

Open https://georgeluo.dev and tell me:
1. Does it open? Roughly how many seconds until you see the big headline and the dotted background?
2. Press the "Show my face" button (我长啥样). Does a black-and-white photo appear?
3. Press the blue "Ask my AI twin" button (问我的 AI 分身) and send one short question, for example "What have you built?". Does the answer appear word by word, all at once after a wait, or not at all? Roughly how many seconds until the first words?
4. Is it China Mobile, Unicom, or Telecom? Is it mobile data or home broadband? Which province are you in? What are the date and time?

Please repeat the check on one connection in the evening, China time. The same evening is fine. Please screenshot any problem and send it to me.

What you type in the chat isn't saved by the site, but it is sent to an AI service to write the reply. So please ask something harmless and don't type personal details. Thank you!
```

## Historical results

- [T2b initial checks](archive/MAINLAND-RESULTS.md#t2b-results)
- [T13 launch checks](archive/MAINLAND-RESULTS.md#t13-launch-checks) and [carrier observations](archive/MAINLAND-RESULTS.md#t13-carrier-observations)

## T22 production route comparison

[Recorded timings and limitations](archive/MAINLAND-RESULTS.md#t22-production-route-comparison) cover connection setup and first byte on T21 production. They do not measure page rendering.
