<!-- frontend/app/components/documents/views/DocumentsDesktop.vue -->
<template>
  <div :class="LAYOUT_CONFIG.pageWrapper">
    <!-- HEADER -->
    <div :class="LAYOUT_CONFIG.pageHeader">
      <div :class="LAYOUT_CONFIG.headerActionLeft">
        <BaseButton
          v-if="canDeleteGroup"
          icon="i-heroicons-trash"
          variant="glassIconButtonDanger"
          :tooltip="UI_TEXT.groups.deleteGroup"
          @click="emit('delete-group')"
        />
        <BaseButton
          v-if="canLeaveGroup"
          icon="i-heroicons-arrow-right-on-rectangle"
          variant="glassIconButtonDanger"
          :tooltip="UI_TEXT.groups.leaveGroup"
          @click="emit('leave-group')"
        />
      </div>

      <!-- DROPDOWN HEADER -->
      <div :class="LAYOUT_CONFIG.headerCenter">
        <UPopover v-model:open="isGroupDropdownOpen">
          <BaseButton variant="plainButton" :class="LAYOUT_CONFIG.headerDropdownButton">
            <div :class="LAYOUT_CONFIG.headerDropdownTitleRow">
              <h1 :class="TYPOGRAPHY_CONFIG.pageTitle">
                <ClientOnly :fallback="UI_TEXT.common.loading">
                  {{
                    isLoading
                      ? UI_TEXT.common.loading
                      : currentGroupDetails?.name || UI_TEXT.documents.selectGroup
                  }}
                </ClientOnly>
              </h1>
              <UIcon
                name="i-heroicons-chevron-down"
                :class="[
                  TYPOGRAPHY_CONFIG.iconDropdownChevron,
                  isGroupDropdownOpen ? 'rotate-180' : '',
                ]"
              />
            </div>
          </BaseButton>
          <template #content>
            <div :class="WIDE_DROPDOWN_MENU_CONFIG.slots.content">
              <button
                v-for="group in groups"
                :key="group.uuid"
                :class="WIDE_DROPDOWN_MENU_CONFIG.slots.item"
                @click="selectGroup(group.uuid)"
              >
                <UIcon
                  :name="
                    group.uuid === selectedGroup ? 'i-heroicons-check' : 'i-heroicons-user-group'
                  "
                  :class="WIDE_DROPDOWN_MENU_CONFIG.slots.itemLeadingIcon"
                />
                <span>{{ group.name }}</span>
              </button>
            </div>
          </template>
        </UPopover>
        <p :class="TYPOGRAPHY_CONFIG.pageSubtitle">
          {{ UI_TEXT.documents.groupDocuments }}
        </p>
      </div>

      <div :class="LAYOUT_CONFIG.headerActionRight">
        <NavigationMenu :group-uuid="selectedGroup" active-tab="documents" :is-mobile="false" />
      </div>
    </div>

    <!-- ==================== -->
    <!-- GROUP DOCUMENT SECTION -->
    <!-- ==================== -->
    <div :class="[LAYOUT_CONFIG.sectionWrapper, SPACING_TOKENS.mb.xl]">
      <div :class="LAYOUT_CONFIG.headerRow">
        <div :class="LAYOUT_CONFIG.headerActionLeft">
          <div :class="LAYOUT_CONFIG.headerSearchWrapper">
            <BaseSearchInput v-model="searchQuery" :placeholder="UI_TEXT.documents.search" />
          </div>

          <!-- MULTI-TAG FILTER WITH AUTOCOMPLETE -->
          <TagFilterDropdown v-model="selectedTags" :available-tags="availableTags" />

          <!-- VIEW SWITCHER -->
          <ViewSwitcher v-model="viewMode" />
        </div>

        <div :class="TYPOGRAPHY_CONFIG.sectionTitleTransparent">
          {{ UI_TEXT.documents.groupDocumentsHeading }}
        </div>

        <div :class="LAYOUT_CONFIG.headerActionRight">
          <BaseButton
            v-if="canUpload"
            icon="i-heroicons-plus"
            variant="glassIconButtonHighlight"
            :tooltip="UI_TEXT.documents.uploadTitle"
            @click="emit('upload')"
          />
        </div>
      </div>

      <!-- DOCUMENT CONTENT (SECTIONED BY TAGS) -->
      <div v-if="isLoading" :class="TYPOGRAPHY_CONFIG.statusLoading">
        {{ UI_TEXT.documents.loading }}
      </div>

      <template v-else-if="documents.length > 0">
        <div
          v-for="section in documentSections"
          :key="section.key"
          :class="[LAYOUT_CONFIG.sectionWrapper, SPACING_TOKENS.mb.xl]"
        >
          <h2 :class="TYPOGRAPHY_CONFIG.sectionTitleTransparent">
            {{ section.label }}
          </h2>

          <!-- LIST VIEW -->
          <FilesListView
            v-if="viewMode === 'list'"
            :files="section.items"
            :can-manage-file="canManageFile"
            can-edit
            @open="openInNewTab"
            @edit="emit('edit', $event as GroupFile)"
            @delete="emit('delete', $event as GroupFile)"
            @download="(url, filename) => emit('download', url, filename)"
          />

          <!-- GRID VIEW -->
          <div v-else :class="LAYOUT_CONFIG.documentGrid">
            <BaseCard
              v-for="doc in section.items"
              :key="`${section.key}-${doc.file_id}`"
              variant="documentGlass"
              :class="LAYOUT_CONFIG.headerRelative"
            >
              <div :class="LAYOUT_CONFIG.documentCardHeader">
                <p :class="TYPOGRAPHY_CONFIG.documentHeaderTitle">{{ doc.file_name }}</p>
                <div :class="LAYOUT_CONFIG.headerTitleRow">
                  <BaseButton
                    v-if="canManageFile(doc)"
                    icon="i-heroicons-pencil-square"
                    variant="ghostInverseIconButton"
                    :tooltip="UI_TEXT.common.edit || 'Edit'"
                    @click="emit('edit', doc)"
                  />
                  <BaseButton
                    v-if="canManageFile(doc)"
                    icon="i-heroicons-trash"
                    variant="ghostDangerIconButton"
                    :tooltip="UI_TEXT.common.delete"
                    @click="emit('delete', doc)"
                  />
                </div>
              </div>

              <div :class="LAYOUT_CONFIG.documentCardImage">
                <UIcon
                  :name="getFileIcon(doc.mime_type, doc.file_name)"
                  :class="TYPOGRAPHY_CONFIG.iconWatermarkLg"
                />

                <div :class="LAYOUT_CONFIG.documentCardBottomActions">
                  <BaseButton
                    icon="i-heroicons-eye"
                    variant="ghostDangerIconButton"
                    :href="isRestrictedLocked(doc) ? undefined : doc.download_url || undefined"
                    :target="isRestrictedLocked(doc) ? undefined : '_blank'"
                    :disabled="isRestrictedLocked(doc)"
                    :tooltip="
                      isRestrictedLocked(doc)
                        ? UI_TEXT.documents.restrictedTooltip
                        : UI_TEXT.common.view
                    "
                  />
                  <BaseButton
                    icon="i-heroicons-arrow-down-tray"
                    variant="ghostBrandIconButton"
                    :class="COLOR_TOKENS.text.primaryMuted"
                    :disabled="isRestrictedLocked(doc)"
                    :tooltip="
                      isRestrictedLocked(doc)
                        ? UI_TEXT.documents.restrictedTooltip
                        : UI_TEXT.common.download
                    "
                    @click.prevent="
                      !isRestrictedLocked(doc) &&
                      emit('download', doc.download_url || undefined, doc.file_name)
                    "
                  />
                </div>
              </div>

              <div :class="LAYOUT_CONFIG.documentCardMeta">
                <div
                  v-if="doc.documents?.is_restricted"
                  :class="['flex items-center', SPACING_TOKENS.mb.xs]"
                >
                  <span
                    :class="[
                      'inline-flex items-center border',
                      RADIUS_TOKENS.full,
                      SPACING_TOKENS.px.sm,
                      SPACING_TOKENS.py['2xs'],
                      SPACING_TOKENS.gap.xs,
                      TEXT_SIZES.xs,
                      FONT_WEIGHTS.medium,
                      'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
                    ]"
                  >
                    <UIcon name="i-heroicons-lock-closed" :class="SIZE_TOKENS.icon.sm" />
                    <span>{{ UI_TEXT.documents.restrictedBadge }}</span>
                  </span>
                </div>

                <!-- Creator with Avatar -->
                <div :class="['flex items-center', SPACING_TOKENS.mb.xs, SPACING_TOKENS.gap.xs]">
                  <UAvatar
                    :src="doc.creator?.profile_image_url || undefined"
                    :alt="doc.creator?.username"
                    class="w-6! h-6! text-[10px] shrink-0 rounded-full object-cover"
                  />
                  <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                    {{ doc.creator?.username || UI_TEXT.common.unknown }}
                  </span>
                </div>

                <p>
                  {{ ' ' + UI_TEXT.common.uploadedAt + ' ' }}
                  <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                    {{ new Date(doc.created_at).toLocaleDateString() }}
                  </span>
                </p>

                <!-- Tags row -->
                <div
                  v-if="doc.tags && doc.tags.length > 0"
                  :class="`flex flex-wrap ${SPACING_TOKENS.gap.xs} ${SPACING_TOKENS.my.xs}`"
                >
                  <button
                    v-for="tag in doc.tags"
                    :key="tag"
                    type="button"
                    :class="[
                      `${TEXT_SIZES.xs} ${FONT_WEIGHTS.semibold} ${SPACING_TOKENS.px.sm} ${SPACING_TOKENS.py['2xs']} ${RADIUS_TOKENS.full} ${INTERACTION_TOKENS.base}`,
                      selectedTags.some((t) => t.toLowerCase() === tag.toLowerCase())
                        ? 'bg-btn-primary text-btn-primary-text'
                        : `${COLOR_TOKENS.surface.brandTint} ${COLOR_TOKENS.text.brandHover}`,
                    ]"
                    @click="toggleTagFilter(tag)"
                  >
                    #{{ tag }}
                  </button>
                </div>

                <div :class="LAYOUT_CONFIG.divider"></div>
                <div :class="LAYOUT_CONFIG.flexBetween">
                  <p>
                    {{ ' ' + UI_TEXT.documents.fileType + ' ' }}
                    <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                      {{
                        getFileExtension(doc.file_name) ||
                        doc.mime_type.split('/')[1] ||
                        UI_TEXT.common.unknown
                      }}
                    </span>
                  </p>
                  <p>
                    {{ ' ' + UI_TEXT.documents.fileSize + ' ' }}
                    <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                      {{ formatFileSize(doc.file_size) }}
                    </span>
                  </p>
                </div>
                <div :class="LAYOUT_CONFIG.divider"></div>
                <p>
                  {{ ' ' + UI_TEXT.documents.issued + ' ' }}
                  <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                    {{
                      doc.documents?.issue_date
                        ? new Date(doc.documents.issue_date).toLocaleDateString()
                        : UI_TEXT.common.notAvailable
                    }}
                  </span>
                </p>
                <p>
                  {{ ' ' + UI_TEXT.documents.ends + ' ' }}
                  <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                    {{
                      doc.documents?.expiry_date
                        ? new Date(doc.documents.expiry_date).toLocaleDateString()
                        : UI_TEXT.common.notAvailable
                    }}
                  </span>
                </p>
              </div>
            </BaseCard>
          </div>
        </div>
      </template>

      <!-- EMPTY STATE -->
      <div v-else :class="TYPOGRAPHY_CONFIG.statusLoading">
        {{
          searchQuery || selectedTags.length > 0
            ? UI_TEXT.documents.noMatchingDocuments
            : UI_TEXT.documents.noDocuments
        }}
      </div>
    </div>

    <!-- ========================= -->
    <!-- MEMBER DOCUMENTS -->
    <!-- ========================= -->
    <div
      v-if="canReadMemberDocuments"
      :class="[
        LAYOUT_CONFIG.sectionWrapper,
        BORDER_TOKENS.dividerTop,
        SPACING_TOKENS.ptImportant.xl,
        SPACING_TOKENS.mtImportant.xl,
        SPACING_TOKENS.mbImportant.xl,
      ]"
    >
      <div :class="LAYOUT_CONFIG.headerRow">
        <div :class="LAYOUT_CONFIG.headerActionLeft">
          <div :class="LAYOUT_CONFIG.headerSearchWrapper">
            <BaseSearchInput
              v-model="memberSearchQuery"
              :placeholder="UI_TEXT.documents.searchPrivate"
            />
          </div>

          <UPopover>
            <BaseButton
              icon="i-heroicons-funnel"
              :label="
                memberFilterType === 'ALL'
                  ? UI_TEXT.common.filter
                  : privateDocumentTypes.find((d) => d.value === memberFilterType)?.label
              "
              variant="glassButton"
            />
            <template #content="{ close }">
              <div :class="DROPDOWN_MENU_CONFIG.slots.content">
                <button
                  v-for="type in privateDocumentTypes"
                  :key="type.value"
                  :class="DROPDOWN_MENU_CONFIG.slots.item"
                  @click="
                    memberFilterType = type.value;
                    close();
                  "
                >
                  <UIcon
                    :name="
                      memberFilterType === type.value ? 'i-heroicons-check' : 'i-heroicons-funnel'
                    "
                    :class="DROPDOWN_MENU_CONFIG.slots.itemLeadingIcon"
                  />
                  <span>{{ type.label }}</span>
                </button>
              </div>
            </template>
          </UPopover>
        </div>

        <div :class="TYPOGRAPHY_CONFIG.sectionTitleTransparent">
          {{ UI_TEXT.documents.memberDocumentsHeading }}
        </div>

        <div :class="LAYOUT_CONFIG.headerActionRight" />
      </div>

      <div v-if="isLoadingMemberDocuments" :class="TYPOGRAPHY_CONFIG.statusLoading">
        {{ ' ' + UI_TEXT.documents.loadingMemberDocuments + ' ' }}
      </div>

      <template v-else>
        <div
          v-for="type in privateDocumentTypes.filter(
            (t) =>
              t.value !== 'ALL' && (memberFilterType === 'ALL' || memberFilterType === t.value),
          )"
          :key="type.value"
          :class="[LAYOUT_CONFIG.sectionWrapper, SPACING_TOKENS.mb.xl]"
        >
          <h2 :class="TYPOGRAPHY_CONFIG.sectionTitleTransparent">
            {{ type.label }}
          </h2>

          <div v-if="filteredMemberDocuments(type.value).length > 0">
            <FilesListView
              v-if="viewMode === 'list'"
              :files="filteredMemberDocuments(type.value)"
              @open="(file) => emit('open-member', file as PrivateDocumentMetadata)"
              @download-file="(file) => emit('download-member', file as PrivateDocumentMetadata)"
            />

            <div v-else :class="LAYOUT_CONFIG.documentGrid">
              <BaseCard
                v-for="doc in filteredMemberDocuments(type.value)"
                :key="doc.file_id"
                variant="documentGlass"
                :class="LAYOUT_CONFIG.headerRelative"
              >
                <div :class="LAYOUT_CONFIG.documentCardHeader">
                  <p :class="TYPOGRAPHY_CONFIG.documentHeaderTitle">{{ doc.file_name }}</p>
                </div>

                <div :class="LAYOUT_CONFIG.documentCardImage">
                  <UIcon
                    :name="getFileIcon(doc.mime_type, doc.file_name)"
                    :class="TYPOGRAPHY_CONFIG.iconWatermarkLg"
                  />
                  <div :class="LAYOUT_CONFIG.documentCardBottomActionEnd">
                    <BaseButton
                      icon="i-heroicons-eye"
                      variant="ghostDangerIconButton"
                      :tooltip="UI_TEXT.common.view"
                      @click.prevent="emit('open-member', doc)"
                    />
                    <BaseButton
                      icon="i-heroicons-arrow-down-tray"
                      variant="ghostBrandIconButton"
                      :class="COLOR_TOKENS.text.primaryMuted"
                      :tooltip="UI_TEXT.common.download"
                      @click.prevent="emit('download-member', doc)"
                    />
                  </div>
                </div>

                <div :class="LAYOUT_CONFIG.documentCardMeta">
                  <div
                    v-if="isReviewersOnly(doc)"
                    :class="['flex items-center', SPACING_TOKENS.mb.xs]"
                  >
                    <span
                      :class="[
                        'inline-flex items-center border',
                        RADIUS_TOKENS.full,
                        SPACING_TOKENS.px.sm,
                        SPACING_TOKENS.py['2xs'],
                        SPACING_TOKENS.gap.xs,
                        TEXT_SIZES.xs,
                        FONT_WEIGHTS.medium,
                        'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
                      ]"
                    >
                      <UIcon name="i-heroicons-shield-check" :class="SIZE_TOKENS.icon.sm" />
                      <span>{{ UI_TEXT.documents.reviewersOnlyBadge }}</span>
                    </span>
                  </div>

                  <div :class="['flex items-center', SPACING_TOKENS.mb.xs, SPACING_TOKENS.gap.xs]">
                    <UAvatar
                      :src="getMemberDocUser(doc)?.profile_image_url || undefined"
                      :alt="getMemberDocUser(doc)?.username"
                      class="w-6! h-6! text-[10px] shrink-0 rounded-full object-cover"
                    />
                    <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                      {{ getMemberDocUser(doc)?.username || UI_TEXT.common.unknown }}
                    </span>
                  </div>

                  <p>
                    {{ ' ' + UI_TEXT.common.uploadedAt + ' ' }}
                    <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                      {{ new Date(doc.created_at).toLocaleDateString() }}
                    </span>
                  </p>
                  <p>
                    {{ ' ' + UI_TEXT.documents.documentType + ' ' }}
                    <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                      {{ doc.documents?.document_type ?? UI_TEXT.common.notAvailable }}
                    </span>
                  </p>
                  <div :class="LAYOUT_CONFIG.divider"></div>
                  <div :class="LAYOUT_CONFIG.flexBetween">
                    <p>
                      {{ ' ' + UI_TEXT.documents.fileType + ' ' }}
                      <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                        {{
                          getFileExtension(doc.file_name) ||
                          doc.mime_type.split('/')[1] ||
                          UI_TEXT.common.unknown
                        }}
                      </span>
                    </p>
                    <p>
                      {{ ' ' + UI_TEXT.documents.fileSize + ' ' }}
                      <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                        {{ formatFileSize(doc.file_size) }}
                      </span>
                    </p>
                  </div>
                  <div :class="LAYOUT_CONFIG.divider"></div>
                  <p>
                    {{ ' ' + UI_TEXT.documents.issued + ' ' }}
                    <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                      {{
                        doc.documents?.issue_date
                          ? new Date(doc.documents.issue_date).toLocaleDateString()
                          : UI_TEXT.common.notAvailable
                      }}
                    </span>
                  </p>
                  <p>
                    {{ ' ' + UI_TEXT.documents.ends + ' ' }}
                    <span :class="TYPOGRAPHY_CONFIG.metaHighlight">
                      {{
                        doc.documents?.expiry_date
                          ? new Date(doc.documents.expiry_date).toLocaleDateString()
                          : UI_TEXT.common.notAvailable
                      }}
                    </span>
                  </p>
                </div>
              </BaseCard>
            </div>
          </div>

          <div v-else :class="TYPOGRAPHY_CONFIG.statusLoading">
            <UIcon name="i-heroicons-document-text" :class="TYPOGRAPHY_CONFIG.iconEmptyState" />
            <p :class="TEXT_SIZES.sm">
              {{ ' ' + UI_TEXT.documents.no + ' ' }}{{ type.label.toLowerCase() }}
              {{ ' ' + UI_TEXT.documents.found + ' ' }}
              <template v-if="memberSearchQuery">
                {{ ' ' + UI_TEXT.documents.matching }}{{ memberSearchQuery }}"
              </template>
              .
            </p>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useLocalStorage } from '@vueuse/core';
