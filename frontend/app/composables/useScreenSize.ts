// frontend/app/composables/useScreenSize.ts
import { useMediaQuery } from '@vueuse/core';

export const useScreenSize = () => {
  // Below Tailwind's 'lg' breakpoint (1024px) the mobile views are used, so portrait tablets get
  // the single-column mobile layout. Keep 'lg:' (not 'md:') for desktop-only layout classes.
  const isMobile = useMediaQuery('(max-width: 1023.98px)');

  return {
    isMobile,
  };
};
