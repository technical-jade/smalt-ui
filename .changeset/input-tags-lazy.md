---
'@smalt-ui/core': minor
---

`SInput` loads tag editing on demand. The first client render with `use-tags` is asynchronous. The field frame appears immediately. Wait for the tags in client tests. Server-rendered HTML includes the tags.
