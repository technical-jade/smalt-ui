<script setup lang="ts">
import { computed } from 'vue'
import { STag } from '../STag'
import type { SSelectOption } from './types'

/**
 * Internal rendering of the selected `SSelect` values as tags (`use-tags`): removable `STag`
 * chips. Shared by the Select/Combobox branches. Not public.
 */
const props = defineProps<{
  options: readonly SSelectOption[]
  values: string[]
  disabled?: boolean
  loading?: boolean
}>()

const emit = defineEmits<{
  /** Removes a value from the selection. */
  remove: [value: string]
}>()

const chips = computed(() =>
  props.values.flatMap((v) => {
    const label = props.options.find((o) => o.value === v)?.label
    if (label === undefined && props.loading) return []
    return [{ value: v, label: label ?? v }]
  }),
)
</script>

<template>
  <STag
    v-for="chip in chips"
    :key="chip.value"
    class="s-select__tag"
    :removable="!disabled"
    @remove="emit('remove', chip.value)"
    >{{ chip.label }}</STag
  >
</template>
