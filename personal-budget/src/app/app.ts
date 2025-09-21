import { Component, importProvidersFrom, NgModule, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Menu} from './menu/menu';
import { Hero } from './hero/hero';
import { Footer } from './footer/footer';
import { provideHttpClient } from '@angular/common/http';




@Component({
  selector: 'pb-root',
  imports: [Menu, Hero, RouterOutlet, Footer   ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
  // providers: [provideHttpClient() ]
})
export class App {
  protected readonly title = signal('personal-budget');
}
