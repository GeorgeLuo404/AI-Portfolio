# Mainland carrier results

See the [test guide](../MAINLAND-TEST.md) for the method and the [roadmap](../ROADMAP.md) for the current hosting decision. These snapshots describe specific networks and releases.

## T29A static asset delivery

**Keep Vercel Hobby and defer migration.** On 2026-12-19, all 80 Vercel downloads passed size and SHA-256 checks. The temporary Cloudflare `workers.dev` endpoint returned no usable responses in 32 attempts. There were 30 timeouts at 30 seconds and two other fetch failures. After two consecutive failures per run, the runner skipped the remaining 48 Cloudflare requests.

| Mainland connection | Runs | Verified Vercel downloads | Median per file | Cloudflare successes / attempts |
| --- | ---: | ---: | ---: | ---: |
| China Telecom | 10 | 50/50 | 1,405 ms | 0/20 |
| China Mobile | 2 | 10/10 | 507 ms | 0/4 |
| China Unicom | 2 | 10/10 | 160 ms | 0/4 |
| Other mainland reference | 2 | 10/10 | 2,779 ms | 0/4 |

The runner alternated providers and fetched five public files from T28 (`d1239d5`) sequentially with browser caching bypassed. Timings cover individual requests through the last byte. Nine Telecom downloads exceeded five seconds, all after 19:00 Beijing time that day. The two runs labeled “Global reference” also used a mainland connection.

The test establishes a reachability problem for this hostname. It cannot rank provider speeds, establish the cause of the failures or predict results on a Cloudflare custom domain. The temporary Worker and local runner were retired. Production hosting and DNS stayed unchanged.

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
