import { Routes } from '@angular/router';
import { HorairesPageComponent } from './pages/horaires-page/horaires-page.component';

export const routes: Routes = [
  {
    path: '',
    component: HorairesPageComponent,
    title: 'Prières — Horaires de prière',
  },
  {
    path: 'horaires',
    component: HorairesPageComponent,
    title: 'Prières — Horaires de prière',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
