# Shravanam Lab · ଶ୍ରବଣମ୍ ଲ୍ୟାବ୍

A bilingual English–Odia Bhagavatam learning library. The first learning pack is based on [this discourse](https://www.youtube.com/watch?v=pA1rrdKUn5M) (Srimad Bhagavatam Canto 2, Chapter 6).

- Original embedded YouTube video, English and Odia summaries, six translated questions and six bilingual answers with clickable source times.
- Three language modes, answer reveal, local reflection progress and WhatsApp sharing.
- Mission PIE 108-inspired rose default, 108 selectable gradients (100 studio + eight distinct country inspirations) from the [ColorsLab-108 source registry](https://github.com/nbnayak88/ColorsLab-108/blob/main/data/palettes.json). Names and gradient stops preserved, except the country choices receive new selector IDs. The country palette labels are proposed inspirations, not official flag colors.
- No backend, authentication, API keys, autoplay or broadcast service. Preferences and progress stay in the browser.

## Publishing
GitHub Pages: Settings → Pages → Deploy from a branch → main → /(root). Once enabled, visit https://maanmayidd.github.io/shravanam-lab/.

## Adding another video
Append a unique YouTube ID with title, translated title, canto, chapter, duration, source link, bilingual summary paragraphs and six question records (enq, orq, ena, ora, time) to `lessons.json`. Use only vetted HTML paragraphs and emphasis in the summaries. The library and question list update automatically. The video selector supports `?video=VIDEO_ID` deep links.

Machine captions can misrecognize Sanskrit names and verses. Verify exact scripture quotations before publishing. Automatic channel monitoring and WhatsApp broadcasts are not yet configured.
