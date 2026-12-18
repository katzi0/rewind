import { bootstrapApplication } from '@angular/platform-browser';
import { AllCommunityModule as GridModules, ModuleRegistry as GridModuleRegistry } from 'ag-grid-community';
import { AllCommunityModule as ChartModules, ModuleRegistry as ChartModuleRegistry } from 'ag-charts-community';
import { App } from './app/app';
import { appConfig } from './app/app.config';

GridModuleRegistry.registerModules([GridModules]);
ChartModuleRegistry.registerModules([ChartModules]);

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
