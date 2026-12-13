// frontend/app/app.config.ts

export default defineAppConfig({
  // Global Nuxt UI component overrides. withoutNuxtDefaults drops the theme defaults our look
  // doesn't use (see utils/styles/nuxtUi.ts)
  ui: {
    button: withoutNuxtDefaults('button', BUTTON_CONFIG),
    checkbox: withoutNuxtDefaults('checkbox', CHECKBOX_CONFIG),
    card: withoutNuxtDefaults('card', CARD_CONFIG),
    input: withoutNuxtDefaults('input', INPUT_CONFIG),
    formField: withoutNuxtDefaults('formField', FORM_FIELD_CONFIG),
    textarea: withoutNuxtDefaults('textarea', TEXTAREA_CONFIG),
    avatar: withoutNuxtDefaults('avatar', AVATAR_CONFIG),
    select: withoutNuxtDefaults('select', SELECT_CONFIG),
    dropdownMenu: withoutNuxtDefaults('dropdownMenu', DROPDOWN_MENU_CONFIG),
    wideDropdownMenu: WIDE_DROPDOWN_MENU_CONFIG,
    selectMenu: SELECT_MENU_CONFIG,
    modal: withoutNuxtDefaults('modal', MODAL_CONFIG),
    tooltip: withoutNuxtDefaults('tooltip', TOOLTIP_CONFIG),
    popover: withoutNuxtDefaults('popover', {}),
    toast: TOAST_CONFIG,
  },

  // Structural & View-Specific Configurations
  layout: LAYOUT_CONFIG,
  typography: TYPOGRAPHY_CONFIG,
  footer: FOOTER_CONFIG,
  calendar: CALENDAR_CONFIG,
});