import type { GroupFile, PrivateDocumentMetadata, FileUserDto } from '~/types/files.type';
import type { GroupOutDto } from '~/types/groups.type';
import type { ViewMode } from '~/components/files/ViewSwitcher.vue';
import FilesListView from '~/components/files/FilesListView.vue';
import ViewSwitcher from '~/components/files/ViewSwitcher.vue';

const selectedGroup = defineModel<string | undefined>('selectedGroup');
const searchQuery = defineModel<string>('searchQuery', { default: '' });
const selectedTags = defineModel<string[]>('selectedTags', { default: () => [] });
const memberSearchQuery = defineModel<string>('memberSearchQuery', { default: '' });
const memberFilterType = defineModel<string>('memberFilterType', { default: 'ALL' });

const props = defineProps<{
  documents: GroupFile[];
  availableTags: string[];
  memberDocuments: PrivateDocumentMetadata[];
  isLoadingMemberDocuments: boolean;
  groups: GroupOutDto[];
  isLoading: boolean;
  canUpload: boolean;
  canManageFile: (file: GroupFile | PrivateDocumentMetadata) => boolean;
  canReadMemberDocuments: boolean;
  canDeleteGroup: boolean;
  canLeaveGroup: boolean;
  privateDocumentTypes: { label: string; value: string }[];
}>();

