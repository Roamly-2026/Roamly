// frontend/app/utils/styles/overlays.ts

// 1. AVATAR
export const AVATAR_SIZES = {
  xs: `${SIZE_TOKENS.avatar.xs} ${TEXT_SIZES.xs}`,
  sm: `${SIZE_TOKENS.avatar.sm} ${TEXT_SIZES.base}`,
  md: `${SIZE_TOKENS.avatar.md} ${TEXT_SIZES.base}`,
  lg: `${SIZE_TOKENS.avatar.lg} ${TEXT_SIZES['4xl']} ${SHADOW_TOKENS.md} ${SPACING_TOKENS.m.sm}`,
} as const;

export const AVATAR_CONFIG = {
  slots: {
    root: `bg-btn-primary! text-btn-primary-text flex items-center justify-center ${RADIUS_TOKENS.full} ${SHADOW_TOKENS.sm} ${BORDER_TOKENS.ringBrandSubtle} ${FONT_WEIGHTS.bold} overflow-hidden hover:ring-2 hover:ring-btn-primary transition-all`,
  },
  variants: {
    size: {
      header: { root: AVATAR_SIZES.sm },
      profileLg: { root: AVATAR_SIZES.lg },
      // Nuxt UI's built-in sizes, written out here: main.css does not import '@nuxt/ui', so Tailwind
      // never scans its theme and size-7/8/10 would not exist. Without them an image avatar renders
      // at the photo's natural size (e.g. the member preview modal)
      sm: { root: 'size-7 text-sm' },
      md: { root: 'size-8 text-base' },
      xl: { root: 'size-10 text-xl' },
    },
    // Initials and icon in the root's text color, not Nuxt UI's muted gray
    color: { neutral: { fallback: 'text-inherit', icon: 'text-inherit' } },
  },
  defaultVariants: { size: 'header' },
} as const;

// 2. SHARED DROPDOWN & SELECT APPEARANCES
export const MENU_APPEARANCES = {
  content: `${Z_INDEX_TOKENS.overlay} ${GLASS_TOKENS.strong} ${RADIUS_TOKENS.lg} ${BORDER_TOKENS.ringBrandSubtle} ${SHADOW_TOKENS.xl} ${COLOR_TOKENS.text.primary}`,
  itemHighlight: `hover:bg-btn-primary/20 data-highlighted:bg-btn-primary/20 data-highlighted:text-content-primary ${RADIUS_TOKENS.md} ${INTERACTION_TOKENS.base}`,
  itemBase: `flex items-center justify-start text-left ${SPACING_TOKENS.py.sm} ${SPACING_TOKENS.px.md} ${FONT_WEIGHTS.medium}`,
} as const;

// 3. SELECT & DROPDOWN CONFIGS
export const SELECT_CONFIG = {
  slots: {
    base: `w-full sm:w-fit min-w-40 ${RADIUS_TOKENS.full} ring-1! ring-btn-primary! bg-surface-card/90! pl-8! pr-8! py-2! ${INTERACTION_TOKENS.base} ${FONT_WEIGHTS.semibold} ${SHADOW_TOKENS.sm} text-left`,
    trailingIcon: `absolute right-2.5 ${SIZE_TOKENS.icon.sm} transition-transform pointer-events-none ${COLOR_TOKENS.text.brandAccent}`,
    content: `${MENU_APPEARANCES.content} bg-surface-card! ${SPACING_TOKENS.mt.sm} min-w-(--reka-select-trigger-width)`,
    viewport: 'p-1!',
    // before:content-none: Nuxt UI's item variants add before: classes, which would create an
    // in-flow ::before box (the highlight is ours, in itemHighlight)
    item: `${MENU_APPEARANCES.itemBase} px-4! py-2! ${COLOR_TOKENS.text.primary} ${MENU_APPEARANCES.itemHighlight} ${TEXT_SIZES.xs} mx-1 my-1 whitespace-nowrap before:content-none`,
  },
  variants: {
    // Replaces Nuxt UI's default 'outline' variant (inset ring, its own colors): the look is in
    // slots.base. The trigger's text color and size are inherited.
    variant: { glass: '' },
    // Nuxt UI's sizes: reset the text to inherited, no gaps or chevron padding, chevron at 1em on 'sm'
    size: {
      sm: {
        base: 'text-[length:inherit] gap-0',
        trailing: 'pe-0',
        trailingIcon: 'size-[1em]',
        item: 'gap-0',
        empty: 'p-0',
      },
      md: { base: 'text-[length:inherit] gap-0', trailing: 'pe-0', item: 'gap-0', empty: 'p-0' },
    },
  },
  compoundVariants: [
    { fixed: false, size: 'sm', class: 'md:text-[length:inherit]' },
    { fixed: false, size: 'md', class: 'md:text-[length:inherit]' },
  ],
  defaultVariants: { variant: 'glass' },
} as const;

