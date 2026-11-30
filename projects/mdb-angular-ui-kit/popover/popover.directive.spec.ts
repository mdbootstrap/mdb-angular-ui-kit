import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplicationRef, Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';
import { MdbPopoverModule } from './index';
import { MdbPopoverDirective } from './popover.directive';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('MDB Popover', () => {
  describe('after init', () => {
    let fixture: ComponentFixture<TestPopoverComponent>;
    let element: any;
    let component: any;
    let directive: any;

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [MdbPopoverModule, NoopAnimationsModule],
        declarations: [TestPopoverComponent],
        teardown: { destroyAfterEach: false },
      });
      fixture = TestBed.createComponent(TestPopoverComponent);
      component = fixture.componentInstance;
      element = fixture.nativeElement;
      fixture.detectChanges();
    });

    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should open tooltip after mouseenter and close after mouseout', () => {
      fixture.detectChanges();

      directive = fixture.debugElement
        .query(By.directive(MdbPopoverDirective))
        .injector.get(MdbPopoverDirective) as MdbPopoverDirective;

      const onOpen = vi.spyOn(directive, 'show');
      const onClose = vi.spyOn(directive, 'hide');

      const buttonEl = element.querySelector('button');

      buttonEl.dispatchEvent(new Event('mouseenter'));
      fixture.detectChanges();

      expect(directive.show).toHaveBeenCalled();

      directive._open = true;
      buttonEl.dispatchEvent(new Event('mouseleave'));
      fixture.detectChanges();

      expect(directive.hide).toHaveBeenCalled();
    });

    it('should set popover header and title', () => {
      vi.useFakeTimers();
      const buttonEl = fixture.nativeElement.querySelector('button');

      buttonEl.dispatchEvent(new Event('mouseenter'));
      vi.runAllTimers();

      fixture.detectChanges();
      const popoverContent = document.querySelector('.popover-body').textContent;
      const popoverTitle = document.querySelector('.popover-header').textContent;

      expect(popoverContent).toMatch(component.testMdbPopover);
      expect(popoverTitle).toMatch(component.testMdbPopoverTitle);
    });

    it('should set placement', () => {
      vi.useFakeTimers();
      const buttonEl = fixture.nativeElement.querySelector('button');

      buttonEl.dispatchEvent(new Event('mouseenter'));
      vi.runAllTimers();

      fixture.detectChanges();
      directive = fixture.debugElement
        .query(By.directive(MdbPopoverDirective))
        .injector.get(MdbPopoverDirective) as MdbPopoverDirective;

      const placement = directive._overlayRef._config.positionStrategy._lastPosition.originY;
      expect(placement).toMatch('top');
    });

    it('should keep a single overlay pane across repeated show and hide', () => {
      vi.useFakeTimers();
      const overlayContainerEl = TestBed.inject(OverlayContainer).getContainerElement();
      const buttonEl = element.querySelector('button');

      for (let i = 0; i < 3; i++) {
        buttonEl.dispatchEvent(new Event('mouseenter'));
        vi.runAllTimers();
        buttonEl.dispatchEvent(new Event('mouseleave'));
        vi.runAllTimers();
        buttonEl.dispatchEvent(new Event('mouseenter'));
        buttonEl.dispatchEvent(new Event('mouseleave'));
        vi.runAllTimers();
      }
      buttonEl.dispatchEvent(new Event('mouseenter'));
      vi.runAllTimers();
      fixture.detectChanges();

      expect(overlayContainerEl.querySelectorAll('.cdk-overlay-pane').length).toBe(1);
      expect(overlayContainerEl.querySelector('.popover-body').textContent).toContain(
        component.testMdbPopover
      );
    });

    it('should remove its overlay when the host is destroyed', () => {
      vi.useFakeTimers();
      const overlayContainerEl = TestBed.inject(OverlayContainer).getContainerElement();
      const buttonEl = element.querySelector('button');

      buttonEl.dispatchEvent(new Event('mouseenter'));
      vi.runAllTimers();
      fixture.destroy();
      vi.runAllTimers();

      expect(overlayContainerEl.querySelector('.cdk-overlay-pane')).toBeNull();
    });

    it('should keep the original show delay when show is requested again while pending', () => {
      vi.useFakeTimers();
      const overlayContainerEl = TestBed.inject(OverlayContainer).getContainerElement();
      directive = fixture.debugElement
        .query(By.directive(MdbPopoverDirective))
        .injector.get(MdbPopoverDirective);
      directive.delayShow = 500;

      directive.show();
      vi.advanceTimersByTime(450);
      directive.show();
      vi.advanceTimersByTime(50);
      fixture.detectChanges();

      expect(overlayContainerEl.querySelector('.popover-body')).not.toBeNull();
    });

    it('should not show when the host is destroyed before the show delay ends', () => {
      vi.useFakeTimers();
      const overlayContainerEl = TestBed.inject(OverlayContainer).getContainerElement();
      directive = fixture.debugElement
        .query(By.directive(MdbPopoverDirective))
        .injector.get(MdbPopoverDirective);

      directive.show();
      directive.show();
      fixture.destroy();

      expect(() => vi.runAllTimers()).not.toThrow();
      expect(overlayContainerEl.querySelector('.popover-body')).toBeNull();
    });
  });

  describe('onInit', () => {
    it('should open/close tooltip after click', () => {
      let fixture: ComponentFixture<TestPopoverComponent2>;
      let directive: any;
      let component: any;
      let element: any;

      TestBed.configureTestingModule({
        imports: [MdbPopoverModule, NoopAnimationsModule],
        declarations: [TestPopoverComponent2],
        teardown: { destroyAfterEach: false },
      });
      fixture = TestBed.createComponent(TestPopoverComponent2);
      component = fixture.componentInstance;
      element = fixture.nativeElement;
      fixture.detectChanges();

      directive = fixture.debugElement
        .query(By.directive(MdbPopoverDirective))
        .injector.get(MdbPopoverDirective) as MdbPopoverDirective;

      const onOpen = vi.spyOn(directive, 'show');
      const onClose = vi.spyOn(directive, 'hide');

      const buttonEl = fixture.nativeElement.querySelector('button');

      buttonEl.dispatchEvent(new Event('click'));
      fixture.detectChanges();

      expect(directive.show).toHaveBeenCalled();

      directive._open = true;
      buttonEl.dispatchEvent(new Event('click'));
      fixture.detectChanges();

      expect(directive.hide).toHaveBeenCalled();
    });

    it('should prevent open', () => {
      vi.useFakeTimers();
      TestBed.configureTestingModule({
        imports: [MdbPopoverModule, NoopAnimationsModule],
        declarations: [TestPopoverComponent3],
        teardown: { destroyAfterEach: false },
      });
      const fixture = TestBed.createComponent(TestPopoverComponent3);
      fixture.detectChanges();

      fixture.nativeElement.querySelector('button').dispatchEvent(new Event('click'));
      vi.runAllTimers();
      fixture.detectChanges();

      const overlayContainer = TestBed.inject(OverlayContainer).getContainerElement();
      expect(overlayContainer.querySelector('mdb-popover')).toBeNull();
      vi.useRealTimers();
    });
  });

  describe('inputs changed after init', () => {
    let fixture: ComponentFixture<TestDynamicPopoverComponent>;
    let overlayContainer: HTMLElement;

    beforeEach(() => {
      vi.useFakeTimers();
      TestBed.configureTestingModule({
        imports: [MdbPopoverModule, NoopAnimationsModule],
        declarations: [TestDynamicPopoverComponent],
      });
      fixture = TestBed.createComponent(TestDynamicPopoverComponent);
      overlayContainer = TestBed.inject(OverlayContainer).getContainerElement();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    function clickButton(): void {
      fixture.nativeElement.querySelector('button').click();
      vi.runAllTimers();
      fixture.detectChanges();
    }

    it('should show content that is set after init', () => {
      fixture.detectChanges();

      fixture.componentInstance.content.set('Late content');
      fixture.detectChanges();
      clickButton();

      expect(overlayContainer.querySelector('.popover-body')?.textContent).toContain(
        'Late content'
      );
    });

    it('should show after being enabled', () => {
      fixture.componentInstance.content.set('Popover content');
      fixture.componentInstance.disabled.set(true);
      fixture.detectChanges();

      fixture.componentInstance.disabled.set(false);
      fixture.detectChanges();
      clickButton();

      expect(overlayContainer.querySelector('.popover-body')?.textContent).toContain(
        'Popover content'
      );
    });

    it('should not show after being disabled', () => {
      fixture.componentInstance.content.set('Popover content');
      fixture.detectChanges();

      fixture.componentInstance.disabled.set(true);
      fixture.detectChanges();
      clickButton();

      expect(overlayContainer.querySelector('mdb-popover')).toBeNull();
    });
  });

  describe('custom template', () => {
    let fixture: ComponentFixture<TestPopoverComponent4>;
    let element: any;
    let component: any;

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [MdbPopoverModule, NoopAnimationsModule],
        declarations: [TestPopoverComponent4],
        teardown: { destroyAfterEach: false },
      });
      fixture = TestBed.createComponent(TestPopoverComponent4);
      component = fixture.componentInstance;
      element = fixture.nativeElement;
      fixture.detectChanges();
    });

    it('should set custom content with context data', async () => {
      vi.useFakeTimers();
      const buttonEl = element.querySelector('button');
      buttonEl.click();
      fixture.detectChanges();
      // Allow setTimeout in show() to execute
      await vi.runAllTimersAsync();
      fixture.detectChanges();
      const applicationRef = TestBed.inject(ApplicationRef);
      applicationRef.tick();
      await applicationRef.whenStable();
      const popoverBodies = document.querySelectorAll('.popover-body');
      const popoverBody = popoverBodies.item(popoverBodies.length - 1);
      expect(popoverBody.textContent).toBe('Current user: John Doe');
      vi.useRealTimers();
    });
  });
});

