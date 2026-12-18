import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NewCustomerModal } from './customers/new-customer-modal';
import { DevPanel } from './dev/dev-panel';
import { RentOutDialog } from './rentals/rent-out-dialog';
import { Toast } from './shared/toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NewCustomerModal, RentOutDialog, Toast, DevPanel],
  template: `
    <header class="topbar">
      <a class="logo" routerLink="/stock">
        <span class="logo-mark">REWIND</span>
        <span class="logo-sub">Video &amp; Vinyl</span>
      </a>
      <nav class="nav">
        <a routerLink="/stock" routerLinkActive="active">Stock</a>
        <a routerLink="/live" routerLinkActive="active">Live board</a>
        <a routerLink="/customers" routerLinkActive="active">Customers</a>
      </nav>
      <span class="till">Fri 10 Dec · Till 2</span>
    </header>

    <main class="page">
      <router-outlet />
    </main>

    <!-- FIX (ticket 5): outside <main>. The page-in animation leaves a transform on <main>, so <main> is a stacking context and nothing inside it can go above the Rent out dialog. -->
    <app-new-customer-modal />

    <app-rent-out-dialog />
    <app-toast />
    <app-dev-panel />
  `,
})
export class App {}
