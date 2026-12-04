import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ListingFormPanelComponent } from './listing-form-panel/listing-form-panel.component';

@Component({
  selector: 'app-listing-form',
  imports: [ListingFormPanelComponent],
  templateUrl: './listing-form.component.html',
  styleUrl: './listing-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListingFormComponent {}
