import { ComponentFixture, inject, TestBed } from '@angular/core/testing';
import { OverlayContainer } from '@angular/cdk/overlay';

import { MdbModalModule } from './modal.module';
import { MdbModalService } from './modal.service';
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  NgModule,
} from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

@Component({
  template: `
    <div class="modal-header">
      <h5 class="modal-title" id="exampleModalLabel">Modal title</h5>
      <button type="button" class="btn-close" aria-label="Close" (click)="close()"></button>
    </div>
    <div class="modal-body">
      @if (mainView) {
      <div id="main-view">
        <button id="main-view-toggler" class="btn btn-primary" (click)="setView(false)"></button>
        <p>main view</p>
      </div>
      } @if (!mainView) {
      <div id="not-main-view">
        <button id="not-main-view-toggler" class="btn btn-primary" (click)="setView(true)"></button>
        <p>not main view</p>
      </div>
      }
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" (click)="close()">Close</button>
      <button type="button" class="btn btn-primary">Save changes</button>
    </div>
  `,
  providers: [MdbModalService],
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class BasicModalComponent {
  constructor(public modal: MdbModalService, public changeDetectorRef: ChangeDetectorRef) {}

  mainView = true;

  setView(isMain) {
    this.mainView = isMain;
  }
}

@NgModule({
  declarations: [BasicModalComponent],
  imports: [BrowserModule],
})
class TestModalModule {}

describe('MDB Modal', () => {
  let modal: MdbModalService;
  let overlayContainer: OverlayContainer;
  let overlayContainerElement: HTMLElement;
  let fixture: ComponentFixture<BasicModalComponent>;

  beforeEach(async () => {
    const module = TestBed.configureTestingModule({
      imports: [MdbModalModule, TestModalModule],
      teardown: { destroyAfterEach: false },
    });

    TestBed.compileComponents();
    fixture = module.createComponent(BasicModalComponent);
  });

  beforeEach(inject(
    [MdbModalService, OverlayContainer],
    (mdbModal: MdbModalService, oc: OverlayContainer) => {
      modal = mdbModal;
      overlayContainer = oc;
      overlayContainerElement = oc.getContainerElement();
    }
  ));

  afterEach(() => {
    overlayContainer.ngOnDestroy();
  });

  it('should open a modal with a  specified component', () => {
    modal.open(BasicModalComponent);

    expect(overlayContainerElement.textContent).toContain('Modal title');

    const modalContainer = overlayContainerElement.querySelector('mdb-modal-container');
    expect(modalContainer).not.toBe(null);
  });

  it('should expose the modal as a modal dialog', () => {
    modal.open(BasicModalComponent);

    const modalContainer = overlayContainerElement.querySelector('mdb-modal-container');
    expect(modalContainer.getAttribute('role')).toBe('dialog');
    expect(modalContainer.getAttribute('aria-modal')).toBe('true');
  });

  it('should correctly add container classes', async () => {
    modal.open(BasicModalComponent, {
      containerClass: 'top',
    });

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 350));

    const modalContainer = overlayContainerElement.querySelector('mdb-modal-container');
    expect(modalContainer.classList.contains('top')).toBe(true);
  });

  it('should correctly add modal classes', async () => {
    modal.open(BasicModalComponent, {
      modalClass: 'modal-top-right',
    });

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 350));

    const modalContainer = overlayContainerElement.querySelector('mdb-modal-container');
    const modalDialog = modalContainer.querySelector('.modal-dialog');
    expect(modalDialog.classList.contains('modal-top-right')).toBe(true);
  });

  it('should close the modal on backdrop click', async () => {
    modal.open(BasicModalComponent);

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 350));

    let modalContainer = overlayContainerElement.querySelector(
      'mdb-modal-container'
    ) as HTMLElement;
    expect(modalContainer).not.toBe(null);

    const event = new MouseEvent('mousedown', { clientX: 0, clientY: 0 });
    modalContainer.dispatchEvent(event);

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 700));

    modalContainer = overlayContainerElement.querySelector('mdb-modal-container') as HTMLElement;

    expect(modalContainer).toBe(null);
  });

  it('should not close the modal on mousedown inside modal, move mouse outside modal and mouseup', async () => {
    modal.open(BasicModalComponent);

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 350));

    let modalContainer = overlayContainerElement.querySelector(
      'mdb-modal-container'
    ) as HTMLElement;
    let modalContent = overlayContainerElement.querySelector('.modal-content') as HTMLElement;

    expect(modalContainer).not.toBe(null);
    expect(modalContent).not.toBe(null);

    const mousedownEvent = new MouseEvent('mousedown', { clientX: 0, clientY: 0 });
    const mouseupEvent = new MouseEvent('mouseup', { clientX: 0, clientY: 0 });

    modalContent.dispatchEvent(mousedownEvent);
    modalContainer.dispatchEvent(mouseupEvent);

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 700));

    modalContainer = overlayContainerElement.querySelector('mdb-modal-container') as HTMLElement;
    modalContent = overlayContainerElement.querySelector('.modal-content') as HTMLElement;

    expect(modalContent).not.toBe(null);
    expect(modalContainer).not.toBe(null);
  });

  it('should not close the modal on backdrop click if ignoreBackdropClick is set to true', async () => {
    modal.open(BasicModalComponent, {
      ignoreBackdropClick: true,
    });

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 350));

    let modalContainer = overlayContainerElement.querySelector('mdb-modal-container');
    expect(modalContainer).not.toBe(null);

    const event = new MouseEvent('mousedown');
    modalContainer.dispatchEvent(event);

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 700));

    modalContainer = overlayContainerElement.querySelector('mdb-modal-container');

    expect(modalContainer).not.toBe(null);
  });

  it('should close on escape press if keyboard option is true', async () => {
    modal.open(BasicModalComponent, {
      keyboard: true,
    });

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 350));

    let modalContainer = overlayContainerElement.querySelector('mdb-modal-container');
    expect(modalContainer).not.toBe(null);

    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    modalContainer.dispatchEvent(event);

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 700));

    modalContainer = overlayContainerElement.querySelector('mdb-modal-container');

    expect(modalContainer).toBe(null);
  });

  it('should not close on escape press if keyboard option is false', async () => {
    modal.open(BasicModalComponent, {
      keyboard: false,
    });

    let modalContainer = overlayContainerElement.querySelector('mdb-modal-container');
    expect(modalContainer).not.toBe(null);

    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    modalContainer.dispatchEvent(event);

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 700));

    modalContainer = overlayContainerElement.querySelector('mdb-modal-container');

    expect(modalContainer).not.toBe(null);
  });

  it('should not close when click on btn inside modal', async () => {
    const modalRef = modal.open(BasicModalComponent);
    const getModalElement = (container: Element, id: string) =>
      Array.from(container.getElementsByTagName('*')).find((element) => element.id === id) ?? null;

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 700));
    const applicationRef = TestBed.inject(ApplicationRef);
    applicationRef.tick();
    await applicationRef.whenStable();
    modalRef.component.changeDetectorRef.detectChanges();

    let modalContainer = overlayContainerElement.querySelector('mdb-modal-container');
    let mainView = getModalElement(modalContainer, 'main-view');
    let notMainView = getModalElement(modalContainer, 'not-main-view');
    let mainViewToggler = getModalElement(modalContainer, 'main-view-toggler') as HTMLElement;
    let notMainViewToggler = getModalElement(modalContainer, 'not-main-view-toggler');

    expect(modalContainer).not.toBe(null);
    expect(mainView).not.toBe(null);
    expect(notMainView).toBe(null);
    expect(mainViewToggler).not.toBe(null);
    expect(notMainViewToggler).toBe(null);

    mainViewToggler.click();

    fixture.detectChanges();
    modalRef.component.changeDetectorRef.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 700));

    modalContainer = overlayContainerElement.querySelector('mdb-modal-container');
    mainView = getModalElement(modalContainer, 'main-view');
    notMainView = getModalElement(modalContainer, 'not-main-view');
    mainViewToggler = getModalElement(modalContainer, 'main-view-toggler') as HTMLElement;
    notMainViewToggler = getModalElement(modalContainer, 'not-main-view-toggler');

    expect(modalContainer).not.toBe(null);
    expect(mainView).toBe(null);
    expect(notMainView).not.toBe(null);
    expect(mainViewToggler).toBe(null);
    expect(notMainViewToggler).not.toBe(null);
  });
});