@Component({
  selector: 'mdb-test-tooltip',
  template: ` <button
    [trigger]="testTrigger"
    [mdbPopover]="testMdbPopover"
    [mdbPopoverTitle]="testMdbPopoverTitle"
    [placement]="testPlacement"
    [disabled]="testDisabled"
  >
    MDB Button
  </button>`,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
// eslint-disable-next-line @angular-eslint/component-class-suffix
class TestPopoverComponent {
  testTrigger = 'hover';
  testMdbPopover = 'popoverTitle';
  testMdbPopoverTitle = 'popoverTitle';
  testPlacement = 'top';
  testDisabled = false;
}

@Component({
  selector: 'mdb-test-popover2',
  template: ` <button mdbPopover="testMdbPopover" trigger="click">MDB Button</button>`,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
// eslint-disable-next-line @angular-eslint/component-class-suffix
class TestPopoverComponent2 {}

@Component({
  selector: 'mdb-test-popover2',
  template: ` <button mdbPopover="testMdbPopover" popoverDisabled="true" trigger="click">
    MDB Button
  </button>`,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
// eslint-disable-next-line @angular-eslint/component-class-suffix
class TestPopoverComponent3 {}

@Component({
  selector: 'mdb-test-popover4',
  template: `<button
      type="button"
      class="btn btn-lg btn-danger"
      [mdbPopover]="template"
      mdbPopoverTitle="Popover custom template"
      [mdbPopoverData]="{ person: { name: 'John', surname: 'Doe' } }"
    >
      Click to toggle popover
    </button>
    <ng-template #template let-person="person"
      >Current user: {{ person.name }} {{ person.surname }}</ng-template
    >`,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
// eslint-disable-next-line @angular-eslint/component-class-suffix
class TestPopoverComponent4 {}

@Component({
  selector: 'mdb-test-dynamic-popover',
  template: `<button [mdbPopover]="content()" [popoverDisabled]="disabled()">MDB Button</button>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
class TestDynamicPopoverComponent {
  content = signal('');
  disabled = signal(false);
}
