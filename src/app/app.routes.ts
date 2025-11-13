import { Routes } from '@angular/router';

export const routes: Routes = [
	{
		path: '',
		redirectTo: 'splash',
		pathMatch: 'full',
	},
	{
		path: 'splash',
		loadComponent: () => import('./Pages/Layouts/splash/splash.page').then(m => m.SplashPage),
	},
	{
		path: 'landing',
		loadComponent: () => import('./Pages/Layouts/guest/guest.page').then(m => m.GuestPage),
	},
	{
		path: 'login',
		loadComponent: () => import('./Pages/Auth/login/login.page').then(m => m.LoginPage),
	},
	{
		path: 'register',
		loadComponent: () => import('./Pages/Auth/register/register.page').then(m => m.RegisterPage),
	},
	{
		path: 'cliente-anonimo',
		loadComponent: () => import('./Pages/Auth/cliente-anonimo/cliente-anonimo.page').then(m => m.ClienteAnonimoPage),
	},
	{
		path: 'confirmacion',
		loadComponent: () => import('./Pages/Auth/confirmacion/confirmacion.page').then(m => m.ConfirmacionPage),
	},
	{
		path: 'google-sign-in',
		loadComponent: () => import('./Pages/Auth/google-sign-in/google-sign-in.page').then(m => m.GoogleSignInPage),
	},
	{
		path: 'home',
		loadComponent: () => import('./Pages/Layouts/home/home.page').then(m => m.HomePage),
		children: [
			{
				path: 'welcome',
				loadComponent: () => import('./components/welcome/welcome.component').then(m => m.WelcomeComponent),
			},
			{
				path: 'productos',
				loadComponent: () => import('./components/productos/productos.component').then(m => m.ProductosComponent),
			},
			{
				path: 'mesas',
				loadComponent: () => import('./components/mesas/mesas.component').then(m => m.MesasComponent),
			},
			{
				path: 'empleados',
				loadComponent: () => import('./components/empleados/empleados.component').then(m => m.EmpleadosComponent),
			},
			{
				path: 'ingreso-cliente',
				loadComponent: () => import('./components/ingreso-cliente/ingreso-cliente.component').then(m => m.IngresoClienteComponent),
			},
			{
				path: 'gestion-reservas',
				loadComponent: () =>
					import('./components/gestion-reservas/gestion-reservas.component').then(m => m.GestionReservasComponent),
			},
			{
				path: 'ingreso-cliente',
				loadComponent: () => import('./components/ingreso-cliente/ingreso-cliente.component').then(m => m.IngresoClienteComponent),
			},
			{
				path: 'gestion-reservas',
				loadComponent: () =>
					import('./components/gestion-reservas/gestion-reservas.component').then(m => m.GestionReservasComponent),
			},
			{
				path: 'clientes',
				loadComponent: () => import('./components/clientes/clientes.component').then(m => m.ClientesComponent),
			},
			{
				path: 'pedidos-empleados',
				loadComponent: () =>
					import('./components/pedidos-empleados/pedidos-empleados.component').then(m => m.PedidosEmpleadosComponent),
			},
			{
				path: 'pedido-cliente/:mesaId',
				loadComponent: () => import('./components/pedido-cliente/pedido-cliente.component').then(m => m.PedidoClienteComponent),
			},
			{
				path: 'detalle-mesa/:mesaId',
				loadComponent: () => import('./components/detalle-mesa/detalle-mesa.component').then(m => m.DetalleMesaComponent),
			},
			{
				path: 'pedidos-mozo',
				loadComponent: () => import('./components/pedidos-mozo/pedidos-mozo.component').then(m => m.PedidosMozoComponent),
			},
			{
				path: 'detalle-mesa/:mesaId',
				loadComponent: () => import('./components/detalle-mesa/detalle-mesa.component').then(m => m.DetalleMesaComponent),
			},
			{
				path: 'mesa-cliente/:mesaId',
				loadComponent: () => import('./components/mesa-cliente/mesa-cliente.component').then(m => m.MesaClienteComponent),
			},
			{
				path: 'propinas/:pedidoId',
				loadComponent: () => import('./components/propinas/propinas.component').then(m => m.PropinasComponent),
			},
			{
				path: 'selector',
				loadComponent: () => import('./components/juegos/selector/selector.component').then(m => m.SelectorComponent),
			},
			{
				path: 'busca-minas',
				loadComponent: () => import('./components/juegos/busca-minas/busca-minas.component').then(m => m.BuscaMinasComponent),
			},
			{
				path: 'chat-mozo',
				loadComponent: () => import('./components/Chat/chat-mozo/chat-mozo.component').then(m => m.ChatMozoComponent),
			},
			{
				path: 'form-encuestas',
				loadComponent: () => import('./components/form-encuestas/form-encuestas.component').then(m => m.FormEncuestasComponent),
			},
			{
				path: 'simon',
				loadComponent: () => import('./components/juegos/simon/simon.component').then(m => m.SimonComponent),
			},
			{
				path: 'ahorcado',
				loadComponent: () => import('./components/juegos/ahorcado/ahorcado.component').then(m => m.AhorcadoComponent),
			},
			{
				path: 'resultado-encuestas',
				loadComponent: () =>
					import('./components/resultado-encuestas/resultado-encuestas.component').then(m => m.ResultadoEncuestasComponent),
			},
      {
          path: 'solicitud-reservas',
          loadComponent: () =>
              import('./components/solicitud-reservas/solicitud-reservas.component').then(m => m.SolicitudReservasComponent),
      },
      {
          path: 'form-solicitud-reservas',
          loadComponent: () =>
              import('./components/form-solicitud-reserva/form-solicitud-reserva.component').then(m => m.FormSolicitudReservaComponent),
      },
      {
          path: 'gestion-solicitud-reservas',
          loadComponent: () =>
              import('./components/gestion-solicitudes-reservas/gestion-solicitudes-reservas.component').then(m => m.GestionSolicitudesReservasComponent),
      },
			{
				path: 'delivery-cliente',
				loadComponent: () =>
					import('./components/delivery-cliente/delivery-cliente.component').then(m => m.DeliveryClienteComponent),
			},
			{
				path: 'pedidos-delivery',
				loadComponent: () =>
					import('./components/pedidos-delivery/pedidos-delivery.component').then(m => m.PedidosDeliveryComponent),
			},
			{
				path: 'pedidos-duenio-supervisor',
				loadComponent: () =>
					import('./components/pedidos-duenio-supervisor/pedidos-duenio-supervisor.component').then(
						m => m.PedidosDuenioSupervisorComponent
					),
			},
		],
	},

	{
		path: '**',
		redirectTo: 'landing',
		pathMatch: 'full',
	},
];
