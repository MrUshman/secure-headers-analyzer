# HeaderGuard Rules Catalog (RBSA v1.0.0)

The Rule-Based Security Analyzer (RBSA) evaluates 9 HTTP security controls. Each applicable check receives a quality score `q in [0, 1]`.

## Scoring Formula

- `S = 100 * sum(w_i * q_i) / sum(w_i)` (across applicable checks)
- `R = 100 - S` (Risk Index)

### Risk Bands

| Risk Index `R` | Risk Class |
|---|---|
| `0 - 24` | `low` |
| `25 - 49` | `moderate` |
| `50 - 74` | `high` |
| `75 - 100` | `critical` |

*Note: Starting weights and thresholds reflect the initial H-HSHAF specification and require empirical validation against labeled origins.*

## Evaluated Controls

| Check | Weight | Quality `q` Rubric |
|---|---|---|
| `Content-Security-Policy` (`csp`) | 25 | `0` missing; `0.3` report-only, `unsafe-inline`, `unsafe-eval`, or wildcard `*`; `0.6` enforced but missing `object-src` / `base-uri` / `frame-ancestors`; `1.0` strict (`default-src`, no `unsafe-*`, nonce/hash or complete hardening) |
| `Strict-Transport-Security` (`hsts`) | 20 | `0` missing or sent over HTTP; `0.4` `max-age < 6 months`; `0.7` `max-age` 6–12 months; `0.85` `max-age >= 1 year` without `includeSubDomains`; `1.0` `max-age >= 1 year` + `includeSubDomains` (bonus `preload` flag recorded) |
| `HTTP -> HTTPS Redirect` (`httpsRedirect`) | 13 | `0` no HTTPS or no redirect; `0.5` temporary redirect (`302`/`307`); `1.0` permanent redirect (`301`/`308`) to HTTPS or direct HTTPS with permanent redirect |
| `X-Frame-Options / frame-ancestors` (`xfo`) | 8 | `0` missing; `0.5` obsolete `ALLOW-FROM`; `1.0` `DENY`, `SAMEORIGIN`, or CSP `frame-ancestors` |
| `X-Content-Type-Options` (`xcto`) | 8 | `0` missing or invalid; `1.0` `nosniff` |
| `Referrer-Policy` (`referrer`) | 8 | `0` missing, `unsafe-url`, or `no-referrer-when-downgrade`; `0.7` `origin` / `origin-when-cross-origin`; `1.0` `strict-origin-when-cross-origin`, `same-origin`, `strict-origin`, `no-referrer` |
| `Permissions-Policy` (`permissions`) | 8 | `0` missing; `0.5` present with limited restrictions; `1.0` restricts sensitive APIs (`camera`, `microphone`, `geolocation`, etc.) |
| `Cross-Origin-Opener-Policy` (`coop`) | 5 | `0` missing; `1.0` `same-origin` (or `same-origin-allow-popups` where applicable); supports `N/A` |
| `Cross-Origin-Resource-Policy` (`corp`) | 5 | `0` missing; `1.0` `same-origin` or `same-site`; supports `N/A` |

## Critical Overrides

1. **HTTP-only site:** Final URL served over `http://` without HTTPS upgrades forces risk class to at least `high`.
2. **Missing CSP + HSTS on login pages:** When both `csp` and `hsts` have `q === 0` and the target is marked/detected as having a login form, risk class is forced to at least `high`.
