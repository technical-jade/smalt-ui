import { defineAsyncComponent, defineComponent, h } from 'vue'

/**
 * Keep TagsInput out of the initial bundle for plain fields.
 * `delay: 0` shows the field border on the first frame so the layout stays put as tags load.
 * The wrapper forwards field props as attributes, so the placeholder disables inheritance.
 */
export const InputTagsAsync = defineAsyncComponent({
  loader: () => import('./InputTags.vue'),
  delay: 0,
  loadingComponent: defineComponent({
    inheritAttrs: false,
    render: () => h('div', { class: 's-input__control' }),
  }),
})
