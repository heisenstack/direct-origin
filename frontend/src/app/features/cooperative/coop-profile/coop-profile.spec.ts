import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoopProfile } from './coop-profile';

describe('CoopProfile', () => {
  let component: CoopProfile;
  let fixture: ComponentFixture<CoopProfile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoopProfile]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CoopProfile);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