const emit = defineEmits<{
  edit: [file: GroupFile];
  delete: [file: GroupFile];
  upload: [];
  'delete-group': [];
  'leave-group': [];
  download: [url: string | undefined, filename: string];
  'open-member': [doc: PrivateDocumentMetadata];
  'download-member': [doc: PrivateDocumentMetadata];
}>();

const isGroupDropdownOpen = ref(false);

const currentGroupDetails = computed(() =>
  props.groups.find((g) => g.uuid === selectedGroup.value),
);

const selectGroup = (uuid: string) => {
  selectedGroup.value = uuid;
  isGroupDropdownOpen.value = false;
};

const toggleTagFilter = (tag: string) => {
  const lower = tag.toLowerCase();
  const idx = selectedTags.value.findIndex((t) => t.toLowerCase() === lower);
  if (idx === -1) {
    selectedTags.value = [...selectedTags.value, tag];
  } else {
    const next = [...selectedTags.value];
    next.splice(idx, 1);
    selectedTags.value = next;
  }
};

// Group documents into sections by tag (plus an 'Untagged' section for docs with no tags)
const documentSections = computed(() => {
  const map = new Map<string, { key: string; label: string; items: GroupFile[] }>();
  const untagged: GroupFile[] = [];

  for (const doc of props.documents) {
    const tags = doc.tags || [];
    if (tags.length === 0) {
      untagged.push(doc);
      continue;
    }

    for (const tag of tags) {
      const lower = tag.toLowerCase();
      if (!map.has(lower)) {
        map.set(lower, { key: lower, label: `#${tag}`, items: [] });
      }
      map.get(lower)!.items.push(doc);
    }
  }

  const sections = Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  if (untagged.length > 0) {
    sections.push({
      key: '__untagged__',
      label: UI_TEXT.files.untaggedSection,
      items: untagged,
    });
  }
  return sections;
});

const filteredMemberDocuments = (typeValue: string): PrivateDocumentMetadata[] => {
  const query = memberSearchQuery.value.toLowerCase().trim();
  return props.memberDocuments.filter((doc) => {
    const matchesType = doc.documents?.document_type === typeValue;
    const matchesSearch = !query || doc.file_name.toLowerCase().includes(query);
    return matchesType && matchesSearch;
  });
};

const getMemberDocUser = (doc: PrivateDocumentMetadata): FileUserDto | null => {
  return doc.creator || doc.owner || null;
};

const isRestrictedLocked = (doc: GroupFile): boolean =>
  Boolean(doc.documents?.is_restricted) && !doc.download_url;

const isReviewersOnly = (doc: PrivateDocumentMetadata): boolean =>
  Boolean(doc.file_shares?.some((share) => share.audience === 'DOCUMENT_REVIEWERS'));

const viewMode = useLocalStorage<ViewMode>('roamly_documents_view_mode', 'grid');

// the list rows only emit open, the documents are opened in a new tab like in the grid view
const openInNewTab = (file: GroupFile | PrivateDocumentMetadata) => {
  const url = 'download_url' in file ? file.download_url : undefined;
  if (!url) return;
  window.open(url, '_blank', 'noopener');
};
</script>
