// frontend/app/utils/styles/layouts.ts

// 1. LAYOUT CLASSES
export const LAYOUT_CONFIG = {
  // ------------------- GLOBAL LAYOUT -------------------
  base: `min-h-screen flex flex-col ${COLOR_TOKENS.surface.page} font-sans bg-cover bg-center bg-no-repeat bg-fixed`,
  mainDefault: `flex-1 flex flex-col ${SPACING_TOKENS.responsive.screenPadding}`,
  fullWidth: 'w-full',
  flex1MinW0: 'flex-1 min-w-0',

  // Page Wrappers & Headers (Shared across Desktop & Mobile)
  pageWrapper: `w-full ${SIZE_TOKENS.container.pageMax} ${SPACING_TOKENS.mx.auto} flex flex-col ${SPACING_TOKENS.responsive.containerGap} relative`,
  pageHeader: `flex flex-col lg:flex-row justify-between items-center w-full ${SPACING_TOKENS.responsive.gridGap}`,
  headerRow: `flex flex-col lg:flex-row justify-between items-center w-full ${SPACING_TOKENS.gap.lg} shrink-0`,
  headerActionLeft: `flex items-center ${SPACING_TOKENS.gap.md} flex-1 justify-start shrink-0`,
  // min-w-0 lets a long group name wrap instead of pushing the side actions off-screen
  headerCenter: 'flex flex-col items-center justify-center min-w-0 max-w-full',
  headerTitleRow: `flex items-center min-w-0 max-w-full ${SPACING_TOKENS.gap.xs}`,
  headerActionRight: `flex items-center ${SPACING_TOKENS.gap.md} flex-1 justify-end shrink-0`,
  headerSearchWrapper: `flex items-center w-full min-w-48 ${SIZE_TOKENS.container.search}`,
  headerDropdownButton: `flex flex-col justify-center items-center ${SPACING_TOKENS.gap.xs} ${SPACING_TOKENS.p.none} hover:bg-transparent cursor-pointer outline-none min-w-0 max-w-full`,
  headerDropdownTitleRow: `flex items-center min-w-0 max-w-full ${SPACING_TOKENS.gap.sm}`,

  // Mobile Shared Page & Toolbar Layouts
  mobilePageWrapper: `flex flex-col flex-1 ${SPACING_TOKENS.gap.md} w-full ${SPACING_TOKENS.py.md} sm:${SPACING_TOKENS.px.md} pb-20`,
  mobileMainWrapper: `${SPACING_TOKENS.p.sm} flex flex-col ${SPACING_TOKENS.gap.md}`,
  mobileContentWrapper: `${GLASS_TOKENS.medium} ${RADIUS_TOKENS.md} ${BORDER_TOKENS.ringSubtle} ${SHADOW_TOKENS.lg} ${SPACING_TOKENS.p.sm} ${SPACING_TOKENS.mt.md} flex-1 flex flex-col ${SPACING_TOKENS.gap.sm}`,
  mobileTopActions: `flex items-center justify-between w-full ${SPACING_TOKENS.px.sm} ${SPACING_TOKENS.mb.sm}`,
  mobileHeader: 'w-full text-center flex flex-col items-center',
  mobileHeaderButton: `flex flex-col justify-center items-center ${SPACING_TOKENS.gap.xs} ${SPACING_TOKENS.p.none} hover:bg-transparent cursor-pointer outline-none w-full`,
  // The title wraps fully here (no 2-line clamp) so the inline chevron at its end is never cut off
  mobileHeaderTitleRow: `flex items-center min-w-0 max-w-full ${SPACING_TOKENS.gap.sm} [&>h1]:line-clamp-none`,
  mobileToolbar: `flex items-center ${SPACING_TOKENS.gap.sm} w-full ${SPACING_TOKENS.mt.sm}`,
  // Selected-tag count on the compact (icon-only) tag filter button
  filterCountBadge: `absolute -top-1 -right-1 min-w-5 h-5 px-1 flex items-center justify-center pointer-events-none ${RADIUS_TOKENS.full} bg-btn-primary! text-btn-primary-text ${TEXT_SIZES.xs} ${FONT_WEIGHTS.bold} ${SHADOW_TOKENS.sm}`,

  // Common Utilities
  actionGroup: `flex items-center ${SPACING_TOKENS.gap.md}`,
  actionGroupCenter: `flex items-center justify-center ${SPACING_TOKENS.gap.sm} ${SPACING_TOKENS.py.sm}`,
  singleButtonWrapper: `${SPACING_TOKENS.pt.sm} text-center w-full`,
  rightButtonWrapper: `${SPACING_TOKENS.mt.md} flex justify-start w-full`,
  divider: `${SPACING_TOKENS.my.xs} ${BORDER_TOKENS.dividerTop} w-full`,
  flexBetween: 'flex justify-between items-center w-full',
  // Button whose long label may wrap to two lines on narrow screens (grows instead of cutting text)
  wrappingButton: 'h-auto! min-h-12 py-2.5! [&>span]:whitespace-normal! [&>span]:text-center',
  // Title + action: stacked in narrow cards, side by side once the card is >=32rem wide.
  // Container-based (needs an '@container' parent): the same card can be narrow on a wide screen.
  sectionHeaderWithAction: `flex flex-col @lg:flex-row @lg:justify-between @lg:items-center w-full ${SPACING_TOKENS.gap.md}`,
  cardCornerLeft: `absolute top-4 left-4 ${Z_INDEX_TOKENS.base}`,
  cardCornerRight: `absolute top-4 right-4 ${Z_INDEX_TOKENS.base}`,
  infiniteScrollTrigger: `${SIZE_TOKENS.controlHeight.md} w-full flex items-center justify-center`,

  // ------------------- HEADER COMPONENT -------------------
  headerBase: `flex items-center justify-between ${SPACING_TOKENS.px.md} md:${SPACING_TOKENS.px.lg} ${SPACING_TOKENS.py.md} ${GLASS_TOKENS.default} ${SHADOW_TOKENS.sm} ${Z_INDEX_TOKENS.header} ${BORDER_TOKENS.dividerBottom}`,
  headerSticky: 'sticky top-0',
  headerRelative: 'relative',
  headerLeft: `flex-1 flex items-center ${SPACING_TOKENS.gap.md}`,
  logoWrapper: `flex items-center ${SPACING_TOKENS.gap.sm} ${COLOR_TOKENS.text.primary} ${OPACITY_TOKENS.hoverSoft} transition-opacity w-max`,
  navWrapper: `hidden md:flex flex-1 justify-center items-center ${SPACING_TOKENS.gap.xl} ${FONT_WEIGHTS.bold} ${TEXT_TRACKING.wide}`,
  headerRight: `flex-1 flex justify-end items-center ${SPACING_TOKENS.responsive.listGap}`,
  mobileMenuButton: `md:hidden ${COLOR_TOKENS.text.primary} ${SPACING_TOKENS.p.xs}`,
  desktopOnlyButton: 'hidden sm:inline-flex',

  // ------------------- LOADING SCREEN -------------------
  loadingScreenWrapper: `fixed inset-0 ${Z_INDEX_TOKENS.modal} ${GLASS_TOKENS.page} flex flex-col items-center justify-center ${SPACING_TOKENS.gap.lg}`,
  loadingSpinner: `${SIZE_TOKENS.avatar.lg} ${COLOR_TOKENS.text.brandAccent} animate-spin`,

  // ------------------- HOME PAGE -------------------
  homeWrapper: `flex-1 flex flex-col items-center ${SPACING_TOKENS.px.md} md:${SPACING_TOKENS.px.lg} ${SPACING_TOKENS.py.xl} md:${SPACING_TOKENS.py['3xl']} ${SPACING_TOKENS.responsive.containerGap} relative ${Z_INDEX_TOKENS.base} w-full`,
  homeHeroSection: `flex flex-col items-center text-center ${SPACING_TOKENS.mt.lg} ${SIZE_TOKENS.container.contentLg} scroll-mt-24`,
  homeCardsSection: `flex flex-col md:flex-row flex-wrap ${SPACING_TOKENS.responsive.gridGap} w-full ${SIZE_TOKENS.container.contentXl} ${SPACING_TOKENS.mb.xl}`,
  homeContentSection: `flex flex-col items-center text-center ${SIZE_TOKENS.container.contentLg} ${SPACING_TOKENS.pt.xl} ${BORDER_TOKENS.dividerTop} scroll-mt-24`,
  homeCardActive: 'w-full order-1',
  homeCardInactive: 'w-full md:flex-1 order-2',
  cardContentCenter: `flex flex-col items-center justify-center text-center ${SPACING_TOKENS.gap.sm} w-full h-full`,

  // ------------------- AUTH PAGES (Login / Register / Verify) -------------------
  mainAuth: `flex-1 flex items-center justify-center w-full ${SPACING_TOKENS.responsive.cardPadding}`,
  authWrapper: `w-[92vw] sm:w-md max-w-md shrink-0 ${SPACING_TOKENS.mx.auto} flex flex-col ${SPACING_TOKENS.responsive.gridGap}`,
  mobileAuthWrapper: `w-[92vw] max-w-md shrink-0 ${SPACING_TOKENS.mx.auto} flex flex-col ${SPACING_TOKENS.gap.lg}`,
  formWrapper: `w-full max-w-full min-w-0 flex flex-col ${SPACING_TOKENS.responsive.listGap}`,
  formLinkRight: 'flex justify-end',
  formActions: `flex items-center justify-between ${SPACING_TOKENS.mt.md} ${SPACING_TOKENS.pt.lg} ${SPACING_TOKENS.mb.xs} ${SPACING_TOKENS.px.xs}`,

  // ------------------- GROUPS, MEMBERS & LIST CARDS -------------------
  cardGrid: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${SPACING_TOKENS.responsive.gridGap} w-full`,
  // Member cards: as many columns as fit at >=19rem, so usernames don't get cut at 1024px
  memberGrid: `grid grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(19rem,1fr))] ${SPACING_TOKENS.responsive.gridGap} w-full`,
  cardContent: `flex flex-col ${SPACING_TOKENS.gap.lg} w-full ${SPACING_TOKENS.pt.sm}`,
  cardFooter: `flex items-end justify-between w-full ${SPACING_TOKENS.pt.md} ${BORDER_TOKENS.dividerTop} ${TEXT_SIZES.xs} ${COLOR_TOKENS.text.primaryMuted}`,

  memberCardInner: `flex items-center ${SPACING_TOKENS.gap.md} w-full h-full min-w-0`,
  memberCardContent: `flex-1 flex flex-col justify-center ${SPACING_TOKENS.gap.sm} min-w-0`,

  // Shared List Cards (Participants, Shared Groups, Access Lists)
  listModalScroll: `flex flex-col ${SPACING_TOKENS.gap.sm} overflow-y-auto max-h-[540px] ${SPACING_TOKENS.p.xs} w-full custom-scrollbar`,
  listCard: `flex items-center justify-between ${SPACING_TOKENS.gap.md} w-full p-4! bg-surface-card/40 ${RADIUS_TOKENS.lg} ${BORDER_TOKENS.ringSubtle} hover:bg-surface-card/60 ${INTERACTION_TOKENS.base} shrink-0`,
  listCardSelected: `${BORDER_TOKENS.ringBrand} ${COLOR_TOKENS.surface.brandTint}`,
  listCardAvatar: `shrink-0 ${SHADOW_TOKENS.sm} ${SIZE_TOKENS.avatar.md}`,
  listCardInfo: 'flex flex-col flex-1 min-w-0',

  // ------------------- PROFILE & DOCUMENTS VIEWS -------------------
  sectionWrapper: `${SPACING_TOKENS.mt.xl} flex flex-col ${SPACING_TOKENS.gap.lg}`,
  profileCard: `w-full ${CARD_APPEARANCES.glass} ${SPACING_TOKENS.responsive.cardPadding} flex flex-col md:flex-row ${SPACING_TOKENS.gap.xl} relative`,
  profilePictureWrapper: `relative ${SIZE_TOKENS.avatar.xl} shrink-0 ${SPACING_TOKENS.mx.auto} md:mx-0 md:${SPACING_TOKENS.ml.xl} ${SPACING_TOKENS.mt.xl} md:${SPACING_TOKENS.mt.none}`,
  profilePictureInner: `w-full h-full bg-btn-primary ${RADIUS_TOKENS.lg} overflow-hidden ${SHADOW_TOKENS.lg} ${BORDER_TOKENS.cardSubtle} flex items-center justify-center relative`,
  profilePictureOverlay:
    'absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/50 to-transparent pointer-events-none',
  profileDetailsWrapper: `flex-1 flex flex-col justify-center ${SPACING_TOKENS.gap.sm} ${COLOR_TOKENS.text.primary} ${SPACING_TOKENS.pt.sm}`,
  profileDetailRow: `flex items-center ${SPACING_TOKENS.gap.md}`,
  // Member preview permissions: on phones the label sits above the badges so they get the full width
  profilePermissionsRow: 'flex flex-col items-start gap-2 sm:flex-row sm:gap-4',
  profilePermissionsList: `flex flex-wrap min-w-0 max-w-full ${SPACING_TOKENS.gap.xs} sm:pt-1`,

  // Documents & Media Grid
  documentGrid: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${SPACING_TOKENS.responsive.gridGap} w-full ${SPACING_TOKENS.mt.md}`,
  // Last child (action icons) never shrinks, so a long file name truncates instead of pushing them out
  documentCardHeader: `absolute top-0 left-0 w-full ${SPACING_TOKENS.p.md} flex justify-between items-start [&>*:last-child]:shrink-0 ${Z_INDEX_TOKENS.base} bg-linear-to-b from-black/50 to-transparent ${COLOR_TOKENS.text.onMedia}`,
  documentCardImage:
    'w-full h-32 sm:h-40 bg-surface-card-hover/30 flex flex-col items-center justify-center relative overflow-hidden',
  documentCardMeta: `${SPACING_TOKENS.p.md} flex flex-col ${SPACING_TOKENS.gap.xs} ${TEXT_SIZES.xs} ${COLOR_TOKENS.text.primarySoft}`,
  documentCardBottomActions: `absolute bottom-2 ${SPACING_TOKENS.px.md} w-full flex justify-between`,
  documentCardBottomActionEnd: `absolute bottom-2 ${SPACING_TOKENS.px.md} w-full flex justify-end`,
  mediaCoverImage: 'w-full h-full object-cover',

  // Media reactions
  mediaReactionBar: `flex flex-wrap items-center ${SPACING_TOKENS.gap.xs}`,
  mediaReactionChip: `inline-flex items-center ${SPACING_TOKENS.gap.xs} ${SPACING_TOKENS.px.sm} ${SPACING_TOKENS.py['2xs']} pointer-coarse:py-1.5 ${RADIUS_TOKENS.full} ${TEXT_SIZES.xs} ${FONT_WEIGHTS.semibold} ${INTERACTION_TOKENS.all} disabled:cursor-wait`,
  mediaReactionChipDefault: `${COLOR_TOKENS.surface.subtle} ${BORDER_TOKENS.ringSubtle} ${COLOR_TOKENS.text.primary} hover:bg-btn-primary/10`,
  mediaReactionChipActive: `${COLOR_TOKENS.surface.brandTint} ${BORDER_TOKENS.ringBrand} ${COLOR_TOKENS.text.brandAccent}`,
  mediaReactionChipOverlay:
    'bg-black/50 backdrop-blur-md ring-1 ring-white/20 text-white hover:bg-black/70',
  mediaReactionChipOverlayActive: `bg-btn-primary/80 ${BORDER_TOKENS.ringBrand} text-btn-primary-text`,
  mediaReactionPicker: `${MENU_APPEARANCES.content} flex ${SPACING_TOKENS.gap.xs} ${SPACING_TOKENS.p.sm}`,
  mediaReactionPickerIcon: SIZE_TOKENS.icon.sm,
  mediaReactionPickerItem: `w-9 h-9 flex items-center justify-center ${RADIUS_TOKENS.full} ${TEXT_SIZES.lg} ${INTERACTION_TOKENS.all} hover:bg-btn-primary/10 hover:scale-110`,
  mediaReactionPickerItemActive: COLOR_TOKENS.surface.brandTint,
  mediaCardReactions: `absolute top-2 left-2 right-2 ${Z_INDEX_TOKENS.base}`,
  mediaListRowReactions: `${BORDER_TOKENS.dividerTop} ${SPACING_TOKENS.pt.xs} ${SPACING_TOKENS.mt.sm}`,

  // Media comments
  mediaCommentSection: `flex flex-col ${SPACING_TOKENS.gap.sm}`,
  mediaCommentList: `flex flex-col ${SPACING_TOKENS.gap.md}`,
  mediaCommentItem: `flex items-start ${SPACING_TOKENS.gap.sm}`,
  mediaCommentAvatar: 'w-7! h-7! min-w-[28px] min-h-[28px] shrink-0',
  mediaCommentBody: 'flex flex-col flex-1 min-w-0',
  mediaCommentHeader: `flex flex-wrap items-baseline ${SPACING_TOKENS.gap.sm}`,
  mediaCommentText: `${TYPOGRAPHY_CONFIG.bodySmSoft} whitespace-pre-wrap wrap-break-word`,
  mediaCommentForm: `flex items-start ${SPACING_TOKENS.gap.sm} ${BORDER_TOKENS.dividerTop} ${SPACING_TOKENS.pt.sm}`,

  fileInput: `w-full ${TEXT_SIZES.sm} ${COLOR_TOKENS.text.primaryMuted} file:${SPACING_TOKENS.mr.md} file:${SPACING_TOKENS.py.sm} file:${SPACING_TOKENS.px.lg} file:${RADIUS_TOKENS.full} file:border-0 file:${TEXT_SIZES.xs} file:${FONT_WEIGHTS.semibold} file:bg-transparent file:${COLOR_TOKENS.text.brandAccent} file:ring-1 file:ring-btn-primary/40 hover:file:bg-btn-primary/20 file:transition-colors file:cursor-pointer cursor-pointer`,

  // ------------------- MODAL LAYOUTS -------------------
  modalForm: `flex flex-col ${SPACING_TOKENS.gap.md} ${SPACING_TOKENS.py.sm}`,
  modalFormGroup: `flex flex-col ${SPACING_TOKENS.gap.sm}`,
  modalFormGrid2Col: `grid grid-cols-1 sm:grid-cols-2 ${SPACING_TOKENS.gap.md}`,
  modalActions: `flex flex-col-reverse sm:flex-row items-center justify-between w-full ${SPACING_TOKENS.gap.sm} sm:gap-0 ${SPACING_TOKENS.mb.xs} ${SPACING_TOKENS.px.xs}`,
  modalSizeSm: `w-full ${SIZE_TOKENS.container.modalMd} w-[90%]! mx-auto! sm:w-full!`,
  modalSizeMd: `w-full ${SIZE_TOKENS.container.modalLg} w-[90%]! mx-auto! sm:w-full!`,
  modalSizeLg: `w-full ${SIZE_TOKENS.container.modalXl} w-[90%]! mx-auto! sm:w-full!`,
  modalScrollBody: `flex flex-col ${SPACING_TOKENS.gap.md} ${SPACING_TOKENS.p.sm} ${SPACING_TOKENS.pr.md} overflow-y-auto max-h-[70vh] overscroll-contain custom-scrollbar scroll-fade-bottom`,
  // min-h keeps the map usable on short (landscape) screens; the modal body scrolls instead of overflowing
  modalMapWrapper: 'h-[45vh] min-h-80 w-full shrink-0',
  // Location input + "Choose Location on map" button: on phones the button would leave the input ~30px,
  // so the row wraps and the input takes the full width; from sm up they share one row
  locationInputRow: `flex flex-wrap items-center ${SPACING_TOKENS.gap.sm}`,
  locationInputField: 'basis-full sm:basis-0 sm:flex-1',
  filePreviewChip: `flex items-center ${SPACING_TOKENS.gap.sm} ${SPACING_TOKENS.px.md} ${SPACING_TOKENS.py.sm} ${RADIUS_TOKENS.sm} bg-surface-subtle ${BORDER_TOKENS.medium}`,

  // ------------------- MAP SELECTOR -------------------
  // Height comes from the parent (modalMapWrapper); the canvas shrinks so the footer always stays visible
  mapSelectorWrapper: 'relative w-full h-full flex flex-col',
  mapSelectorCanvas: `w-full flex-1 min-h-0 z-0 ${RADIUS_TOKENS.sm} ${BORDER_TOKENS.medium}`,
  mapCanvas: `w-full h-full z-0 ${RADIUS_TOKENS.sm} ${BORDER_TOKENS.medium}`,
  // Group map page: floating group navigation just below the sticky header
  mapNavOverlay: `fixed top-21 left-1/2 -translate-x-1/2 ${Z_INDEX_TOKENS.base} ${GLASS_TOKENS.default} ${BORDER_TOKENS.ringSubtle} ${SHADOW_TOKENS.lg} ${RADIUS_TOKENS.full} ${SPACING_TOKENS.p.xs}`,
  mapSelectorFooter: `w-full ${GLASS_TOKENS.default} ${BORDER_TOKENS.medium} ${RADIUS_TOKENS.sm} ${SPACING_TOKENS.p.md} flex flex-col sm:flex-row justify-between items-center ${SPACING_TOKENS.gap.md} ${Z_INDEX_TOKENS.base} shrink-0`,
} as const;

// 2. FOOTER CLASSES
export const FOOTER_CONFIG = {
  base: `${SPACING_TOKENS.py.md} ${SPACING_TOKENS.px.md} md:${SPACING_TOKENS.px.lg} flex items-center justify-between ${TEXT_SIZES.xs} ${COLOR_TOKENS.text.primary} ${GLASS_TOKENS.default} ${BORDER_TOKENS.dividerTop} ${SHADOW_TOKENS.footer} relative ${Z_INDEX_TOKENS.base}`,
  text: `${FONT_WEIGHTS.medium} ${OPACITY_TOKENS.soft}`,
} as const;
