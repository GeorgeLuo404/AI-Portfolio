# Mainland test

Hosting stays outside mainland China, so no ICP filing is needed. But Vercel has no servers in the mainland and doesn't guarantee access there, so this test decides whether the site works for visitors on mainland networks. T2b runs it first, and T13 repeats it on the finished site.

## What to test

- **Networks:** China Telecom, China Unicom, and China Mobile. Mobile data and home broadband both count, so write down which one it was. Cover all three carriers.
- **No VPN:** no VPN, proxy, or "accelerator" app.
- **T13 timing:** test once during the day and once during the evening in China. Both sessions can be on the same date. One connection is enough for the evening repeat.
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

## T13 launch checks

On 2026-12-08 GitHub reported a successful Vercel deployment for `38d6f54`. Checks from the development client against `georgeluo.dev` established the following baseline for the carrier tests.

| Production check | Result |
| --- | --- |
| Language selection | Requests to `/` with English and Chinese language preferences returned 307 to `/en` and `/zh` respectively. |
| Home and chat pages | All four localized routes returned 200 and declared the expected document language. |
| Chinese chat | First text at 2.59 s, final text at 3.40 s. The reply to a project question arrived in 163 text deltas and finished normally. |
| English chat | First text at 1.78 s, final text at 2.06 s. The reply about Meizu arrived in 79 text deltas and finished normally. |
| API rate limiting | Following the two chat replies, 18 empty JSON objects reached request validation (400). The next received 429 and the check stopped. The validation requests made no model calls. |

Chat was enabled during the test. The observed rate limit is consistent with the previously recorded 20 requests per minute per IP. The private Vercel environment scopes and exact firewall configuration were unavailable for direct inspection.

### T13 carrier observations

| China date and time | Carrier and connection | Province | Locale | Seconds to headline | Fonts and photo visible | Seconds to first chat text | Gradual, buffered, or failed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-09 13:14 | China Mobile, Unicom and Telecom. Mobile data and home broadband. | Guangdong | Chinese interface via `/`, plus a font check on `/en` | About 1 s for both headline and dotted background | Fonts looked correct on `/en` and `/zh`. The black-and-white photo opened smoothly on the Chinese page. | 1–2 s, depending on the question | Text appeared character by character. |
| 2026-12-09 22:11 | China Mobile, Unicom and Telecom. Mobile data and home broadband. | Guangdong | Locale unreported | 1–2 s to headline | Photo opened. | About 1 s | Text appeared character by character. |

The tester confirmed VPN and proxy were off in both sessions and gave one set of timings per session across the connections. Both sessions passed the T13 mainland criteria. The headline appeared within 2 s, the photo opened, and chat started within 2 s and streamed gradually. George chose to keep production chat enabled.

### itdog, 2026-12-09

The tester also supplied an itdog HTTP test of `georgeluo.dev/zh` at 13:14 China time. All 331 probes finished, including probes outside the mainland. itdog flagged 9 access failures. Some other rows returned HTTP 308 redirects. The reported average was 1.202 s overall, 1.447 s on China Telecom, 0.935 s on China Unicom and 1.352 s on China Mobile. These timings measure HTTP requests. The Guangdong tester supplied the observations about rendering, the photo and chat.

At 22:11 the tester ran itdog against the root domain, `georgeluo.dev`. All 333 probes finished, including probes outside the mainland. itdog flagged 8 access failures and reported a 2.435 s overall average. The slowest listed time was 12.051 s on Tianjin Unicom. The evening URL includes the site's locale redirect, so the two runs measure different request paths.

## T22 production route comparison

16 December 2026, 21:57–22:03 China time. Globalping sent public GET requests to the existing T21 production site. No hosting or DNS changes. Two groups of ten probes included Guangzhou on both Telecom and Mobile. Shanghai Unicom replaced Jiaxing Mobile in the second group.

Direct HTTP/2 visits to `/zh` and `/en` with normal DNS, in milliseconds. Time to first byte (TTFB) includes DNS, TCP, TLS and the wait after TLS. The probe's `firstByte` field measures only that last phase. Every successful response had a trusted certificate and a Vercel cache hit.

| Origin | Successful / attempted | Median TTFB | Slowest successful TTFB | Vercel processing region |
| --- | ---: | ---: | ---: | --- |
| China Telecom | 27 / 30 | 1,250 | 5,437 | Singapore |
| China Unicom | 15 / 15 | 824 | 6,623 | Singapore |
| China Mobile | 24 / 25 | 338 | 1,332 | Tokyo |
| Hong Kong | 30 / 30 | 59 | 118 | Hong Kong |

