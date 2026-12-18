<!-- frontend/app/components/files/FilesListRow.vue -->
<template>
  <div
    :class="[
      'w-full',
      isRestrictedLocked ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-surface-card/90',
      GLASS_TOKENS.default,
      RADIUS_TOKENS.lg,
      BORDER_TOKENS.ringCard,
      SHADOW_TOKENS.sm,
      INTERACTION_TOKENS.base,
      SPACING_TOKENS.px.lg,
      SPACING_TOKENS.py.md,
    ]"
    @click="handleRowOpen"
  >
    <!-- Desktop row -->
    <div :class="['hidden lg:grid grid-cols-12 items-center w-full', SPACING_TOKENS.gap.md]">
      <!-- Name + Icon (4 cols) -->
      <div
        :class="[
          'col-span-3 flex items-center min-w-0',
          SPACING_TOKENS.gap.sm,
          SPACING_TOKENS.px.xs,
        ]"
      >
        <div
          :class="[
            SIZE_TOKENS.avatar.sm,
            RADIUS_TOKENS.md,
            COLOR_TOKENS.surface.subtle,
            'flex items-center justify-center shrink-0',
          ]"
        >
          <UIcon
            :name="getFileIcon(file.mime_type, file.file_name)"
            :class="TYPOGRAPHY_CONFIG.iconBrandSm"
          />
        </div>
        <span :class="[TYPOGRAPHY_CONFIG.cardTitleSm, 'truncate']" :title="file.file_name">
          {{ file.file_name }}
        </span>
        <UIcon
          v-if="isRestrictedDocument"
          name="i-heroicons-lock-closed"
          :class="[SIZE_TOKENS.icon.sm, 'text-amber-600 dark:text-amber-400 shrink-0']"
        />
      </div>

      <!-- Type / Tags (2 cols) -->
      <div :class="['col-span-2 flex items-center flex-wrap min-w-0', SPACING_TOKENS.gap.xs]">
        <span
          v-if="isRestrictedDocument"
          :class="[
            'inline-flex items-center border shrink-0',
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
        <span
          v-if="isReviewersOnly"
          :class="[
            'inline-flex items-center border shrink-0',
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
        <span
          v-if="file.documents?.document_type"
          :class="[TYPOGRAPHY_CONFIG.badgeRole, 'truncate max-w-full']"
        >
          {{ file.documents.document_type }}
        </span>
        <template v-else-if="file.tags && file.tags.length > 0">
          <span
            v-for="tag in file.tags.slice(0, 2)"
            :key="tag"
            :class="[TYPOGRAPHY_CONFIG.badgeRole, 'truncate max-w-full']"
          >
            #{{ tag }}
          </span>
          <span v-if="file.tags.length > 2" :class="TYPOGRAPHY_CONFIG.captionMuted">
            +{{ file.tags.length - 2 }}
          </span>
        </template>
        <span v-else :class="[TYPOGRAPHY_CONFIG.badgeRole, 'truncate max-w-full']">
          {{ getFileExtension(file.file_name) || file.mime_type?.split('/')[1] || '—' }}
        </span>
      </div>

      <!-- Size (2 cols) -->
      <div :class="['col-span-2', TYPOGRAPHY_CONFIG.bodySmSoft]">
        {{ formatFileSize(file.file_size) }}
      </div>

      <!-- Creator / Owner (2 cols) -->
      <div :class="['col-span-2 flex items-center min-w-0', SPACING_TOKENS.gap.sm]">
        <UAvatar
          :src="fileUser?.profile_image_url || undefined"
          :alt="fileUser?.username"
          class="w-7! h-7! text-xs shrink-0 rounded-full object-cover"
        />
        <span :class="[TYPOGRAPHY_CONFIG.bodySmSoft, 'truncate']">
          {{ fileUser?.username || UI_TEXT.common.unknown }}
        </span>
      </div>

      <!-- Date + Actions (2 cols) -->
      <div class="col-span-3 flex items-center justify-between">
        <span :class="[TYPOGRAPHY_CONFIG.captionMuted, 'shrink-0']">
          {{ new Date(file.created_at).toLocaleDateString() }}
        </span>

        <div :class="['flex items-center shrink-0', SPACING_TOKENS.gap.xs]">
          <BaseButton
            icon="i-heroicons-eye"
            variant="ghostBrandIconButton"
            :disabled="isRestrictedLocked"
            :tooltip="
              isRestrictedLocked ? UI_TEXT.documents.restrictedTooltip : UI_TEXT.common.view
            "
            @click.stop="handleRowOpen"
          />
          <BaseButton
            icon="i-heroicons-arrow-down-tray"
            variant="ghostBrandIconButton"
            :disabled="isRestrictedLocked"
            :tooltip="
              isRestrictedLocked ? UI_TEXT.documents.restrictedTooltip : UI_TEXT.common.download
            "
            @click.stop.prevent="handleRowDownload"
          />
          <BaseButton
            v-if="canManage && canEdit"
            icon="i-heroicons-pencil-square"
            variant="ghostBrandIconButton"
            :tooltip="UI_TEXT.common.edit"
            @click.stop="emit('edit', file)"
          />
          <BaseButton
            v-if="canManage"
            icon="i-heroicons-trash"
            variant="ghostDangerIconButton"
            :tooltip="UI_TEXT.common.delete"
            @click.stop="emit('delete', file)"
          />
        </div>
      </div>
    </div>

    <!-- Mobile row -->
    <div :class="['flex lg:hidden flex-col', SPACING_TOKENS.gap.sm]">
      <div class="flex items-center justify-between">
        <div :class="['flex items-center min-w-0 flex-1', SPACING_TOKENS.gap.sm]">
          <UIcon
            :name="getFileIcon(file.mime_type, file.file_name)"
            :class="[TYPOGRAPHY_CONFIG.iconBrandSm, 'shrink-0']"
          />
          <span :class="[TYPOGRAPHY_CONFIG.cardTitleSm, 'truncate']">
            {{ file.file_name }}
          </span>
          <UIcon
            v-if="isRestrictedDocument"
            name="i-heroicons-lock-closed"
            :class="[SIZE_TOKENS.icon.sm, 'text-amber-600 dark:text-amber-400 shrink-0']"
          />
          <span
            v-if="isRestrictedDocument"
            :class="[
              'inline-flex items-center border shrink-0',
              RADIUS_TOKENS.full,
              SPACING_TOKENS.px.xs,
              SPACING_TOKENS.py['2xs'],
              TEXT_SIZES.xs,
              FONT_WEIGHTS.medium,
              'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
            ]"
          >
            {{ UI_TEXT.documents.restrictedBadge }}
          </span>
          <span
            v-if="isReviewersOnly"
            :class="[
              'inline-flex items-center border shrink-0',
              RADIUS_TOKENS.full,
              SPACING_TOKENS.px.xs,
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
        <span :class="[TYPOGRAPHY_CONFIG.captionMuted, 'shrink-0']">
          {{ formatFileSize(file.file_size) }}
        </span>
      </div>

      <div
        :class="[
          'flex items-center justify-between text-xs',
          BORDER_TOKENS.dividerTop,
          SPACING_TOKENS.pt.xs,
        ]"
      >
        <div :class="['flex items-center', SPACING_TOKENS.gap.xs]">
          <UAvatar
            :src="fileUser?.profile_image_url || undefined"
            :alt="fileUser?.username"
            class="w-6! h-6! text-[10px] shrink-0 rounded-full object-cover"
          />
          <span :class="[TYPOGRAPHY_CONFIG.bodySmMutedTruncate]">
            {{ fileUser?.username || UI_TEXT.common.unknown }}
          </span>
        </div>

        <div :class="['flex items-center', SPACING_TOKENS.gap.xs]">
          <BaseButton
            icon="i-heroicons-eye"
            variant="ghostBrandIconButton"
            :disabled="isRestrictedLocked"
            :tooltip="
              isRestrictedLocked ? UI_TEXT.documents.restrictedTooltip : UI_TEXT.common.view
            "
            @click.stop="handleRowOpen"
          />
          <BaseButton
            icon="i-heroicons-arrow-down-tray"
            variant="ghostBrandIconButton"
            :disabled="isRestrictedLocked"
            :tooltip="
              isRestrictedLocked ? UI_TEXT.documents.restrictedTooltip : UI_TEXT.common.download
            "
            @click.stop.prevent="handleRowDownload"
          />
          <BaseButton
            v-if="canManage && canEdit"
            icon="i-heroicons-pencil-square"
            variant="ghostBrandIconButton"
            @click.stop="emit('edit', file)"
          />
          <BaseButton
            v-if="canManage"
            icon="i-heroicons-trash"
            variant="ghostDangerIconButton"
            @click.stop="emit('delete', file)"
          />
        </div>
      </div>
    </div>
    <!-- Reactions (media only) -->
    <div v-if="showReactions && 'reactions' in file" :class="LAYOUT_CONFIG.mediaListRowReactions">
      <MemoryReactionBar :media="file" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { GroupFile, PrivateDocumentMetadata, FileUserDto } from '~/types/files.type';
