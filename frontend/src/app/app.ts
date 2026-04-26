import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './shared/components/navbar/navbar';
import { ProductCardComponent } from './shared/components/product-card/product-card';
// import { BadgeComponent } from './shared/components/badge/badge';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar],
  template: `
    <app-navbar />
    <router-outlet />
    
    
  `,
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('frontend');
}
