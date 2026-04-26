import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiTool } from './ai-tool';

describe('AiTool', () => {
  let component: AiTool;
  let fixture: ComponentFixture<AiTool>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AiTool]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AiTool);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
