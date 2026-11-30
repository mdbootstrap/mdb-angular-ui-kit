import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';
import { MdbTooltipModule } from './index';
import { MdbTooltipDirective } from './tooltip.directive';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('MDB Tooltip', () => {
  describe('after init', () => {
    let fixture: ComponentFixture<TestTooltipComponent>;
    let element: any;
    let component: any;
    let directive: any;

    beforeEach(() => {
      TestBed.configureTestingModule({
        imports: [MdbTooltipModule, NoopAnimationsModule],
        declarations: [TestTooltipComponent],
        teardown: { destroyAfterEach: false },
      });
      fixture = TestBed.createComponent(TestTooltipComponent);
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
        .query(By.directive(MdbTooltipDirective))
        .injector.get(MdbTooltipDirective) as MdbTooltipDirective;

      const onOpen = vi.spyOn(directive, 'show');
      const onClose = vi.spyOn(directive, 'hide');

      const buttonEl = fixture.nativeElement.querySelector('button');

      buttonEl.dispatchEvent(new Event('mouseenter'));
      fixture.detectChanges();

      expect(directive.show).toHaveBeenCalled();

      directive.open = true;
      buttonEl.dispatchEvent(new Event('mouseleave'));
      fixture.detectChanges();

      expect(directive.hide).toHaveBeenCalled();
    });

    it('should set tooltip title', () => {
      vi.useFakeTimers();
      const buttonEl = fixture.nativeElement.querySelector('button');

      buttonEl.dispatchEvent(new Event('mouseenter'));
      vi.runAllTimers();

      fixture.detectChanges();
      const tooltip = document.querySelector('.tooltip-inner');
      expect(tooltip.textContent).toMatch(component.testMdbTooltip);
    });

    it('should expose the tooltip with the tooltip role', () => {
      vi.useFakeTimers();
      const buttonEl = fixture.nativeElement.querySelector('button');

      buttonEl.dispatchEvent(new Event('mouseenter'));
      vi.runAllTimers();
      fixture.detectChanges();

      expect(document.querySelector('mdb-tooltip').getAttribute('role')).toBe('tooltip');
      vi.useRealTimers();
    });

    it('should set placement', () => {
      vi.useFakeTimers();
      const buttonEl = fixture.nativeElement.querySelector('button');

      buttonEl.dispatchEvent(new Event('mouseenter'));
      vi.runAllTimers();

      fixture.detectChanges();
      directive = fixture.debugElement
        .query(By.directive(MdbTooltipDirective))
        .injector.get(MdbTooltipDirective) as MdbTooltipDirective;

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
      expect(overlayContainerEl.querySelector('.tooltip-inner').textContent).toContain(
        component.testMdbTooltip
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
        .query(By.directive(MdbTooltipDirective))
        .injector.get(MdbTooltipDirective);
      directive.delayShow = 500;

      directive.show();
      vi.advanceTimersByTime(450);
      directive.show();
      vi.advanceTimersByTime(50);
      fixture.detectChanges();

      expect(overlayContainerEl.querySelector('.tooltip-inner')).not.toBeNull();
    });

    it('should not show when the host is destroyed before the show delay ends', () => {
      vi.useFakeTimers();
      const overlayContainerEl = TestBed.inject(OverlayContainer).getContainerElement();
      directive = fixture.debugElement
        .query(By.directive(MdbTooltipDirective))
        .injector.get(MdbTooltipDirective);

      directive.show();
      directive.show();
      fixture.destroy();

      expect(() => vi.runAllTimers()).not.toThrow();
      expect(overlayContainerEl.querySelector('.tooltip-inner')).toBeNull();
    });
  });

  describe('onInit', () => {
    it('should open/close tooltip after click', () => {
      let fixture: ComponentFixture<TestTooltipComponent2>;
      let directive: any;
      let component: any;
      let element: any;

      TestBed.configureTestingModule({
        imports: [MdbTooltipModule],
        declarations: [TestTooltipComponent2],
        teardown: { destroyAfterEach: false },
      });
      fixture = TestBed.createComponent(TestTooltipComponent2);
      component = fixture.componentInstance;
      element = fixture.nativeElement;
      fixture.detectChanges();

      directive = fixture.debugElement
        .query(By.directive(MdbTooltipDirective))
        .injector.get(MdbTooltipDirective) as MdbTooltipDirective;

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
  });

  it('should prevent open', () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      imports: [MdbTooltipModule],
      declarations: [TestTooltipComponent3],
      teardown: { destroyAfterEach: false },
    });
    const fixture = TestBed.createComponent(TestTooltipComponent3);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('button').dispatchEvent(new Event('click'));
    vi.runAllTimers();
    fixture.detectChanges();

    const overlayContainer = TestBed.inject(OverlayContainer).getContainerElement();
    expect(overlayContainer.querySelector('mdb-tooltip')).toBeNull();
    vi.useRealTimers();
  });

  describe('inputs changed after init', () => {
    let fixture: ComponentFixture<TestDynamicTooltipComponent>;
    let overlayContainer: HTMLElement;

    beforeEach(() => {
      vi.useFakeTimers();
      TestBed.configureTestingModule({
        imports: [MdbTooltipModule, NoopAnimationsModule],
        declarations: [TestDynamicTooltipComponent],
      });
      fixture = TestBed.createComponent(TestDynamicTooltipComponent);
      overlayContainer = TestBed.inject(OverlayContainer).getContainerElement();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    function hoverButton(): void {
      fixture.nativeElement.querySelector('button').dispatchEvent(new Event('mouseenter'));
      vi.runAllTimers();
      fixture.detectChanges();
    }

    it('should show text that is set after init', () => {
      fixture.detectChanges();

      fixture.componentInstance.text.set('Late text');
      fixture.detectChanges();
      hoverButton();

      expect(overlayContainer.querySelector('.tooltip-inner')?.textContent).toContain('Late text');
    });

    it('should show after being enabled', () => {
      fixture.componentInstance.text.set('Tooltip text');
      fixture.componentInstance.disabled.set(true);
      fixture.detectChanges();

      fixture.componentInstance.disabled.set(false);
      fixture.detectChanges();
      hoverButton();

      expect(overlayContainer.querySelector('.tooltip-inner')?.textContent).toContain(
        'Tooltip text'
      );
    });

    it('should not show after being disabled', () => {
      fixture.componentInstance.text.set('Tooltip text');
      fixture.detectChanges();

      fixture.componentInstance.disabled.set(true);
      fixture.detectChanges();
      hoverButton();

      expect(overlayContainer.querySelector('mdb-tooltip')).toBeNull();
    });
  });

  describe('custom template', () => {
    function createHost<T>(component: new (...args: any[]) => T, setup?: (host: T) => void) {
      TestBed.configureTestingModule({
        imports: [MdbTooltipModule, NoopAnimationsModule],
        declarations: [component],
        teardown: { destroyAfterEach: false },
      });
      const fixture = TestBed.createComponent(component);
      if (setup) {
        setup(fixture.componentInstance);
      }
      fixture.detectChanges();
      return fixture;
    }

    async function hover(fixture: ComponentFixture<unknown>): Promise<void> {
      fixture.nativeElement.querySelector('button').dispatchEvent(new Event('mouseenter'));
      await vi.runAllTimersAsync();
      fixture.detectChanges();
    }

    async function leave(fixture: ComponentFixture<unknown>): Promise<void> {
      fixture.nativeElement.querySelector('button').dispatchEvent(new Event('mouseleave'));
      await vi.runAllTimersAsync();
      fixture.detectChanges();
    }

    function tooltipInners(): NodeListOf<HTMLElement> {
      return document.querySelectorAll('.tooltip-inner');
    }

    function lastTooltipInner(): HTMLElement | null {
      const inners = tooltipInners();
      return inners.length ? inners.item(inners.length - 1) : null;
    }

    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
      document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());
    });

    it('should render the template inside .tooltip-inner on hover', async () => {
      const fixture = createHost(TestTooltipTemplateComponent);
      await hover(fixture);

      const inner = lastTooltipInner();
      expect(inner).toBeTruthy();
      expect(inner.querySelector('.tpl-content')).toBeTruthy();
    });

    it('should pass mdbTooltipData to the template as the implicit value', async () => {
      const fixture = createHost(TestTooltipTemplateComponent, (host) => {
        host.data = { $implicit: 'implicit value', label: 'named value' };
      });
      await hover(fixture);

      expect(lastTooltipInner().querySelector('.tpl-implicit').textContent).toBe('implicit value');
    });

    it('should pass mdbTooltipData to the template as named values', async () => {
      const fixture = createHost(TestTooltipTemplateComponent, (host) => {
        host.data = { $implicit: 'implicit value', label: 'named value' };
      });
      await hover(fixture);

      expect(lastTooltipInner().querySelector('.tpl-label').textContent).toBe('named value');
    });

    it('should render exactly one .tooltip-inner with the template when html is on', async () => {
      const fixture = createHost(TestTooltipTemplateComponent, (host) => {
        host.html = true;
      });
      await hover(fixture);

      const inners = tooltipInners();
      expect(inners.length).toBe(1);
      expect(inners.item(0).querySelector('.tpl-content')).toBeTruthy();
    });

    it('should render plain text as text when no template is set', async () => {
      const fixture = createHost(TestTooltipTemplateComponent, (host) => {
        host.useTemplate = false;
        host.text = '<b>Plain</b> text';
      });
      await hover(fixture);

      const inner = lastTooltipInner();
      expect(inner.textContent.trim()).toBe('<b>Plain</b> text');
      expect(inner.querySelector('b')).toBeNull();
    });

    it('should render markup as HTML in html mode when no template is set', async () => {
      const fixture = createHost(TestTooltipTemplateComponent, (host) => {
        host.useTemplate = false;
        host.html = true;
        host.text = '<b>Bold</b> text';
      });
      await hover(fixture);

      const inner = lastTooltipInner();
      expect(inner.querySelector('b').textContent).toBe('Bold');
      expect(inner.textContent).toBe('Bold text');
    });

    it('should not open a template tooltip when the tooltip is disabled', async () => {
      const fixture = createHost(TestTooltipTemplateComponent, (host) => {
        host.disabled = true;
      });
      await hover(fixture);

      expect(fixture.componentInstance.events).toEqual([]);
      expect(tooltipInners().length).toBe(0);
    });

    it('should emit show, shown, hide and hidden in the same order as a text tooltip', async () => {
      const templateFixture = createHost(TestTooltipTemplateComponent);
      await hover(templateFixture);
      await leave(templateFixture);
      const templateEvents = templateFixture.componentInstance.events;

      TestBed.resetTestingModule();
      document.querySelectorAll('.cdk-overlay-container').forEach((el) => el.remove());

      const textFixture = createHost(TestTooltipTemplateComponent, (host) => {
        host.useTemplate = false;
        host.text = 'Text content';
      });
      await hover(textFixture);
      await leave(textFixture);
      const textEvents = textFixture.componentInstance.events;

      expect(templateEvents).toEqual(['show', 'shown', 'hide', 'hidden']);
      expect(templateEvents).toEqual(textEvents);
    });

    it('should close a template tooltip after mouseleave', async () => {
      const fixture = createHost(TestTooltipTemplateComponent);
      await hover(fixture);
      expect(document.querySelector('.tpl-content')).toBeTruthy();

      await leave(fixture);

      expect(fixture.componentInstance.events).toContain('hidden');
      expect(tooltipInners().length).toBe(0);
      expect(document.querySelector('.tpl-content')).toBeNull();
    });

    it('should not duplicate template content when hovered again', async () => {
      const fixture = createHost(TestTooltipTemplateComponent);
      await hover(fixture);
      await leave(fixture);
      await hover(fixture);

      expect(tooltipInners().length).toBe(1);
      expect(document.querySelectorAll('.tpl-content').length).toBe(1);
    });

    it('should render a template from an OnPush host using a pipe and a host field', async () => {
      const fixture = createHost(TestTooltipOnPushTemplateComponent);
      await hover(fixture);

      expect(lastTooltipInner().textContent.trim()).toBe('Room: MAIN HALL');
    });
  });
});