- The mainland median was 748 ms, with 10 ms median DNS time. TCP and TLS took over half of TTFB for 44 of 66 successful mainland visits. Two Guangzhou Telecom requests to `/zh` timed out at 15 s on the same address, one during TLS and one waiting for a response. Two other direct probes returned no usable timings, so the cause is unknown.
- On Guangzhou Telecom, the same cached 721-byte icon on the same address went from 345 ms to 10,916 ms in 33 seconds. The slower request spent 9,659 ms waiting after TLS. The matching batch took 237 ms on Guangzhou Mobile and 80 ms on Hong Kong Broadband Network. The delay also occurs without page scripts or animation.
- Separately, selecting each of four observed addresses while preserving the host and TLS name yielded different winners by carrier. No address consistently improved delivery. The successful controls matched the same Chinese page version and body prefix. A different address also timed out during TLS on Guangzhou Telecom.
- Use direct locale URLs when sharing the site. The root returned a 307 to `/zh` with a Chinese language preference. The `www` URL returned a 308 to the apex. Each measurement stops at the redirect. A browser can reuse its connection, so these are not additive estimates of time saved.

These are repeated fresh connections in one evening. Globalping samples at most 10,000 decoded response characters. The timings are neither browser paints nor full HTML transfers. In the broader 320 retained observations, three timed out during a request and seven were inconclusive. Two incomplete address-control batches were replaced after the timing parser failed on missing values. [Globalping timing schema](https://github.com/jsdelivr/globalping/blob/master/public/v1/components/schemas.yaml) and [HTTP client](https://github.com/jsdelivr/globalping-probe/blob/master/src/command/handlers/http/undici.ts).

Keep DNS, hosting and the Hong Kong API region unchanged. Vercel support confirmed the slow icon was a Singapore cache hit. The cause of the delay remains unknown. [Anycast routing](https://vercel.com/docs/domains/troubleshooting#domain-ip-address-and-geographic-regions) and the carrier paths varied together. Hong Kong probe speeds cannot predict how mainland visitors would reach a Hong Kong host. If stalls continue, compare an isolated copy of the same public static content on an independent route with [better mainland connectivity](https://vercel.com/docs/regions#access-from-mainland-china). Alternate order on the same carriers at peak and off-peak hours. Measure timeouts, slow responses and cold browser paints before considering a cutover.

## T2b results

Record the province, not a name or an address, because this repo is public.

| Date and time (China) | Carrier | Connection | Province | Page opens | Photo shows | Chat answers | Chat streams | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-11-07 00:01 | China Mobile | Mobile data | Guangdong | About 3 s | Yes, but slow to load | Within 1 s | Not reported | |
| 2026-11-07 00:01 | Not recorded | Home broadband, 100 Mbps | Guangdong | About 1 s | Yes | Not reported | Not reported | Same tester |
| 2026-11-07 07:00 | China Mobile | Mobile data | Guangdong | Works well | Not reported | About 1 s | Not reported | Same tester, in the morning |

The first tester also ran itdog (see below), and Chrome Lighthouse on a mainland mobile network: Performance 78 in the phone view and 80 in the desktop view. The phone run's biggest cost was the hero's koi animation, at about 14 seconds of script time on Lighthouse's slowed-down phone CPU.

### itdog, 2026-11-07

[itdog](https://www.itdog.cn) fetched `https://georgeluo.dev` from 324 probes on China Telecom, Unicom, and Mobile, plus Hong Kong, Macau, and Taiwan. It times the HTML document only, after the redirect to a language, not the fonts, scripts, photo, or chat.

| Check | Result |
| --- | --- |
| Reached the site | 316 of 324 (97.5%), with every province green on the map |
| Average time | 0.73 s overall: Telecom 0.84 s, Unicom 0.71 s, Mobile 0.71 s, Hong Kong, Macau, and Taiwan 0.39 s |
| Slowest | 4.85 s, Qinghai Telecom |
| Failures | 8 home-broadband probes (2 Telecom, 1 Unicom, 5 Mobile) connected and then timed out at 10 s. All 8 used one of Vercel's `.1` addresses, which served most other probes fine, so it isn't a block |
| Redirect | `/` to `/en` or `/zh` cost 0.3 to 1.5 s on slower probes, so shared links should point at `/zh` or `/en` directly |

## Verdict for T2b

Passed on 2026-11-07, by George's call: the site and the chat work on mainland networks without a VPN, so it stays on Vercel. The T2b results came from one day, with no evening test, and the chat has only been tried on China Mobile. T13 repeats the test on the finished site and covers both gaps.

## Reading the results

Proposed by Claude. George decides.

- **T13 pass:** across the daytime and evening sessions, cover all three carriers in total. In each session, the page is usable within about 5 seconds, the photo shows, and the chat's first words come within about 5 seconds and arrive gradually.
- **Slow:** the page takes 5 to 10 seconds, or the chat's reply arrives all at once. Find out what is slow first: DNS, the connection, the images, or the streaming.
- **Fail:** the page doesn't open on one carrier on any day, takes over 10 seconds, or the chat never answers. Then follow T2b's fallback order: a no-ICP option first, such as a static copy of the site on a host with better routing into China. Mainland hosting isn't planned.
