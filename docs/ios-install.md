# Installing on a phone

The first visit needs the internet: it downloads the app, but not the lessons. A lesson that was opened
works offline. For the whole course, tap "Download for offline use" in Settings, Downloads, and wait for
"Ready to use offline". Do this in the installed app: on an iPhone it has a storage of its own.

## iPhone and iPad

iOS does not offer to install web apps, so it is done by hand:

1. Open the site in Safari.
2. Tap the Share button.
3. Scroll down and tap **Add to Home Screen**.
4. Tap **Add**.
5. Open the app once from the new icon while still online.

The last step matters: iOS can keep the Home Screen app's storage separate from Safari's, so
lessons and progress from the Safari tab may not be there. Start from the icon from then on.

## Android

1. Open the site in Chrome.
2. Open the menu and tap **Add to Home screen** or **Install app**.
3. Confirm.

## Progress is stored only on the device

There is no account and no copy elsewhere. The browser or system can delete website data, for example
when storage runs low, after a long time without use, or when the user clears it. Installing the app
can make that less likely but **does not guarantee anything**, and on iOS it must not be presented as
protection from Safari's deletion of unused site data. Learners should download a backup now and then,
on the page Backup in the settings.

## What has been tested

Playwright tests the app in Chromium, Firefox and WebKit on Linux. WebKit is the engine of Safari. In December 2026, Safari on a
simulated iPhone (`scripts/iphone.mjs`, on GitHub) also opened the pages, the Lab, the download and a lesson without a network.
Neither is a real iPhone: installing, the Home Screen, speed, storage limits and VoiceOver are not tested. Test on a real iPhone
before claiming iPhone support.