export const DROPDOWN_MENU_CONFIG = {
  slots: {
    content: `${MENU_APPEARANCES.content} ${SPACING_TOKENS.p.xs} ${SIZE_TOKENS.container.dropdownSm}`,
    // before:content-none: see SELECT_CONFIG.slots.item
    item: `${MENU_APPEARANCES.itemBase} ${SPACING_TOKENS.gap.sm} w-full py-1.5! px-3! ${TEXT_SIZES.sm} ${COLOR_TOKENS.text.primarySoft} hover:text-content-primary ${MENU_APPEARANCES.itemHighlight} whitespace-nowrap before:content-none`,
    itemLeadingIcon: `${SIZE_TOKENS.icon.md} text-btn-primary! shrink-0`,
    separator: `h-px ${BORDER_TOKENS.dividerTop} ${SPACING_TOKENS.my.xs}`,
  },
  variants: {
    // Nuxt UI's size md: no gaps or label padding (items set their own padding above)
    size: { md: { item: 'gap-0', label: 'p-0 gap-0', empty: 'p-0' } },
  },
} as const;

export const WIDE_DROPDOWN_MENU_CONFIG = {
  slots: {
    content: `${MENU_APPEARANCES.content} ${SPACING_TOKENS.p.sm} ${SIZE_TOKENS.container.dropdownLg} max-h-64 overflow-y-auto custom-scrollbar flex flex-col ${SPACING_TOKENS.gap.xs}`,
    item: `flex items-center ${SPACING_TOKENS.gap.sm} w-full shrink-0 ${SIZE_TOKENS.controlHeight.md} justify-start text-left ${SPACING_TOKENS.px.md} ${SPACING_TOKENS.py.sm} ${TEXT_SIZES.sm} ${FONT_WEIGHTS.medium} ${COLOR_TOKENS.text.primarySoft} hover:text-content-primary ${MENU_APPEARANCES.itemHighlight}`,
    itemLeadingIcon: `w-6! h-6! text-btn-primary! shrink-0`,
  },
} as const;

export const SELECT_MENU_CONFIG = {
  slots: {
    base: `bg-transparent ${COLOR_TOKENS.text.inverse} ${FONT_WEIGHTS.bold} ${TEXT_SIZES.xl} ${BORDER_TOKENS.none} ${SHADOW_TOKENS.none} focus:ring-0 focus:outline-none ${OPACITY_TOKENS.hoverSoft} ${INTERACTION_TOKENS.opacity}`,
    trailingIcon: `${COLOR_TOKENS.text.inverse} ${SIZE_TOKENS.icon.lg}`,
    content: `${MENU_APPEARANCES.content} ${SPACING_TOKENS.mt.sm} ${SIZE_TOKENS.container.dropdownMd}`,
    item: `${MENU_APPEARANCES.itemBase} ${COLOR_TOKENS.text.primary} ${MENU_APPEARANCES.itemHighlight} ${TEXT_SIZES.sm} ${SPACING_TOKENS.mx.xs} ${SPACING_TOKENS.my.xs}`,
  },
} as const;

// Toasts are styled in assets/css/toast.css. Here: the close button keeps the card's text color
// (Nuxt UI renders it as a neutral link button), and no gap in the actions row.
export const TOAST_CONFIG = {
  slots: {
    actions: 'gap-0',
    close: 'text-inherit hover:text-inherit',
  },
} as const;

// 4. MODAL CONFIG
export const MODAL_CONFIG = {
  slots: {
    overlay: `fixed inset-0 ${Z_INDEX_TOKENS.overlay} bg-black/25 backdrop-blur-md`,
    content: `fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${Z_INDEX_TOKENS.modal} w-[95%] sm:w-full ${GLASS_TOKENS.modal} ${RADIUS_TOKENS.xlImportant} ${SHADOW_TOKENS.modal} ring-1! ring-surface-card/50! divide-none! border-0! focus:outline-none! overflow-hidden flex flex-col`,
    header: `${SPACING_TOKENS.p.md} sm:px-6 border-0! ring-0!`,
    body: `${SPACING_TOKENS.responsive.cardPadding} border-0! ring-0!`,
    footer: `${SPACING_TOKENS.p.md} sm:px-6 border-0! ring-0!`,
  },
  variants: {
    // Nuxt UI's overlay color, width and height caps. Its variants come after the slots above, so
    // on modals that don't pass these slots in :ui (BaseModal does) they replaced our classes;
    // these keep how such modals look: no overlay color, auto width, no height cap.
    overlay: { true: { overlay: 'bg-transparent' } },
    fullscreen: { false: { content: 'w-auto max-w-none' } },
  },
  compoundVariants: [
    { scrollable: false, fullscreen: false, class: { content: 'max-h-none sm:max-h-none' } },
  ],
} as const;

// 5. TOOLTIP CONFIG
export const TOOLTIP_CONFIG = {
  slots: {
    content: `${Z_INDEX_TOKENS.modal} ${GLASS_TOKENS.strong} ${COLOR_TOKENS.text.primary} ${BORDER_TOKENS.ringBrandSubtle} ${RADIUS_TOKENS.md} ${SPACING_TOKENS.px.sm} ${SPACING_TOKENS.py.xs} ${TEXT_SIZES.xs} ${FONT_WEIGHTS.semibold} ${SHADOW_TOKENS.xl}`,
    arrow: 'fill-surface-card/90',
  },
} as const;
