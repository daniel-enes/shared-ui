import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Component Lab',
    loadComponent: () => import('./pages/home/home-page').then(m => m.HomePage),
  },
  {
    path: 'buttons',
    title: 'Buttons | Component Lab',
    loadComponent: () => import('./pages/category/category-page').then(m => m.CategoryPage),
  },
  {
    path: 'feedback',
    title: 'Feedback | Component Lab',
    loadComponent: () => import('./pages/category/category-page').then(m => m.CategoryPage),
  },
  {
    path: 'form-fields',
    title: 'Form Fields | Component Lab',
    loadComponent: () => import('./pages/category/category-page').then(m => m.CategoryPage),
  },
  {
    path: 'form-groups',
    title: 'Form Groups | Component Lab',
    loadComponent: () => import('./pages/category/category-page').then(m => m.CategoryPage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
