import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { SharedWithMeComponent } from './shared-with-me.component';

describe('SharedWithMeComponent', () => {
  let component: SharedWithMeComponent;
  let fixture: ComponentFixture<SharedWithMeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedWithMeComponent],
      providers: [provideRouter([]), provideHttpClient()]
    }).compileComponents();

    fixture = TestBed.createComponent(SharedWithMeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('should return correct badge class for EDIT', () =>
    expect(component.permBadge('EDIT')).toBe('bg-success'));

  it('should return correct badge class for VIEW', () =>
    expect(component.permBadge('VIEW')).toBe('bg-info text-dark'));
});
