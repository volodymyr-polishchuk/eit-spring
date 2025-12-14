import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Subject } from '../../../shared/models/subject';

import { MatCheckbox } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { MiniButtonComponent } from '../../../shared/mini-button/mini-button.component';

@Component({
  selector: 'app-search-fields',
  templateUrl: './search-fields.component.html',
  styleUrls: ['./search-fields.component.css'],
  standalone: true,
  imports: [
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,     // ✅ provides matNativeControl (input + select)
    MatCheckboxModule,
    MatButtonModule,
    MiniButtonComponent
  ]
})
export class SearchFieldsComponent {
  @Input() subjects: Subject[] = [];
  @Output() search = new EventEmitter<{ subjectKey: string; group: string; fromDate: string; toDate: string }>();

  onButtonClick(
    subjectSelect: HTMLSelectElement,
    groupCheckbox: MatCheckbox,
    fromDateInput: HTMLInputElement,
    toDateInput: HTMLInputElement
  ) {
    const subjectKey = subjectSelect.value;
    const group = groupCheckbox.checked ? '1' : '0';
    const fromDate = fromDateInput.value;
    const toDate = toDateInput.value;

    this.search.emit({ subjectKey, group, fromDate, toDate });
  }

  todayClick(subjectSelect: HTMLSelectElement, groupCheckbox: MatCheckbox, fromDateInput: HTMLInputElement, toDateInput: HTMLInputElement) {
    subjectSelect.selectedIndex = 0;
    groupCheckbox.checked = false;
    fromDateInput.valueAsNumber = Date.now();
    toDateInput.valueAsNumber = Date.now();
    this.onButtonClick(subjectSelect, groupCheckbox, fromDateInput, toDateInput);
  }

  tomorrowClick(subjectSelect: HTMLSelectElement, groupCheckbox: MatCheckbox, fromDateInput: HTMLInputElement, toDateInput: HTMLInputElement) {
    subjectSelect.selectedIndex = 0;
    groupCheckbox.checked = false;
    const dayAgo = Date.now() - 1000 * 60 * 60 * 24;
    fromDateInput.valueAsNumber = dayAgo;
    toDateInput.valueAsNumber = dayAgo;
    this.onButtonClick(subjectSelect, groupCheckbox, fromDateInput, toDateInput);
  }
}
