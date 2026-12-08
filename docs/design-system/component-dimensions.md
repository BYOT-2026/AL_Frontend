# Component Dimension Standards (Stage 03 prep)

Audited from V8 shared UI. Feature overrides are noted separately — do not treat overrides as new defaults.

| Component           | Shared default                                   | Notes / overrides                |
| ------------------- | ------------------------------------------------ | -------------------------------- |
| Button              | h-8 default; xs h-6; sm h-7; lg h-9; icon size-8 | variants include `saveSubmit`    |
| Input               | h-8; px-2.5; rounded-lg; text-base md:text-sm    |                                  |
| Textarea            | rounded-lg; text-sm                              |                                  |
| Select trigger      | h-8 default; sm h-7                              |                                  |
| Badge               | h-5; rounded-4xl; text-xs                        | StatusBadge overrides colours    |
| Card                | rounded-xl; frosted in light via surfaces        |                                  |
| Tabs list           | h-8 horizontal; p-[3px]                          | light active text forced black   |
| Table               | text-sm; head h-10 px-2; cell p-2; nowrap        | glass shell optional             |
| Calendar            | p-2; cell `--spacing(7)` = 28px                  | DayPicker + Base UI popover      |
| Date picker trigger | sales record: icon h-3.5; formatDate display     | Canonical for Stage 03 extract   |
| Dialog              | frosted light content; max heights vary          | Master create is feature-coupled |
| Sheet / Drawer      | Sheet primitive                                  |                                  |
| List search         | max-w-xs; pl-9; surface-search wrapper           | Canonical frost search           |
| Nav rail            | w-16; gap-6                                      | Stage 03 layout                  |
| Header              | px-6 sm:px-8; gap-6 brand cluster                | Stage 03 layout                  |

No registry components implemented in Stage 02.
