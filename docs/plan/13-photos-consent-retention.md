# 13. Photos: consent, retention and portfolio

## 13.1 Consent
- Consent to **store** and consent to **use publicly** are recorded separately, per photo or named group, with the date, the method, and the guardian for minors.
- **A minor's photo can't be published without guardian consent**, and the app enforces it.
- **A photo uploaded for private records never becomes public automatically.** Publishing it requires valid `public_use` consent and her explicit choice.
- **Withdrawing public consent** removes the photo from the portfolio and page at once, and lists any promo copies she downloaded so she can take them down.

## 13.2 Portfolio controls
She chooses which photos and services are public (and, from R5, which reviews), and the order of portfolio images. Each image shows whether its consent is valid.

## 13.3 Retention (defaults; open decision)
| Class | Default |
|---|---|
| Request current-hair photos | delete 90 days after the request closes, unless attached to a visit |
| Inspiration | 90 days after the request closes |
| Appointment before/after | kept while the client is active; deleted on client deletion |
| Portfolio | while public consent stands |

The consent text states these periods in plain words. A nightly cron deletes photos that are due.
