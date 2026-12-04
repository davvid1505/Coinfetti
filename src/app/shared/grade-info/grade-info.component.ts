import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTooltip } from '@angular/material/tooltip';
import { Grade } from '../../core/models';
import { gradeDescription, parseGrade } from '../../core/utils';

@Component({
  selector: 'app-grade-info',
  imports: [MatTooltip],
  templateUrl: './grade-info.component.html',
  styleUrl: './grade-info.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GradeInfoComponent {
  grade = input(null, { transform: parseGrade });
  selectable = input(false, { transform: booleanAttribute });
  gradeSelected = output<Grade>();

  private dialog = inject(MatDialog);

  protected tooltip() {
    const grade = this.grade();
    if (!grade) {
      return 'Skala stanów zachowania';
    }
    const info = gradeDescription(grade);
    return `Stan ${info.code} · ${info.short} (${info.intl}). ${info.description}`;
  }

  protected async openScale() {
    const file = await import('../grade-scale-dialog/grade-scale-dialog.component');
    const data = { current: this.grade(), selectable: this.selectable() };
    const ref = this.dialog.open(file.GradeScaleDialogComponent, {
      data: data,
      panelClass: 'cf-dialog',
      ariaLabelledBy: 'cf-grade-scale-title',
      autoFocus: 'first-tabbable',
      restoreFocus: true,
      width: 'calc(100% - 32px)',
      maxWidth: '640px',
    });
    ref.afterClosed().subscribe((grade) => {
      if (grade) {
        this.gradeSelected.emit(grade as Grade);
      }
    });
  }
}
