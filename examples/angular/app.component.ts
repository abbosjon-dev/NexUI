// Angular 17+ (standalone). angular.json → "styles": ["node_modules/nexui/dist/css/nexui.min.css"]
import { Component, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { init, Modal, toast } from 'nexui';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <main class="nx-container nx-py-8 nx-cluster">
      <button class="nx-btn nx-btn-primary" (click)="save()">Toast</button>
      <button class="nx-btn nx-btn-outline" (click)="open()">Modal</button>
    </main>
    <div #modal class="nx-modal" aria-hidden="true">
      <div class="nx-modal-content">
        <div class="nx-modal-header"><h3 class="nx-modal-title">Angular</h3><button class="nx-close" data-nx-dismiss="modal">×</button></div>
        <div class="nx-modal-body">NexUI + Angular</div>
      </div>
    </div>`,
})
export class AppComponent implements AfterViewInit {
  @ViewChild('modal') modal!: ElementRef<HTMLElement>;
  ngAfterViewInit() { init({ locale: 'uz' }); }
  save() { toast.success('Saqlandi!'); }
  open() { Modal.open(this.modal.nativeElement); }
}
