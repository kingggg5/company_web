import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-create-position',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, 
    MatFormFieldModule, MatInputModule, MatSelectModule, 
    MatRadioModule, MatButtonModule, MatIconModule
  ],
  templateUrl: './create-position.component.html',
  styleUrls: ['./create-position.component.scss']
})
export class CreatePositionComponent {
  title = 'Create New Position';
  submitLabel = 'Create';
  submitIcon = 'add';
  isEditMode = false;

  data: any = { 
    name: '',
    nameThai: '',
    nameChinese: '',
    nameVietnam: '',
    section: 'S1', 
    salaryType: 'Normal' 
  };
  
  sections = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10'];

  constructor(
    public dialogRef: MatDialogRef<CreatePositionComponent>,
    @Inject(MAT_DIALOG_DATA) public incomingData: any
  ) {
    if (incomingData) {
      this.isEditMode = true;
      this.title = 'Edit Position';
      this.submitLabel = 'Update';
      this.submitIcon = 'edit';
      this.data = { ...incomingData };
    }
  }

  onSave() {
    if (this.data.name && this.data.name.trim() !== '') {
      this.dialogRef.close(this.data);
    }
  }
}