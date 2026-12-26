# Moussa Kids statistics

A small counting service with a private page. It adds up plain numbers: visits, approximate players, time played, games started and finished, by day, age group, language and kind of device.

It stores totals only. It keeps no names, no addresses, no recordings, no number for a child or a phone, and no request logs.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Moussakidsapp/moussakidsapp.github.io/tree/main/stats)

Cloudflare asks for one value: `ADMIN_PASSWORD`, the password of the statistics page (12 characters or more).

- `npm test` checks the counting and the report.
- `npm run dev` runs it on this computer, with the password from a file named `.dev.vars`.
