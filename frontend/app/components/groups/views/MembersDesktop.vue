<!-- frontend/app/components/groups/views/MembersDesktop.vue -->
<template>
  <div :class="LAYOUT_CONFIG.pageWrapper">
    <!-- HEADER & SEARCH SECTION -->
    <div :class="LAYOUT_CONFIG.cardContent">
      <div :class="LAYOUT_CONFIG.pageHeader">
        <div :class="LAYOUT_CONFIG.headerActionLeft">
          <BaseButton
            v-if="canDeleteGroup"
            icon="i-heroicons-trash"
            variant="glassIconButtonDanger"
            :tooltip="UI_TEXT.tooltips.deleteGroup"
            @click="emit('deleteGroup')"
          />
          <BaseButton
            v-if="canLeaveGroup"
            icon="i-heroicons-arrow-right-on-rectangle"
            variant="glassIconButtonDanger"
            :tooltip="UI_TEXT.tooltips.leaveGroup"
            @click="emit('leaveGroup')"
          />
        </div>

        <div :class="LAYOUT_CONFIG.headerCenter">
          <div :class="LAYOUT_CONFIG.headerTitleRow">
            <h1 :class="TYPOGRAPHY_CONFIG.pageTitle">
              {{ groupInfos?.name || UI_TEXT.common.loading }}
            </h1>
            <BaseButton
              v-if="canRenameGroup"
              icon="i-heroicons-pencil"
              variant="ghostInverseIconButton"
              :tooltip="UI_TEXT.tooltips.editGroup"
              @click="groupsStore.openUpdateModal(groupInfos?.name || '')"
            />
          </div>
          <p :class="TYPOGRAPHY_CONFIG.pageSubtitle">
            {{ UI_TEXT.common.members }}
          </p>
        </div>

        <div :class="LAYOUT_CONFIG.headerActionRight">
          <NavigationMenu :group-uuid="groupUuid" active-tab="members" :is-mobile="false" />
        </div>
      </div>

      <div :class="LAYOUT_CONFIG.flexBetween">
        <div :class="LAYOUT_CONFIG.headerSearchWrapper">
          <BaseSearchInput
            :model-value="searchQuery"
            :placeholder="UI_TEXT.groups.searchMembers"
            @update:model-value="emit('update:searchQuery', $event)"
          />
        </div>

        <div :class="LAYOUT_CONFIG.headerTitleRow">
          <BaseButton
            icon="i-heroicons-document-text"
            variant="glassIconButton"
            :tooltip="UI_TEXT.requirements.tooltip"
            @click="groupsStore.openRequirementsModal(groupUuid)"
          />
          <BaseButton
            icon="i-heroicons-shield-check"
            variant="glassIconButton"
            :tooltip="
              canManageRoles ? UI_TEXT.roles.manageRolesTooltip : UI_TEXT.roles.viewRolesTooltip
            "
            @click="groupRolesStore.openRolesListModal()"
          />
          <BaseButton
            v-if="canInviteMember"
            icon="i-heroicons-user-plus"
            variant="glassIconButtonHighlight"
            :tooltip="UI_TEXT.tooltips.inviteUser"
            @click="groupsStore.openInviteModal()"
          />
        </div>
      </div>
    </div>

    <!-- MEMBERS LIST SECTION -->
    <div :class="LAYOUT_CONFIG.fullWidth">
      <ClientOnly>
        <div v-if="isLoading" :class="TYPOGRAPHY_CONFIG.statusLoading">
          {{ UI_TEXT.common.loading }}
        </div>
        <div v-else-if="error" :class="TYPOGRAPHY_CONFIG.statusError">
          {{ UI_TEXT.errors.fetch }}
        </div>

        <div v-else-if="filteredMembers?.length" :class="LAYOUT_CONFIG.memberGrid">
          <BaseCard
            v-for="profile in filteredMembers"
            :key="profile.users.email"
            variant="interactiveGlass"
            :class="[LAYOUT_CONFIG.headerRelative, INTERACTION_TOKENS.base]"
            @click="emit('openProfile', profile)"
          >
            <div :class="LAYOUT_CONFIG.memberCardInner">
              <div :class="SPACING_TOKENS.pt.xs">
                <UAvatar
                  :src="profile.users.profile_image_url || undefined"
                  :alt="profile.users.username"
                  size="profileLg"
                  icon="i-heroicons-user"
                />
              </div>

              <div :class="LAYOUT_CONFIG.memberCardContent">
                <div :class="LAYOUT_CONFIG.flexBetween">
                  <div :class="LAYOUT_CONFIG.listCardInfo">
                    <div :class="`flex flex-wrap items-center ${SPACING_TOKENS.gap.xs}`">
                      <h3 :class="TYPOGRAPHY_CONFIG.cardTitle" :title="profile.users.username">
                        {{ profile.users.username }}
                      </h3>

                      <RoleBadge
                        :system-role="profile.system_role"
                        :custom-role="profile.custom_role"
                        :effective-permissions="profile.effective_permissions"
                      />
                    </div>

                    <p
                      v-if="profile.users.uuid === currentUserUuid"
                      :class="TYPOGRAPHY_CONFIG.modalHighlight"
                    >
                      {{ ' ' + UI_TEXT.common.you + ' ' }}
                    </p>
                  </div>
                </div>

                <div :class="LAYOUT_CONFIG.cardFooter">
                  <span :class="TYPOGRAPHY_CONFIG.bodySmMutedTruncate">
                    {{ profile.users.email }}
                  </span>

                  <div :class="LAYOUT_CONFIG.headerTitleRow">
                    <BaseButton
                      v-if="canChangeMemberRole(profile, systemRole, currentUserUuid)"
                      icon="i-heroicons-shield-exclamation"
                      variant="ghostBrandIconButton"
                      :tooltip="UI_TEXT.roles.changeMemberRoleTooltip"
                      @click.stop="groupRolesStore.openChangeMemberRoleModal(profile)"
                    />

                    <BaseButton
                      v-if="canRemoveMember(profile)"
                      icon="i-heroicons-user-minus"
                      variant="ghostDangerIconButton"
                      :tooltip="UI_TEXT.tooltips.removeUser"
                      @click.stop="groupsStore.openRemoveUserModal(profile)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </BaseCard>
        </div>
      </ClientOnly>
    </div>

    <!-- UPCOMING EVENTS SECTION -->
    <div v-if="canReadEvents" :class="LAYOUT_CONFIG.sectionWrapper">
      <h2 :class="TYPOGRAPHY_CONFIG.pageSubtitle">
        {{ UI_TEXT.events.upcomingHeading }}
      </h2>

      <ClientOnly>
        <div v-if="isLoadingEvents" :class="TYPOGRAPHY_CONFIG.statusLoading">
          {{ UI_TEXT.events.loadingEvents }}
        </div>
        <div v-else-if="todayUpcomingEvents.length === 0" :class="TYPOGRAPHY_CONFIG.statusLoading">
          {{ UI_TEXT.events.noUpcomingEvents }}
        </div>

        <div v-else :class="LAYOUT_CONFIG.cardGrid">
          <BaseCard
            v-for="event in todayUpcomingEvents"
            :key="event.uuid"
            variant="interactiveGlass"
            :class="INTERACTION_TOKENS.base"
            @click="navigateToEvent(event.uuid)"
          >
            <div :class="LAYOUT_CONFIG.modalFormGroup">
              <div :class="LAYOUT_CONFIG.flexBetween">
                <div :class="[CALENDAR_CONFIG.eventItemWrapper, LAYOUT_CONFIG.listCardInfo]">
                  <UTooltip
                    :text="
                      event.is_private ? UI_TEXT.events.privateEvent : UI_TEXT.events.groupEvent
                    "
                  >
                    <UIcon
                      :name="event.is_private ? 'i-heroicons-user' : 'i-heroicons-user-group'"
                      :class="TYPOGRAPHY_CONFIG.iconBrandSm"
                    />
                  </UTooltip>
                  <h3 :class="TYPOGRAPHY_CONFIG.cardTitle">
                    {{ event.title }}
                  </h3>
                </div>
                <div :class="TYPOGRAPHY_CONFIG.badgeRole">
                  <span>{{ event.timeStartFormatted }}</span>
                </div>
              </div>

              <div :class="LAYOUT_CONFIG.documentCardMeta">
                <div :class="LAYOUT_CONFIG.flexBetween">
                  <span :class="TYPOGRAPHY_CONFIG.metaLabelSoft"
                    >{{ UI_TEXT.events.creatorLabel + ' '
                    }}<span :class="TYPOGRAPHY_CONFIG.metaHighlight">{{
                      event.creator?.username
                    }}</span></span
                  >
                  <span :class="TYPOGRAPHY_CONFIG.metaTime"
                    >{{ event.timeStartFormatted }} - {{ event.timeEndFormatted }}</span
                  >
                </div>
                <p
                  :class="TYPOGRAPHY_CONFIG.bodySmMutedTruncate"
                  :title="event.description || undefined"
                >
                  {{ event.description || UI_TEXT.groups.noDescription }}
                </p>
              </div>

              <div :class="LAYOUT_CONFIG.cardFooter">
                <span :class="TYPOGRAPHY_CONFIG.captionUppercase">{{
                  UI_TEXT.groups.participants
                }}</span>

                <div :class="CALENDAR_CONFIG.participantsGroup">
                  <template v-if="event.is_private">
                    <div
                      :class="[
                        CALENDAR_CONFIG.participantsAvatars,
                        CALENDAR_CONFIG.participantsGap,
                      ]"
                    >
                      <UTooltip
                        v-for="p in event.members?.slice(0, 5)"
                        :key="p.uuid"
                        :text="p.username"
                      >
                        <UAvatar
                          :alt="p.username"
                          :src="p.profile_image_url || undefined"
                          icon="i-heroicons-user"
                          size="sm"
                          :class="CALENDAR_CONFIG.participantAvatar"
                        />
                      </UTooltip>
                      <UTooltip
                        v-if="(event.members?.length || 0) > 5"
                        :text="
                          '+' +
                          ((event.members?.length || 0) - 5).toString() +
                          UI_TEXT.events.moreParticipants
                        "
                      >
                        <div
                          :class="CALENDAR_CONFIG.participantMoreBadge"
                          @click.stop="openParticipants(event)"
                        >
                          +{{ (event.members?.length || 0) - 5 }}
                        </div>
                      </UTooltip>
                    </div>
                  </template>
                  <template v-else>
                    <div :class="CALENDAR_CONFIG.eventItemWrapper">
                      <span :class="TYPOGRAPHY_CONFIG.captionBoldPrimary">{{
                        UI_TEXT.common.everyone
                      }}</span>
                    </div>
                  </template>
                </div>
              </div>
            </div>
          </BaseCard>
        </div>
      </ClientOnly>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useGroupsStore } from '~/stores/groups.modals.store';
