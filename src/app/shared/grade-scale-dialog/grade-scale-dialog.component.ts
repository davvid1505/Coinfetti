import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Grade } from '../../core/models';
import { GRADE_SCALE } from '../../core/constants';

export interface GradeScaleDialogData {
  current: Grade | null;
  selectable: boolean;
}

@Component({
  selector: 'app-grade-scale-dialog',
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  templateUrl: './grade-scale-dialog.component.html',
  styleUrl: './grade-scale-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GradeScaleDialogComponent {
  protected data = inject<GradeScaleDialogData>(MAT_DIALOG_DATA);
  private dialogRef = inject<MatDialogRef<GradeScaleDialogComponent, Grade>>(MatDialogRef);
  protected grades = GRADE_SCALE;

  protected pick(grade: Grade): void {
    this.dialogRef.close(grade);
  }
}
