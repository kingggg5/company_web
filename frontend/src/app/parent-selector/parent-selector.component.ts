import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox'; // [เพิ่ม]
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-parent-selector',
  standalone: true,
  imports: [
    CommonModule, 
    MatDialogModule, 
    MatListModule, 
    MatButtonModule, 
    MatIconModule,
    MatCheckboxModule, // [เพิ่ม]
    FormsModule
  ],
  templateUrl: './parent-selector.component.html',
  styleUrls: ['./parent-selector.component.scss']
})
export class ParentSelectorComponent {
  // สร้างตัวแปรสำหรับ Permissions (Mock data เพื่อแสดงผลตามรูป)
  permissions = {
    approveLeave: false,
    approveExpense: false,
    viewLeave: true,
    viewExpense: true
  };

  constructor(
    public dialogRef: MatDialogRef<ParentSelectorComponent>,
    // รับข้อมูลเพิ่ม: childName (ชื่อลูก), level (ชั้นที่จะเลือก)
    @Inject(MAT_DIALOG_DATA) public data: { parents: any[], childName: string, level: number }
  ) {}

  confirm(selectedList: any) {
    const selected = selectedList.selectedOptions.selected[0]?.value;
    if (selected) this.dialogRef.close(selected);
  }
}