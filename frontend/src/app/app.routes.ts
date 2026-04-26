import { Routes } from '@angular/router';
import { ProductListComponent } from './features/cooperative/product-list/product-list';

export const routes: Routes = [
    {
        path: 'products',
        loadComponent: () =>
            import('./features/cooperative/product-list/product-list')
                .then(m => m.ProductListComponent)
    },
    {
        path: 'products/:id',
        loadComponent: () =>
            import('./features/cooperative/product-detail/product-detail')
                .then(m => m.ProductDetailComponent)
    },
    { path: '', loadComponent: () => import('./features/cooperative/home/home').then(m => m.HomeComponent) },
    {
        path: 'cooperatives/:id',
        loadComponent: () =>
            import('./features/cooperative/coop-profile/coop-profile')
                .then(m => m.CoopProfileComponent)
    },
    { path: '', loadComponent: () => import('./features/cooperative/home/home').then(m => m.HomeComponent) },
    {
        path: 'auth',
        loadComponent: () =>
            import('./features/auth/auth')
                .then(m => m.AuthComponent)
    }, 
        { path: '', loadComponent: () => import('./features/cooperative/home/home').then(m => m.HomeComponent) },
    {
        path: 'cooperatives',
        loadComponent: () =>
            import('./features/cooperative/cooperatives/cooperatives')
                .then(m => m.CooperativesComponent)
    },
    {
        path: 'create-product',
        loadComponent: () =>
            import('./features/cooperative/create-product/create-product')
                .then(m => m.ProductCreateComponent)
    },
    
    {
        path: 'ai-tool',
        loadComponent: () =>
            import('./features/cooperative/ai-tool/ai-tool')
                .then(m => m.AiToolComponent)
    },
    {
        path: 'rfqs',
        loadComponent: () =>
            import('./features/cooperative/rfq-inbox/rfq-inbox')
                .then(m => m.RfqInboxComponent)
    }
];
