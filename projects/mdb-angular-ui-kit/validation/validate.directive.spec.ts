import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MdbFormsModule } from 'mdb-angular-ui-kit/forms';
import { MdbValidationModule } from './validation.module';

const template = `
  <input class="input" mdbValidate [validateSuccess]="success" [validateError]="error"/>
`;

@Component({
  selector: 'mdb-collapse-test',
  template,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestValidateComponent {
  success = true;
  error = true;
}

describe('MDB Collapse', () => {
  let fixture: ComponentFixture<TestValidateComponent>;
  let element: any;
  let component: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TestValidateComponent],
      imports: [MdbValidationModule],
      teardown: { destroyAfterEach: false },
    });
    fixture = TestBed.createComponent(TestValidateComponent);
    fixture.detectChanges();
    component = fixture.componentInstance;
    element = fixture.nativeElement;
  });

  it('should add validation classes', () => {
    const input = fixture.nativeElement.querySelector('.input');
    expect(input.classList.contains('validate-success')).toBe(true);
    expect(input.classList.contains('validate-error')).toBe(true);
  });

  it('should only add validate-success class if validateError is set to false', () => {
    component.success = true;
    component.error = false;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('.input');

    expect(input.classList.contains('validate-success')).toBe(true);
    expect(input.classList.contains('validate-error')).toBe(false);
  });

  it('should only add validate-error class if validateSuccess is set to false', () => {
    component.success = false;
    component.error = true;
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('.input');

    expect(input.classList.contains('validate-success')).toBe(false);
    expect(input.classList.contains('validate-error')).toBe(true);
  });
});

@Component({
  template: `
    <mdb-form-control>
      <input
        mdbInput
        id="name"
        type="text"
        class="form-control"
        [attr.aria-describedby]="showError ? 'name-hint name-error' : 'name-hint'"
        [attr.aria-invalid]="showError"
      />
      <label mdbLabel class="form-label" for="name">Name</label>
      @if (showError) {
      <mdb-error id="name-error">Name is required</mdb-error>
      } @if (showSuccess) {
      <mdb-success [id]="successId">Looks good!</mdb-success>
      }
    </mdb-form-control>
    <span id="name-hint">Your full name</span>
  `,
  // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection -- Preserve Angular 21 behavior.
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestValidationMessagesComponent {
  showError = false;
  showSuccess = false;
  successId = 'name-success';
}

describe('MDB validation messages', () => {
  let fixture: ComponentFixture<TestValidationMessagesComponent>;

  function describedByTexts(field: HTMLElement): string[] {
    return field
      .getAttribute('aria-describedby')
      .split(' ')
      .map((id) => fixture.nativeElement.querySelector(`#${id}`)?.textContent.trim());
  }

  function update(changes: Partial<TestValidationMessagesComponent>): void {
    Object.assign(fixture.componentInstance, changes);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TestValidationMessagesComponent],
      imports: [MdbValidationModule, MdbFormsModule],
      teardown: { destroyAfterEach: false },
    });
    fixture = TestBed.createComponent(TestValidationMessagesComponent);
    fixture.detectChanges();
  });

  it('should keep the ARIA attributes the user sets on the field while the error is shown and hidden', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    update({ showError: true });

    expect(describedByTexts(input)).toEqual(['Your full name', 'Name is required']);
    expect(input.getAttribute('aria-invalid')).toBe('true');

    update({ showError: false });

    expect(describedByTexts(input)).toEqual(['Your full name']);
    expect(input.getAttribute('aria-invalid')).toBe('false');
  });

  it('should render a custom message id given as an attribute or a binding', () => {
    update({ showError: true, showSuccess: true });

    expect(fixture.nativeElement.querySelector('mdb-error').id).toBe('name-error');
    expect(fixture.nativeElement.querySelector('mdb-success').id).toBe('name-success');

    update({ successId: 'name-valid' });

    expect(fixture.nativeElement.querySelector('mdb-success').id).toBe('name-valid');
  });
});
