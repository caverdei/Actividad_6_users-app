import { Routes } from '@angular/router';
import { Home } from './home/home';
import { UserDetail } from './user-detail/user-detail';
import { UserForm } from './user-form/user-form';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'user/:_id', component: UserDetail },
  { path: 'newuser', component: UserForm },
  { path: 'updateuser/:_id', component: UserForm },
  { path: '**', redirectTo: 'home' }
];