describe('MDB Non-invasive Modal', () => {
  let modal: MdbModalService;
  let overlayContainer: OverlayContainer;
  let overlayContainerElement: HTMLElement;
  let fixture: ComponentFixture<BasicModalComponent>;

  beforeEach(async () => {
    const module = TestBed.configureTestingModule({
      imports: [MdbModalModule, TestModalModule],
      teardown: { destroyAfterEach: false },
    });

    TestBed.compileComponents();
    fixture = module.createComponent(BasicModalComponent);
  });

  beforeEach(inject(
    [MdbModalService, OverlayContainer],
    (mdbModal: MdbModalService, oc: OverlayContainer) => {
      modal = mdbModal;
      overlayContainer = oc;
      overlayContainerElement = oc.getContainerElement();
    }
  ));

  afterEach(() => {
    overlayContainer.ngOnDestroy();
  });

  it('should expose the modal as a dialog that does not block the page', () => {
    modal.open(BasicModalComponent, {
      nonInvasive: true,
    });

    const modalContainer = overlayContainerElement.querySelector('mdb-modal-container');
    expect(modalContainer.getAttribute('role')).toBe('dialog');
    expect(modalContainer.hasAttribute('aria-modal')).toBe(false);
  });

  it('should add non-invasive class', async () => {
    modal.open(BasicModalComponent, {
      nonInvasive: true,
    });

    fixture.detectChanges();
    await fixture.whenStable();

    fixture.detectChanges();
    // Wait for NON_INVASIVE_TRANSITION (450ms) + buffer
    await new Promise((resolve) => setTimeout(resolve, 550));

    const body = document.body;
    const modalContainer = overlayContainerElement.querySelector('mdb-modal-container');
    expect(body.classList.contains('modal-non-invasive-open')).toBe(true);
    expect(modalContainer.classList.contains('modal-non-invasive-show')).toBe(true);
  });

  it('should not apply padding-right style to document body', async () => {
    modal.open(BasicModalComponent, {
      nonInvasive: true,
    });

    fixture.detectChanges();
    await fixture.whenStable();

    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 350));

    const body = document.body;
    expect(body.style.paddingRight).toBe('0px');
  });
});
