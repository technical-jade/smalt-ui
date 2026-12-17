# Splitter

`SSplitter` divides an area into panels with draggable dividers — the user sets the width/height
of the sections (sidebar + content, editor + preview). The handles are keyboard accessible
(arrow keys resize), and Reka keeps the ARIA attributes. Panels are described with the `panels`
array, content goes into the `panel-0`, `panel-1`, … slots (or by `name`). Give each panel
a stable `name` to preserve its content when other panels are added or removed.

Changing the list resets manual resizing. Reka recalculates the layout using each panel's
`defaultSize` at mount time. Changes to that prop on a mounted panel have no effect. If the
remaining sizes do not add up to 100%, Reka scales them proportionally and logs a warning.

Each handle is named from the locale dictionary (`resize` key) or by `handle-label`. Enter on a
handle collapses the `collapsible` panel before it and restores its size.

## Basic usage

<script setup>
const panels = [
  { defaultSize: 30, minSize: 15 },
  { defaultSize: 70, minSize: 30 },
]
</script>

<Demo>
  <ClientOnly>
    <div style="height: 200px">
      <SSplitter :panels="panels">
        <template #panel-0>
          <div style="padding: 16px; height: 100%; background: var(--s-color-surface-variant)">Sidebar</div>
        </template>
        <template #panel-1>
          <div style="padding: 16px; height: 100%">Main area — drag the divider.</div>
        </template>
      </SSplitter>
    </div>
  </ClientOnly>

<template #code>

```vue
<script setup>
const panels = [
  { defaultSize: 30, minSize: 15 },
  { defaultSize: 70, minSize: 30 },
]
</script>

<template>
  <SSplitter :panels="panels">
    <template #panel-0>Sidebar</template>
    <template #panel-1>Main area</template>
  </SSplitter>
</template>
```

  </template>
</Demo>

## Vertical split

<Demo>
  <ClientOnly>
    <div style="height: 240px">
      <SSplitter :panels="panels" direction="vertical">
        <template #panel-0>
          <div style="padding: 16px; height: 100%; background: var(--s-color-surface-variant)">Top panel</div>
        </template>
        <template #panel-1>
          <div style="padding: 16px; height: 100%">Bottom panel</div>
        </template>
      </SSplitter>
    </div>
  </ClientOnly>

<template #code>

```vue
<script setup>
const panels = [
  { defaultSize: 30, minSize: 15 },
  { defaultSize: 70, minSize: 30 },
]
</script>

<template>
  <SSplitter
    :panels="panels"
    direction="vertical"
  >
    <template #panel-0>Top panel</template>
    <template #panel-1>Bottom panel</template>
  </SSplitter>
</template>
```

  </template>
</Demo>

## Keyboard and accessibility

The handle is an element with the `separator` role and an `aria-orientation` across the split
(the handle between side-by-side panels is vertical). A screen reader reads the current size of
the panel before the handle in percent.

| Key             | Action                                                |
| --------------- | ----------------------------------------------------- |
| Arrows          | Resize the panel by 10% along the split               |
| Home / End      | Shrink the panel to `minSize` / grow it to `maxSize`  |
| Enter           | Collapses and expands a `collapsible` panel           |
| F6 / Shift + F6 | Move focus to the next / previous handle in the group |

The handle is named "Resize" by default (the `resize` entry of the locale dictionary). When there
are several handles or another splitter nearby, set your own name with `handle-label`: one name
serves all handles of the component.

## API

<ApiTable name="SSplitter" />
