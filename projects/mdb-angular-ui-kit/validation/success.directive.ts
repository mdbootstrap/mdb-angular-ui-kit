import { Input, HostBinding, Component, ChangeDetectionStrategy } from '@angular/core';

let defaultIdNumber = 0;

@Component({
  selector: 'mdb-success',
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
// eslint-disable-next-line @angular-eslint/component-class-suffix
export class MdbSuccessDirective {
  @Input() id = `mdb-success-${defaultIdNumber++}`;

  @HostBinding('class.success-message') successMsg = true;
  @HostBinding('attr.id')
  get messageId(): string {
    return this.id;
  }
}
