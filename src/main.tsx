import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { AllCommunityModule as GridModules, ModuleRegistry as GridModuleRegistry } from 'ag-grid-community';
import { AllCommunityModule as ChartModules, ModuleRegistry as ChartModuleRegistry } from 'ag-charts-community';
import { App } from './App';
import { ConfigProvider } from './core/config';
import { ToastProvider } from './core/toast';
import { CustomersProvider } from './customers/customers';
import { RentOutProvider } from './rentals/rent-out';
import './styles.css';

GridModuleRegistry.registerModules([GridModules]);
ChartModuleRegistry.registerModules([ChartModules]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ConfigProvider>
        <ToastProvider>
          <CustomersProvider>
            <RentOutProvider>
              <App />
            </RentOutProvider>
          </CustomersProvider>
        </ToastProvider>
      </ConfigProvider>
    </BrowserRouter>
  </StrictMode>,
);
