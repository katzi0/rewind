import { Link, Navigate, NavLink, Route, Routes } from 'react-router';
import { CustomersPage } from './customers/CustomersPage';
import { NewCustomerModal } from './customers/NewCustomerModal';
import { DevPanel } from './dev/DevPanel';
import { LiveBoardPage } from './live/LiveBoardPage';
import { RentOutDialog } from './rentals/RentOutDialog';
import { Toast } from './shared/Toast';
import { StockPage } from './stock/StockPage';

export function App() {
  return (
    <>
      <header className="topbar">
        <Link className="logo" to="/stock">
          <span className="logo-mark">REWIND</span>
          <span className="logo-sub">Video &amp; Vinyl</span>
        </Link>
        <nav className="nav">
          <NavLink to="/stock">Stock</NavLink>
          <NavLink to="/live">Live board</NavLink>
          <NavLink to="/customers">Customers</NavLink>
        </nav>
        <span className="till">Fri 10 Dec · Till 2</span>
      </header>

      <main className="page">
        <Routes>
          <Route path="/stock" element={<StockPage />} />
          <Route path="/live" element={<LiveBoardPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="*" element={<Navigate to="/stock" replace />} />
        </Routes>
        <NewCustomerModal />
      </main>

      <RentOutDialog />
      <Toast />
      <DevPanel />
    </>
  );
}
