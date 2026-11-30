import { Input, HostBinding, Component, ChangeDetectionStrategy } from '@angular/core';

let defaultIdNumber = 0;

@Component({
  selector: 'mdb-error',
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
// eslint-disable-next-line @angular-eslint/component-class-suffix
export class MdbErrorDirective {
  @Input() id = `mdb-error-${defaultIdNumber++}`;

  @HostBinding('class.error-message') errorMsg = true;
  @HostBinding('attr.id')
  get messageId(): string {
    return this.id;
  }
}
