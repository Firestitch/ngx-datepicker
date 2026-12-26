import { WeekDays } from '../../libs/common/types/week-days.type';

import { IFsDatePickerPreset } from './datepicker-preset.interface';


export interface IFsDatePickerConfig {
  weekStartsOn?: WeekDays

  /**
   * The zone whose date counts as today; the reader's own when not given. It
   * decides the days the presets run between, the preset the chip names, the
   * day the calendar marks and the month an empty one opens on. It never
   * converts a picked value: a picker's own `timezone` input does that.
   */
  timezone?: string

  /**
   * Show the preset list (Today, Last 7 days, This month, ...) to the left of
   * the calendar. Applies to the date, date time and calendar pickers.
   */
  preset?: boolean

  /**
   * Presets of the host's own, merged into the built-in list of the range
   * pickers: one with a built-in's key replaces it, and the merged list is
   * sorted by the span each one covers, the shortest first. A non-empty list
   * shows the preset list whatever `preset` says.
   */
  presets?: IFsDatePickerPreset[]
}
