// frontend/app/composables/useScreenSize.ts
import { createSharedComposable, useMediaQuery } from '@vueuse/core';

export const useScreenSize = () => {
  // Below Tailwind's 'lg' breakpoint (1024px) the mobile views are used, so portrait tablets get
  // the single-column mobile layout. Keep 'lg:' (not 'md:') for desktop-only layout classes.
  const isMobile = useMediaQuery('(max-width: 1023.98px)');

  return {
    isMobile,
  };
};

// True on devices with a real hover (mouse/trackpad). Shared, so every BaseButton reuses one
// listener. Tooltips are hover-only: on touch they opened on tap and stayed stuck on screen.
export const useCanHover = createSharedComposable(() => useMediaQuery('(hover: hover)'));
