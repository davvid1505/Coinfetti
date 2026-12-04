import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AdminPanelComponent } from './admin-panel/admin-panel.component';

@Component({
  selector: 'app-admin',
  imports: [AdminPanelComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminComponent {}