import { useGroupRolesStore } from '~/stores/groupRoles.modals.store';
import { useEventsStore } from '~/stores/events.modals.store';
import { useEventsQuery } from '~/queries/events.query';
import { processAndSortEvents } from '~/utils/sort.utils';
import type { GroupInfosOutDto, GroupProfileDto } from '~/types/groups.type';
import type { UiEvent } from '~/types/events.type';
import type { ApiError } from '~/types/apiError.type';
import { canChangeMemberRole } from '~/utils/constants/roles.constants';
import { useGroupPermission } from '~/composables/useGroupPermission';
import RoleBadge from '~/components/groups/RoleBadge.vue';

const groupsStore = useGroupsStore();
const groupRolesStore = useGroupRolesStore();
const route = useRoute();
const router = useRouter();
const eventsStore = useEventsStore();

const props = defineProps<{
  groupInfos: GroupInfosOutDto | undefined | null;
  filteredMembers: GroupProfileDto[];
  isLoading: boolean;
  error: ApiError | Error | null | undefined;
  searchQuery: string;
  canRenameGroup: boolean;
  canManageRoles: boolean;
  canInviteMember: boolean;
  canRemoveMember: (profile: GroupProfileDto) => boolean;
  canDeleteGroup: boolean;
  canLeaveGroup: boolean;
  canReadEvents: boolean;
  currentUserUuid: string | undefined;
}>();

