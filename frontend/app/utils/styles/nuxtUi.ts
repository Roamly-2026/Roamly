// frontend/app/utils/styles/nuxtUi.ts

/*
 * main.css imports '@nuxt/ui', so Nuxt UI's component themes get CSS: the open/close animations and
 * the positioning its components need. That also gives CSS to theme defaults our design never had
 * (Nuxt UI colors, rings, gaps, paddings...). They are listed here per component slot and dropped,
 * so every slot keeps our look; the rest of the theme still applies.
 *
 * Only a slot's own theme defaults can be dropped (Nuxt UI's SlotClassReplacer in app.config).
 * Classes that come from a variant (size, color...) are neutralized in the component configs,
 * next to our own classes for that component.
 */

type SlotReplacer = (defaults: string) => string;
type ComponentConfig = {
  slots?: Readonly<Record<string, string>>;
  compoundVariants?: readonly object[];
};
// Nuxt UI's app.config types take mutable arrays; our configs are 'as const'
type WithMutableArrays<T> = {
  -readonly [K in keyof T]: T[K] extends readonly (infer U)[] ? U[] : T[K];
};

// Classes kept on purpose (not listed): the open/close animations (animate-*, origin-*) and
// Modal close button's position (end-4)
const NUXT_UI_DROPPED_DEFAULTS = {
  button: {
    base: [
      'disabled:cursor-not-allowed',
      'aria-disabled:cursor-not-allowed',
      'disabled:opacity-75',
      'aria-disabled:opacity-75',
    ],
  },
  input: {
    base: [
      'appearance-none',
      'placeholder:text-dimmed',
      'disabled:cursor-not-allowed',
      'disabled:opacity-75',
    ],
    leading: ['inset-y-0', 'start-0'],
    leadingIcon: ['text-dimmed'],
    trailing: ['inset-y-0', 'end-0'],
    trailingIcon: ['text-dimmed'],
  },
  textarea: {
    base: [
      'appearance-none',
      'placeholder:text-dimmed',
      'disabled:cursor-not-allowed',
      'disabled:opacity-75',
    ],
    leading: ['start-0'],
    leadingIcon: ['text-dimmed'],
    trailing: ['end-0'],
    trailingIcon: ['text-dimmed'],
  },
  select: {
    base: ['disabled:cursor-not-allowed', 'disabled:opacity-75'],
    leading: ['inset-y-0', 'start-0'],
    leadingIcon: ['text-dimmed'],
    trailing: ['inset-y-0', 'end-0'],
    trailingIcon: ['text-dimmed'],
    placeholder: ['text-dimmed'],
    arrow: ['fill-bg', 'stroke-default'],
    content: [
      'max-h-[min(15rem,var(--reka-select-content-available-height,15rem))]',
      'w-(--reka-select-trigger-width)',
      'bg-default',
      'ring',
      'ring-default',
    ],
    viewport: ['divide-y', 'divide-default', 'scroll-py-1'],
    group: ['isolate'],
    empty: ['text-muted'],
    label: ['text-highlighted'],
    separator: ['-mx-1', 'bg-border'],
    item: [
      'before:absolute',
      'before:z-[-1]',
      'before:inset-px',
      'before:rounded-md',
      'data-disabled:cursor-not-allowed',
      'data-disabled:opacity-75',
      'text-default',
      'data-highlighted:not-data-disabled:text-highlighted',
      'data-highlighted:not-data-disabled:before:bg-elevated/50',
      'before:transition-colors',
    ],
    itemLeadingIcon: ['text-dimmed', 'group-data-highlighted:not-group-data-disabled:text-default'],
    itemTrailing: ['ms-auto', 'gap-1.5'],
    itemDescription: ['text-muted'],
  },
  modal: {
    content: ['bg-default', 'divide-y', 'divide-default'],
    header: ['gap-1.5', 'min-h-(--ui-header-height)'],
    body: ['sm:p-6'],
    footer: ['gap-1.5'],
    title: ['text-highlighted'],
    description: ['text-muted'],
  },
  avatar: {
    image: ['rounded-[inherit]'],
  },
  card: {
    title: ['text-highlighted'],
    description: ['text-muted'],
    body: ['sm:p-6'],
  },
  checkbox: {
    label: ['text-default'],
    description: ['text-muted'],
  },
  formField: {
    labelWrapper: ['content-center'],
    label: ['text-default'],
    description: ['text-muted'],
    error: ['text-error'],
    hint: ['text-muted'],
    help: ['text-muted'],
  },
  popover: {
    content: ['bg-default', 'ring', 'ring-default'],
    arrow: ['fill-bg', 'stroke-default'],
  },
  tooltip: {
    content: ['bg-default', 'text-highlighted', 'rounded-sm', 'ring', 'ring-default', 'px-2.5'],
    arrow: ['fill-bg', 'stroke-default'],
    kbds: ['lg:inline-flex', 'gap-0.5', 'not-first-of-type:before:me-0.5'],
  },
  dropdownMenu: {
    content: [
      'min-w-32',
      'max-h-(--reka-dropdown-menu-content-available-height)',
      'bg-default',
      'ring',
      'ring-default',
    ],
    input: ['border-default'],
    empty: ['text-muted'],
    viewport: ['divide-y', 'divide-default', 'scroll-py-1'],
    arrow: ['fill-bg', 'stroke-default'],
    group: ['isolate'],
    label: ['text-highlighted'],
    separator: ['-mx-1', 'bg-border'],
    item: [
      'before:absolute',
      'before:z-[-1]',
      'before:inset-px',
      'before:rounded-md',
      'data-disabled:cursor-not-allowed',
      'data-disabled:opacity-75',
    ],
    itemTrailing: ['ms-auto', 'gap-1.5'],
    itemTrailingKbds: ['lg:inline-flex'],
    itemWrapper: ['text-start'],
    itemDescription: ['text-muted'],
    itemLabelExternalIcon: ['size-3', 'align-top', 'text-dimmed'],
  },
} as const satisfies Record<string, Record<string, readonly string[]>>;

const dropClasses = (classes: string, drop: readonly string[]) =>
  classes
    .split(/\s+/)
    .filter((c) => c && !drop.includes(c))
    .join(' ');

// The component config with the listed theme defaults dropped from its slots. Our own slot
// classes are kept and still merge over what is left of the defaults.
export const withoutNuxtDefaults = <T extends ComponentConfig>(
  component: keyof typeof NUXT_UI_DROPPED_DEFAULTS,
  config: T,
) => {
  const slots: Record<string, string | SlotReplacer> = { ...config.slots };
  for (const [slot, drop] of Object.entries(NUXT_UI_DROPPED_DEFAULTS[component])) {
    const ours = config.slots?.[slot] ?? '';
    slots[slot] = (defaults) => `${dropClasses(defaults, drop)} ${ours}`.trim();
  }
  return { ...config, slots } as WithMutableArrays<Omit<T, 'slots'>> & { slots: typeof slots };
};

// A UFormField with an error forces Nuxt UI's highlight ring onto its field ('ring ring-inset
// ring-error', a compound variant after our classes). No class can undo 'ring-inset', so fields
// inside a UFormField drop these from their resolved classes: `:ui="{ base: withoutHighlightRing }"`
const HIGHLIGHT_RING = ['ring', 'ring-inset', 'ring-error', 'ring-primary'] as const;

export const withoutHighlightRing: SlotReplacer = (resolved) =>
  dropClasses(resolved, HIGHLIGHT_RING);
