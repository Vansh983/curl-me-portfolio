# 75. Sharing and analytics

The old site used the ShiftKey Labs talk photo for link previews. The two JPEGs in `public/assets/og` come from `curl-era:public/assets/story/vansh.JPG`. The wide crop is 1200 × 630. The square portrait is 600 × 600. The canonical URL, share images, Person data and sitemap use `www.vanshsood.com`, where Vercel serves the site.

## Going live

1. Merge the verified PR #2 changes into `canary`, inspect the production PR diff, then merge the release into `main`. Vercel deploys `main`. Check that the share image and square portrait both load at their production URLs.
2. Open the production site, switch journey mode, open an archive project and follow a profile link. Check those events in the existing GA4 property's Realtime report. [Google's event verification guide](https://developers.google.com/analytics/devguides/collection/ga4/events)

## What GA4 measures

The Google tag uses the original web stream and sends its normal page view for each browser page load. The site also sends these events for user selections.

- `journey_mode_select` records the chosen `journey_mode` as scroll, Walk or graphic.
- `project_open` records the archive link's `project_name`.
- `profile_link_click` records the profile link's `platform`.

Register those three parameters as event-scoped custom dimensions to break down events in GA4 reports. Tagging runs on the production host and skips browsers that signal Global Privacy Control or Do Not Track. [Google's guide to event parameters](https://developers.google.com/analytics/devguides/collection/ga4/event-parameters)
