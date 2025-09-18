import { Routes } from "@angular/router";

export const routes: Routes = [
	{
		path: "",
		redirectTo: "splash",
		pathMatch: "full",
	},
	{
		path: "splash",
		loadComponent: () =>
			import("./Pages/Layouts/splash/splash.page").then(
				(m) => m.SplashPage
			),
	},
	{
		path: "landing",
		loadComponent: () =>
			import("./Pages/Layouts/guest/guest.page").then((m) => m.GuestPage),
	},
	{
		path: "login",
		loadComponent: () =>
			import("./Pages/Auth/login/login.page").then((m) => m.LoginPage),
	},
	{
		path: "register",
		loadComponent: () =>
			import("./Pages/Auth/register/register.page").then(
				(m) => m.RegisterPage
			),
	},
	{
		path: "home",
		loadComponent: () =>
			import("./Pages/Layouts/home/home.page").then((m) => m.HomePage),
		children: [
			{
				path: "welcome",
				loadComponent: () =>
					import("./components/welcome/welcome.component").then(
						(m) => m.WelcomeComponent
					),
			},
			{
				path: "alta-producto",
				loadComponent: () =>
					import(
						"./Pages/Products/alta-producto/alta-producto.page"
					).then((m) => m.AltaProductoPage),
			},
			{
				path: "mesas",
				loadComponent: () =>
					import("./components/mesas/mesas.component").then(
						(m) => m.MesasComponent
					),
			},
			{
				path: "usuarios",
				loadComponent: () =>
					import("./components/usuarios/usuarios.component").then(
						(m) => m.UsuariosComponent
					),
			},
            {
                path: "detalle-mesa/:mesaId",
                loadComponent: () =>
                    import(
                        "./components/mesas/detalle-mesa/detalle-mesa.component"
                    ).then((m) => m.DetalleMesaComponent),
            },
		],
	},

	{
		path: "**",
		redirectTo: "landing",
		pathMatch: "full",
	},
];
