import { Routes } from '@angular/router';
import { CustomersPage } from './customers/customers.page';
import { LiveBoardPage } from './live/live-board.page';
import { StockPage } from './stock/stock.page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'stock' },
  { path: 'stock', component: StockPage, title: 'Stock · Rewind' },
  { path: 'live', component: LiveBoardPage, title: 'Live board · Rewind' },
  { path: 'customers', component: CustomersPage, title: 'Customers · Rewind' },
  { path: '**', redirectTo: 'stock' },
];
