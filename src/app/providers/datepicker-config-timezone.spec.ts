import { Component } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { endOfDay } from 'date-fns';

import { FsDatePickerCalendarComponent } from '../../libs/calendar/components/calendar/calendar.component';
import { DatePreset } from '../../libs/common/enums/date-preset.enum';
import { PickerViewType } from '../../libs/common/enums/picker-view-type.enum';
import { FsDatePickerDialogModel } from '../../libs/dialog/classes/dialog-model';
import { RangePickerRef } from '../classes/range-picker-ref';
import { FsDateCalendarPickerComponent } from '../components/calendar-picker/calendar-picker.component';
import { FsDatePickerPresetChipComponent } from '../components/preset-chip/preset-chip.component';
import { IFsDatePickerConfig } from '../interfaces/datepicker-config.interface';

import { FS_DATEPICKER_CONFIG, FS_DATEPICKER_CONFIG_DEFAULT } from './datepicker-config.provider';


@Component({
  standalone: true,
  imports: [FsDatePickerPresetChipComponent, FsDateCalendarPickerComponent],
  template: `
    <fs-date-picker-preset-chip [from]="from" [to]="to" />
    <fs-date-calendar-picker />`,
})
class HostComponent {
  public from = new Date(2026, 9, 25);
  public to = endOfDay(new Date(2026, 10, 21));
}


/**
 * 01:00 UTC on 1 Dec 2026: still 30 Nov in Toronto and Honolulu, 1 Dec in
 * Auckland. One of these zones differs from the machine's own whatever it is.
 */
const instant = new Date(Date.UTC(2026, 11, 1, 1, 0));

const zones: [string, Date][] = [
  ['America/Toronto', new Date(2026, 10, 30)],
  ['Pacific/Honolulu', new Date(2026, 10, 30)],
  ['Pacific/Auckland', new Date(2026, 11, 1)],
];

describe('FS_DATEPICKER_CONFIG timezone', () => {

  /** Runs `run` at `instant`: zone.js gives fakeAsync the mocked date. */
  function atInstant(run: () => void): () => void {
    return fakeAsync(() => {
      jasmine.clock().mockDate(instant);
      expect(new Date().getTime()).toBe(instant.getTime());
      run();
    });
  }

  function pick(preset: DatePreset, timezone?: string): [Date, Date] {
    const pickerRef = new RangePickerRef(PickerViewType.Date);
    const model = new FsDatePickerDialogModel({
      view: PickerViewType.Date,
      preset: true,
      pickerRef,
      timezone,
    });
    let range: [Date, Date] = null;

    pickerRef.range$.subscribe(({ from, to }) => {
      range = [from, to];
    });

    expect(model.applyPreset(preset)).toBeTrue();

    return range;
  }

  function render(config: IFsDatePickerConfig, from: Date, to: Date): ComponentFixture<HostComponent> {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        { provide: FS_DATEPICKER_CONFIG, useValue: { ...FS_DATEPICKER_CONFIG_DEFAULT, ...config } },
      ],
    });

    const fixture = TestBed.createComponent(HostComponent);

    fixture.componentInstance.from = from;
    fixture.componentInstance.to = to;
    fixture.detectChanges();

    return fixture;
  }

  function chip(fixture: ComponentFixture<HostComponent>): string {
    return fixture.debugElement
      .query(By.directive(FsDatePickerPresetChipComponent)).nativeElement.textContent.trim();
  }

  function calendar(fixture: ComponentFixture<HostComponent>): FsDatePickerCalendarComponent {
    return fixture.debugElement.query(By.directive(FsDatePickerCalendarComponent)).componentInstance;
  }

  zones.forEach(([timezone, today]) => {
    it(`runs This month to today in ${timezone}`, atInstant(() => {
      expect(pick(DatePreset.ThisMonth, timezone))
        .toEqual([new Date(today.getFullYear(), today.getMonth(), 1), endOfDay(today)]);
    }));

    it(`marks today in ${timezone} on the month it opens on`, atInstant(() => {
      const fixture = render({ timezone }, null, null);
      const marked = fixture.nativeElement.querySelectorAll('.tile-content.now');

      expect(calendar(fixture).calendarDate.getMonth()).toBe(today.getMonth());
      expect(marked.length).toBe(1);
      expect(marked[0].textContent.trim()).toBe(String(today.getDate()));
    }));

    it(`names the range that ends today in ${timezone}`, atInstant(() => {
      const [from, to] = pick(DatePreset.Last28Days, timezone);

      expect(chip(render({ timezone }, from, to))).toBe('Last 28 days');
    }));
  });

  it('leaves a range another zone names unnamed', atInstant(() => {
    const [from, to] = pick(DatePreset.Last28Days, 'Pacific/Auckland');

    expect(chip(render({ timezone: 'America/Toronto' }, from, to))).toBe('');
  }));

  it('keeps to the reader\'s own day when no zone is given', atInstant(() => {
    const reader = new Date();
    const [from, to] = pick(DatePreset.Today);

    expect([from, to]).toEqual([new Date(reader.getFullYear(), reader.getMonth(), reader.getDate()), endOfDay(reader)]);
    expect(chip(render({}, from, to))).toBe('Today');
  }));

});
