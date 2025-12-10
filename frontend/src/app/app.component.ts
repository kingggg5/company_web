import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { lastValueFrom } from 'rxjs';

import { CreatePositionComponent } from './create-position/create-position.component';
import { ParentSelectorComponent } from './parent-selector/parent-selector.component';
import { DeleteDialogComponent } from './delete-dialog/delete-dialog.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    DragDropModule, 
    MatButtonModule, 
    MatIconModule, 
    MatDialogModule
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  levels: any[] = [];
  positions: any[] = [];
  API_URL = 'http://localhost:3000/api'; 

  constructor(
    private http: HttpClient, 
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef 
  ) {}

  ngOnInit() {
    this.loadPositions();
    this.loadOrgChart();
  }

  trackByFn(index: number, item: any) {
    return item.id || item._id || index;
  }

  async loadPositions() {
    try {
      const data = await lastValueFrom(this.http.get<any[]>(`${this.API_URL}/positions`));
      this.positions = [...data];
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading positions:', error);
    }
  }

  loadOrgChart() {
    this.http.get<any[]>(`${this.API_URL}/org-chart`).subscribe({
      next: (data) => {
        this.levels = data && data.length ? data : [{ nodes: [] }];
        this.cdr.detectChanges();
      },
      error: () => {
        this.levels = [{ nodes: [] }];
        this.cdr.detectChanges();
      }
    });
  }

  addLevel() {
    this.levels.push({ nodes: [] });
  }

  async deleteLevel(index: number) {
    const dialogRef = this.dialog.open(DeleteDialogComponent, {
      width: '450px',
      data: { 
        title: `Delete Level ${index + 1}`,
        message: `Are you sure you want to delete Level ${index + 1}? All nodes in this level will be removed.`
      }
    });

    const result = await lastValueFrom(dialogRef.afterClosed());

    if (result) {
      try {
        this.levels.splice(index, 1);
        await lastValueFrom(this.http.post(`${this.API_URL}/org-chart`, { levels: this.levels }));
        this.levels = [...this.levels];
        this.cdr.detectChanges();
      } catch (error) {
        console.error('Error deleting level:', error);
      }
    }
  }

  saveAll() {
    this.http.post(`${this.API_URL}/org-chart`, { levels: this.levels })
      .subscribe(() => alert('Saved Successfully!'));
  }

  async createPosition() {
    const dialogRef = this.dialog.open(CreatePositionComponent, {
      width: '700px',
      maxWidth: '95vw'
    });

    const formResult = await lastValueFrom(dialogRef.afterClosed());

    if (formResult) {
      try {
        await lastValueFrom(this.http.post(`${this.API_URL}/positions`, formResult));
        await this.loadPositions(); 
      } catch (error) {
        alert('Error creating position');
      }
    }
  }

  async editPosition(originalPos: any) {
    const dialogRef = this.dialog.open(CreatePositionComponent, {
      width: '700px',
      maxWidth: '95vw',
      data: originalPos
    });

    const formResult = await lastValueFrom(dialogRef.afterClosed());

    if (formResult) {
      const id = formResult.id || formResult._id;
      try {
        let updatedPos;
        if (id) {
          updatedPos = await lastValueFrom(this.http.put(`${this.API_URL}/positions/${id}`, formResult));
        } else {
          updatedPos = await lastValueFrom(this.http.post(`${this.API_URL}/positions`, formResult));
        }
        await this.loadPositions();
        
        if (updatedPos) {
           this.updateChartNodes(updatedPos);
        }

      } catch (error) {
        alert('Error updating position');
        console.error(error);
      }
    }
  }

  updateChartNodes(updatedPos: any) {
    if (!updatedPos) return;
    const id = updatedPos.id || updatedPos._id;
    let chartChanged = false;

    this.levels.forEach(level => {
      level.nodes.forEach((node: any) => {
        const nodeId = node.data.id || node.data._id;
        if (nodeId === id) {
          node.data = { ...updatedPos };
          chartChanged = true;
        }
      });
    });

    if (chartChanged) {
      this.levels = [...this.levels]; 
      this.cdr.detectChanges();
      this.http.post(`${this.API_URL}/org-chart`, { levels: this.levels }).subscribe();
    }
  }

  async deletePositionMaster(position: any) {
    const dialogRef = this.dialog.open(DeleteDialogComponent, {
      width: '450px',
      data: { 
        title: `Delete ${position.name}`,
        message: `Are you sure you want to delete ${position.name}`
      }
    });

    const result = await lastValueFrom(dialogRef.afterClosed());

    if (result) {
      const id = position.id || position._id;
      if (id) {
        try {
          await lastValueFrom(this.http.delete(`${this.API_URL}/positions/${id}`));
          await this.loadPositions();
        } catch (error) {
          alert('Failed to delete from server');
        }
      } else {
        this.positions = this.positions.filter(p => p !== position);
        this.cdr.detectChanges();
      }
    }
  }

  changeParent(node: any, levelIndex: number) {
    if (levelIndex === 0) return;

    const parents = this.levels[levelIndex - 1].nodes;
    if (parents.length === 0) {
      alert(`Error! No parent node available in Level ${levelIndex}`);
      return;
    }

    this.dialog.open(ParentSelectorComponent, { 
      width: '450px',
      data: { 
        parents: parents,
        childName: node.data.name,
        level: levelIndex + 1
      } 
    }).afterClosed().subscribe(parent => {
      if (parent) {
         node.parentId = parent.tempId;
         this.saveAll();
         this.cdr.detectChanges();
      }
    });
  }

  async deleteNode(node: any, levelIndex: number) {
    const subItemsCount = this.countChildren(node.tempId, levelIndex + 1);

    const dialogRef = this.dialog.open(DeleteDialogComponent, {
      width: '450px',
      data: { 
        title: `Delete ${node.data.name}`,
        message: `Are you sure you want to delete ${node.data.name}`,
        subItemsCount: subItemsCount
      }
    });

    const result = await lastValueFrom(dialogRef.afterClosed());

    if (result) {
      const nodes = this.levels[levelIndex].nodes;
      const idx = nodes.indexOf(node);
      if (idx > -1) {
        nodes.splice(idx, 1);
        this.deleteChildren(node.tempId, levelIndex + 1);
        
        try {
          await lastValueFrom(this.http.post(`${this.API_URL}/org-chart`, { levels: this.levels }));
          this.levels = [...this.levels];
          this.cdr.detectChanges();
        } catch (err) {
          console.error('Error saving after delete node', err);
        }
      }
    }
  }

  deleteChildren(parentId: string, levelIndex: number) {
    if (levelIndex >= this.levels.length) return;
    const nodes = this.levels[levelIndex].nodes;
    for (let i = nodes.length - 1; i >= 0; i--) {
      if (nodes[i].parentId === parentId) {
        const child = nodes[i];
        nodes.splice(i, 1);
        this.deleteChildren(child.tempId, levelIndex + 1);
      }
    }
  }

  countChildren(parentId: string, levelIndex: number): number {
    if (levelIndex >= this.levels.length) return 0;
    let count = 0;
    const nodes = this.levels[levelIndex].nodes;
    for (let node of nodes) {
      if (node.parentId === parentId) {
        count++;
        count += this.countChildren(node.tempId, levelIndex + 1);
      }
    }
    return count;
  }

  getParentName(parentId: string, levelIndex: number) {
    if (levelIndex === 0 || !parentId) return '';
    const parent = this.levels[levelIndex - 1]?.nodes.find((n: any) => n.tempId === parentId);
    return parent ? parent.data.name : 'Unknown';
  }

  drop(event: CdkDragDrop<any[]>, levelIndex: number) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const item = event.previousContainer.data[event.previousIndex];
      const data = item.data || item; 

      if (levelIndex === 0) {
        this.addNode(data, null, levelIndex);
      } else {
        const parents = this.levels[levelIndex - 1].nodes;
        if (parents.length === 0) {
          alert(`Error! No parent node available in Level ${levelIndex}`);
          return;
        }
        
        this.dialog.open(ParentSelectorComponent, { 
          width: '450px',
          data: { 
            parents: parents,
            childName: data.name,
            level: levelIndex + 1
          } 
        }).afterClosed().subscribe(parent => {
          if (parent) {
             this.addNode(data, parent.tempId, levelIndex);
             this.cdr.detectChanges();
          }
        });
      }
    }
  }

  addNode(data: any, parentId: string | null, levelIndex: number) {
    this.levels[levelIndex].nodes.push({
      tempId: Math.random().toString(36).substr(2, 9),
      parentId,
      data
    });
    this.saveAll();
  }

  getNodeColor(index: number): string {
    const colors = ['#5c6bc0', '#ef5350', '#66bb6a', '#ffa726', '#ab47bc', '#26c6da'];
    return colors[index % colors.length];
  }

  getBadgeColor(section: string): string {
    if (!section || typeof section !== 'string') return '#bdbdbd';
    const upperSection = section.toUpperCase();
    if (upperSection.includes('S4')) return '#ce93d8';
    if (upperSection.includes('S10')) return '#81d4fa';
    if (upperSection.includes('S1')) return '#ffcc80';
    
    const code = section.replace(/\D/g, ''); 
    const num = parseInt(code);
    if (!isNaN(num)) {
       const colors = ['#e57373', '#ba68c8', '#64b5f6', '#4db6ac', '#fff176'];
       return colors[num % colors.length];
    }
    return '#bdbdbd'; 
  }
}