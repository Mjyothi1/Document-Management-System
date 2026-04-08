import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { DocumentService } from '../core/services/document.service';

describe('DocumentService', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideHttpClient()] }));

  it('should be created', () => {
    expect(TestBed.inject(DocumentService)).toBeTruthy();
  });
});
