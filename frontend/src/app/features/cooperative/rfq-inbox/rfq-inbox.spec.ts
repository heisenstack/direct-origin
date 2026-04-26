import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RfqInbox } from './rfq-inbox';

describe('RfqInbox', () => {
  let component: RfqInbox;
  let fixture: ComponentFixture<RfqInbox>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RfqInbox]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RfqInbox);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
