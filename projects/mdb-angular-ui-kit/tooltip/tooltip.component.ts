import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  HostBinding,
  Input,
  TemplateRef,
} from '@angular/core';
import { trigger, style, animate, transition, state, AnimationEvent } from '@angular/animations';
import { Subject } from 'rxjs';
@Component({
  selector: 'mdb-tooltip',
  templateUrl: 'tooltip.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('fade', [
      state('visible', style({ opacity: 1 })),
      state('hidden', style({ opacity: 0 })),
      transition('visible => hidden', animate('150ms linear')),
      transition(':enter', animate('150ms linear')),
    ]),
  ],
  standalone: false,
})
export class MdbTooltipComponent {
  @Input() title: string | TemplateRef<any>;
  @Input() html: boolean;
  @Input() context: any;
  @Input() animation: boolean;

  @HostBinding('class.tooltip') tooltip = true;
  @HostBinding('attr.role') role = 'tooltip';

  get isTemplate(): boolean {
    return this.title instanceof TemplateRef;
  }

  readonly _hidden: Subject<void> = new Subject();

  animationState = 'hidden';

  constructor(private _cdRef: ChangeDetectorRef) {}

  markForCheck(): void {
    this._cdRef.markForCheck();
  }

  detectChanges(): void {
    this._cdRef.detectChanges();
  }

  onAnimationEnd(event: AnimationEvent): void {
    if (event.toState === 'hidden') {
      this._hidden.next();
    }
  }
}
