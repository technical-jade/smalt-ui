<script setup lang="ts">
import { computed, onBeforeUnmount } from 'vue'
import { injectComboboxRootContext, injectListboxRootContext, useFilter } from 'reka-ui'
import type { SSelectOption } from './types'

/**
 * Reka expects prefiltered virtual rows and exposes the query through ComboboxRoot.
 * Keep the virtualizer in the caller. Reka unwraps only one fragment per row,
 * so another slot between the virtualizer and its items would hide the DOM node.
 */
const props = defineProps<{ options: readonly SSelectOption[] }>()

defineSlots<{
  default: (props: { options: SSelectOption[] }) => unknown
}>()

const combobox = injectComboboxRootContext()
const listbox = injectListboxRootContext()

// Match the comparison used by the nonvirtual list.
const { contains } = useFilter({ sensitivity: 'base' })

// Reka declares a mutable array but only reads it.
const visible = computed(() => {
  const term = combobox.filterSearch.value
  const options = props.options as SSelectOption[]
  return term ? options.filter((option) => contains(option.label, term)) : options
})

/**
 * Reka leaves both virtual flags set on unmount. Reset them so built-in filtering
 * resumes when the option count drops below the threshold.
 */
onBeforeUnmount(() => {
  combobox.isVirtual.value = false
  listbox.isVirtual.value = false
})
</script>

<template>
  <slot :options="visible" />
</template>
