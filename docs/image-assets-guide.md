# Image Assets Guide

How to add, organize, export and use images in the app.
Goal: the path tells you which feature an image belongs to and what it is for, and components never import a deep file path.

All static UI images go in:

```txt
app/assets/images
```

Do not scatter them in component folders.

Organize folders in this order:

```txt
app/assets/images/{feature}/{ui-purpose}/{asset-group}/
```

- `{feature}`: `home`, `reading-practice`, `progress`.
- `{ui-purpose}`: `banners`, `modals`, `empty-states`, `thumbnails`, `illustrations`, `icons`.
- `{asset-group}`: the name of the banner, modal, empty state or image group.

Example:

```txt
app/assets/images/
  home/                              # Feature: the home page
    index.ts                         # Feature registry, the only file components import
    banners/                         # UI purpose
      welcome/                       # One folder per banner
        welcome-banner-bg.webp       # Background
        welcome-banner-books.webp    # Main image
        index.ts                     # Group registry
      index.ts                       # UI purpose registry

  reading-practice/                  # Feature: the practice page
    index.ts
    modals/
      submit/                        # The "submit your answers" modal
        submit-modal-hero.webp
        submit-modal-check-icon.svg
        index.ts
      index.ts
    thumbnails/                      # Small previews in the exercise list
      station-garden-thumbnail.webp
      index.ts

  shared/                            # Used by 2 or more features
    empty-states/
      no-results.webp
      index.ts
```

The app has no images in this folder yet. Create a folder when its first image arrives. `public/` keeps only the files the browser asks for directly: `favicon.ico` and `mark.svg`.

## Several banners or images

Each banner has its own folder under `banners`.

```txt
app/assets/images/home/banners/
  welcome/          # Shown to visitors
  continue/         # Shown to learners with an unfinished exercise
  index.ts
```

Do not put the images of several banners in one flat folder. Later, nobody can tell which image belongs to which banner.

When one banner or modal has several images, keep them all in its folder.

```txt
app/assets/images/home/banners/welcome/
  welcome-banner-bg.webp       # Background
  welcome-banner-books.webp    # Main image
  welcome-banner-icon.svg      # Icon beside the heading
  index.ts
```

```ts
import background from './welcome-banner-bg.webp'
import books from './welcome-banner-books.webp'
import icon from './welcome-banner-icon.svg'

export const welcomeBannerImages = {
  background,
  books,
  icon
} as const
```

## Export through the feature registry

Every image group has an `index.ts`, collected by the `index.ts` of its feature.
Components import the feature registry, not an image file or a deep folder.

Correct:

```ts
import { homeImages } from '@/assets/images/home'

const welcomeImages = homeImages.banners.welcome
```

Wrong:

```ts
import background from '@/assets/images/home/banners/welcome/welcome-banner-bg.webp'
import { welcomeBannerImages } from '@/assets/images/home/banners/welcome'
```

Reason: a component only needs to know the feature. When a file is renamed or changes format, only the registry changes.

UI purpose registry:

```ts
// home/banners/index.ts
import { welcomeBannerImages } from './welcome'

export const homeBannerImages = {
  welcome: welcomeBannerImages
} as const
```

Feature registry:

```ts
// home/index.ts
import { homeBannerImages } from './banners'

export const homeImages = {
  banners: homeBannerImages
} as const
```

## Banner example

```tsx
import { homeImages } from '@/assets/images/home'

export function WelcomeBanner() {
  const { background, books } = homeImages.banners.welcome

  return (
    <section style={{ backgroundImage: `url(${background})`, backgroundSize: 'cover' }}>
      <h2>Start with one short passage</h2>
      <p>Six questions, no deadline.</p>
      <img src={books} alt='' />
    </section>
  )
}
```

Use `alt=''` for a decorative image. Describe the image when it carries meaning.

## Modal example

```txt
app/assets/images/reading-practice/modals/submit/
  submit-modal-hero.webp         # Image at the top of the modal
  submit-modal-check-icon.svg    # Icon beside the confirmation text
  index.ts
```

```ts
import checkIcon from './submit-modal-check-icon.svg'
import hero from './submit-modal-hero.webp'

export const submitModalImages = {
  checkIcon,
  hero
} as const
```

## Shared assets

| Used by | Folder |
| --- | --- |
| Several places in one feature | `app/assets/images/home/shared/` |
| 2 or more features | `app/assets/images/shared/` |

Do not move an image to `shared` before a second place needs it.

## What does not belong here

Images that editors add to a passage or question, such as a diagram to label, are content. They will use the media storage planned for Phase 3A, not this folder.

## File names and formats

Use kebab-case names with context: `welcome-banner-bg.webp`, not `bg.webp`.

| Image | Format |
| --- | --- |
| Backgrounds, photos, large illustrations, thumbnails | `.webp` |
| Icons and logos | `.svg` |
| Small raster icons with transparency | `.png` |

Convert the file to change its format. Renaming `.png` to `.webp` does not convert it.

## Checklist for a new image

1. Decide the feature and UI purpose.
2. Create the group folder if it does not exist.
3. Name the file in kebab-case with context.
4. Add it to the group's `index.ts`.
5. Add the group to the UI purpose `index.ts`.
6. Add the UI purpose to the feature `index.ts`.
7. Import the feature registry in the component.
8. Run `npm run typecheck` to catch wrong paths.