const emit = defineEmits<{
  (e: 'update:searchQuery', val: string): void;
  (e: 'deleteGroup' | 'leaveGroup'): void;
  (e: 'openProfile', profile: GroupProfileDto): void;
}>();

const navigateToEvent = (eventUuid: string) => {
  router.push({ path: '/events', query: { groupId: groupUuid.value, eventId: eventUuid } });
};

const groupUuid = computed(() => route.params.uuid as string);
const { systemRole } = useGroupPermission(groupUuid);

const openParticipants = (event: UiEvent) => {
  eventsStore.selectedGroupUuid = groupUuid.value;
  eventsStore.openParticipantsModal(event);
};

const selectedDateId = ref<string | undefined>('ALL');
const readableGroupUuid = computed(() => (props.canReadEvents ? groupUuid.value : undefined));
const { data: eventsData, isLoading: isLoadingEvents } = useEventsQuery(
  readableGroupUuid,
  selectedDateId,
);

const todayUpcomingEvents = computed(() => {
  const processedEvents = processAndSortEvents(eventsData.value || []);
  const now = new Date();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999,
  ).getTime();

  return processedEvents
    .filter((e: UiEvent) => {
      if (e.isExpired) return false;

      const eventStart = new Date(e.start_time).getTime();
      const eventEnd = new Date(e.end_time).getTime();

      return eventStart <= endOfToday && eventEnd >= startOfToday;
    })
    .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
    .slice(0, 3);
});
</script>
