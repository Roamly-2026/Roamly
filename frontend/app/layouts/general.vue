<!-- frontend/app/layouts/general.vue -->
<template>
  <div :class="[appConfig.layout.base, bgClass]">
    <GeneralHeader />

    <main :class="appConfig.layout.mainDefault">
      <GroupTermsNotice v-if="routeGroupUuid" :group-uuid="routeGroupUuid" />
      <slot />
    </main>

    <footer :class="appConfig.footer.base">
      <div :class="appConfig.footer.text">{{ UI_TEXT.common.copyright }}</div>
    </footer>

    <GroupModals />
    <GroupInvitesModals />
    <GroupMembersModals />
    <GroupRequirementsModal />
    <ProfileModals />
    <UserProfileModal />
    <EventsModals />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useAppConfig } from '#imports';
const { preferences } = useTheme();

const route = useRoute();
const appConfig = useAppConfig();

// only the /groups/[uuid]/... pages are inside one group
const routeGroupUuid = computed(() =>
  typeof route.params.uuid === 'string' ? route.params.uuid : null,
);

useGroupTermsPrompt(routeGroupUuid);

// The name of the current page
const pageName = computed(() => {
  const name = route.name ? String(route.name).split('-')[0] : 'home';
  return name ?? 'home';
});

// Background class
const bgClass = computed(() => {
  // The user's own background (or none) is painted on <body>, see useTheme
  if (preferences.value.background_type !== 'system') {
    return 'bg-transparent!';
  }

  switch (pageName.value) {
    case 'groups':
      return CONST_BG_GROUPS;
    case 'profile':
      return CONST_BG_PROFILE;
    default:
      return CONST_BG_GROUPS;
  }
});
</script>
