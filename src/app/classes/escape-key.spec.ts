import { Component } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { provideNoopAnimations } from '@angular/platform-browser/animations';

import { FsDatePickerDialogModule } from '../../libs/dialog/dialog.module';
import { FsDatePickerComponent } from '../components/date-picker/date-picker.component';
import { DateRangePickerFromComponent } from '../components/range-picker/from/date-range-picker-from.component';
import { DateRangePickerToComponent } from '../components/range-picker/to/date-range-picker-to.component';
import { FsRangePickerStoreService } from '../services/range-picker-store.service';


@Component({
  standalone: true,
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    FsDatePickerComponent,
    DateRangePickerFromComponent,
    DateRangePickerToComponent,
  ],
  template: `
    <mat-form-field>
      <input matInput fsDatePicker [(ngModel)]="date" name="date">
    </mat-form-field>
    <mat-form-field>
      <input matInput fsDateRangeFromPicker="range" [(ngModel)]="startDate" name="from">
    </mat-form-field>
    <mat-form-field>
      <input matInput fsDateRangeToPicker="range" [(ngModel)]="endDate" name="to">
    </mat-form-field>
  `,
})
class HostComponent {
  public date: Date | null = null;
  public startDate: Date | null = null;
  public endDate: Date | null = null;
}


// A dialog the field is in closes on the Escape it hears on the document
describe('Escape in a date field', () => {

  let fixture: ComponentFixture<HostComponent>;
  let heard: string[];

  const listener = (event: KeyboardEvent) => heard.push(event.key);

  beforeEach(fakeAsync(() => {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideNoopAnimations(),
        ...FsDatePickerDialogModule.forRoot().providers,
        FsRangePickerStoreService,
      ],
    });

    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    flush();

    heard = [];
    document.addEventListener('keydown', listener);
  }));

  afterEach(() => {
    document.removeEventListener('keydown', listener);
    fixture.destroy();
  });

  function press(input: HTMLInputElement, key: string): void {
    input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    fixture.detectChanges();
    flush();
  }

  function pickerOpen(): boolean {
    return !!document.querySelector('.cdk-overlay-container .cdk-overlay-pane')?.childElementCount;
  }

  ['date', 'range from', 'range to'].forEach((name, index) => {
    it(`closes the open picker and goes no further (${name})`, fakeAsync(() => {
      const input: HTMLInputElement = fixture.nativeElement.querySelectorAll('input')[index];

      input.dispatchEvent(new Event('focus'));
      fixture.detectChanges();
      flush();
      expect(pickerOpen()).toBeTrue();

      press(input, 'Escape');
      expect(pickerOpen()).toBeFalse();
      expect(heard).toEqual([]);

      press(input, 'Escape');
      expect(heard).toEqual(['Escape']);
    }));
  });

});