@Component({
  selector: 'mdb-test-tooltip',
  template: ` <button
    [trigger]="testTrigger"
    [mdbTooltip]="testMdbTooltip"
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
class TestTooltipComponent {
  testTrigger = 'hover';
  testMdbTooltip = 'tooltipTitle';
  testPlacement = 'top';
  testDisabled = false;
}

@Component({
  selector: 'mdb-test-tooltip2',
  template: ` <button mdbTooltip="testMdbTooltip" trigger="click">MDB Button</button>`,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
// eslint-disable-next-line @angular-eslint/component-class-suffix
class TestTooltipComponent2 {}

@Component({
  selector: 'mdb-test-tooltip2',
  template: ` <button mdbTooltip="testMdbTooltip" tooltipDisabled="true" trigger="click">
    MDB Button
  </button>`,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
// eslint-disable-next-line @angular-eslint/component-class-suffix
class TestTooltipComponent3 {}

@Component({
  selector: 'mdb-test-dynamic-tooltip',
  template: `<button [mdbTooltip]="text()" [tooltipDisabled]="disabled()">MDB Button</button>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
class TestDynamicTooltipComponent {
  text = signal('');
  disabled = signal(false);
}

@Component({
  selector: 'mdb-test-tooltip-template',
  template: ` <button
      trigger="hover"
      [mdbTooltip]="useTemplate ? tpl : text"
      [mdbTooltipData]="data"
      [html]="html"
      [tooltipDisabled]="disabled"
      (tooltipShow)="events.push('show')"
      (tooltipShown)="events.push('shown')"
      (tooltipHide)="events.push('hide')"
      (tooltipHidden)="events.push('hidden')"
    >
      MDB Button
    </button>
    <ng-template #tpl let-item let-label="label"
      ><span class="tpl-content"
        ><span class="tpl-implicit">{{ item }}</span
        ><span class="tpl-label">{{ label }}</span></span
      ></ng-template
    >`,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestTooltipTemplateComponent {
  text = '';
  useTemplate = true;
  html = false;
  disabled = false;
  data: any = { $implicit: 'implicit', label: 'label' };
  events: string[] = [];
}

@Component({
  selector: 'mdb-test-tooltip-on-push-template',
  template: ` <button trigger="hover" [mdbTooltip]="tpl" [mdbTooltipData]="{ room: room }">
      MDB Button
    </button>
    <ng-template #tpl let-room="room">{{ prefix }}: {{ room | uppercase }}</ng-template>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
class TestTooltipOnPushTemplateComponent {
  prefix = 'Room';
  room = 'main hall';
}
