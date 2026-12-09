# Surface Treatments

| Surface                     | Spec                                                                                                | When to use                                                             |
| --------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Page background             | `--background` + `ThemeBackground` (dark LightRays / `--brand-ray-color`; light spotlight deferred) | App canvas / `AppShell` `background` slot                               |
| Frosted card/dialog (light) | blur 14px saturate 200% brightness 1.05 + frost shadow                                              | `[data-slot=card                                                        | dialog-content]` light only |
| Frosted search              | `.surface-search` = ListSearchInput wrapper                                                         | List filters / search                                                   |
| `.glass-search`             | Deprecated alias → same as `.surface-search`                                                        | Legacy class compatibility                                              |
| Glass table                 | `.surface-table-glass`                                                                              | Table shells                                                            |
| Popover token               | `--popover` solid token                                                                             | Dialog/Sheet content shells                                             |
| Portal floating panels      | `.surface-portal` → white / zinc-950                                                                | Select, Combobox, Popover, DropdownMenu, SearchableSelect, ItemCombobox |
| Overlay                     | Base UI overlay primitives (Stage 03)                                                               | Modals / sheets                                                         |

Do not apply frost globally.
