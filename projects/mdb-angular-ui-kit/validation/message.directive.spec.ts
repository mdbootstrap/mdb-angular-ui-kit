import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { MdbValidationModule } from './validation.module';

const template = `
  <textarea class="form-control"></textarea>
  @if (showMessages()) {
    <mdb-error>Input invalid</mdb-error>
    <mdb-success>Input valid</mdb-success>
  }
`;

@Component({
  selector: 'mdb-validation-messages-test',
  template,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MdbValidationModule],
})
class TestValidationMessagesComponent {
  showMessages = signal(true);
}

describe('MDB Validation messages', () => {
  const documentDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'document')!;

  afterEach(() => {
    Object.defineProperty(globalThis, 'document', documentDescriptor);
  });

  it('should render without a global document, as during server-side rendering', () => {
    const fixture = TestBed.createComponent(TestValidationMessagesComponent);
    // Angular's dev-mode renderer reads the global document the first time a component type renders.
    fixture.detectChanges();
    fixture.componentInstance.showMessages.set(false);
    fixture.detectChanges();

    delete (globalThis as { document?: Document }).document;
    fixture.componentInstance.showMessages.set(true);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.error-message')?.textContent).toBe('Input invalid');
    expect(element.querySelector('.success-message')?.textContent).toBe('Input valid');
  });

  it('should leave positioning below a textarea to the stylesheet while typing', () => {
    const fixture = TestBed.createComponent(TestValidationMessagesComponent);
    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;
    element.querySelector('textarea')?.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
    fixture.detectChanges();

    expect(element.querySelector<HTMLElement>('mdb-error')?.style.top).toBe('');
    expect(element.querySelector<HTMLElement>('mdb-success')?.style.top).toBe('');
  });
});