import MemoryReactionBar from '~/components/media/MemoryReactionBar.vue';

const props = defineProps<{
  file: GroupFile | PrivateDocumentMetadata;
  canManage: boolean;
  canEdit?: boolean;
  showReactions?: boolean;
}>();

const emit = defineEmits<{
  edit: [file: GroupFile | PrivateDocumentMetadata];
  delete: [file: GroupFile | PrivateDocumentMetadata];
  download: [url: string | undefined, filename: string];
  'download-file': [file: GroupFile | PrivateDocumentMetadata];
  open: [file: GroupFile | PrivateDocumentMetadata];
}>();

const fileUser = computed<FileUserDto | null>(() => {
  if (props.file.creator) {
    return props.file.creator;
  }
  if ('owner' in props.file && props.file.owner) {
    return props.file.owner;
  }
  return null;
});

const fileUrl = computed<string | undefined>(() => {
  if ('download_url' in props.file && props.file.download_url) {
    return props.file.download_url;
  }
  return props.file.file_url;
});

const isRestrictedDocument = computed<boolean>(() => Boolean(props.file.documents?.is_restricted));

const isRestrictedLocked = computed<boolean>(
  () =>
    isRestrictedDocument.value &&
    props.file.ownership_type === 'GROUP' &&
    !('download_url' in props.file && props.file.download_url),
);

const isReviewersOnly = computed<boolean>(
  () =>
    'file_shares' in props.file &&
    Boolean(props.file.file_shares?.some((share) => share.audience === 'DOCUMENT_REVIEWERS')),
);

const handleRowOpen = () => {
  if (isRestrictedLocked.value) return;
  emit('open', props.file);
};

const handleRowDownload = () => {
  if (isRestrictedLocked.value) return;
  emit('download-file', props.file);
  emit('download', fileUrl.value, props.file.file_name);
};
</script>
