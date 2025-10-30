# Capacitor + Supabase + Social Auth + Angular

![Supabase, Capacitor, Google Logos](https://cjweed.com/media/posts/3/responsive/Supa-sm.png)

**Supabase + Capacitor + Google Auth**

I've been building an application to help with a summer job I've had for a couple years which involves line painting. The app is intended to help painters predict when a field needs to be painted, I decided to take the opportunity to create a solid progressive web app and eventually a native app.

But you're not here to listen to my back story, let's just get our app working with Google Social auth. This tutorial will get an app running with the following:

-   An Ionic web application that uses Google Auth via Supabase
-   An Android app that wraps that Ionic web app using Capacitor
-   A super basic auth flow that doesn't require building anything specific for the native app (this comes with limitations illustrated later)

## 🔴 IMPORTANTE: Android vs iOS - Diferencias en URLs

**Para Android SIN dominio propio:**

-   ✅ NO necesitas un dominio personalizado
-   ✅ Usarás un esquema de URL personalizado (custom URL scheme) como `myapp://`
-   ✅ La URL de redirect será algo como: `myapp://logged` o similar
-   ✅ Google Cloud Console: Usa **Web client** (NO Android client)
-   ✅ En Supabase, configura la URL de redirect: `myapp://logged`

**Para iOS (requiere dominio):**

-   ❌ iOS requiere Universal Links, lo que significa que SÍ necesitas un dominio real
-   ❌ Necesitas configurar archivos en un servidor web (GitHub Pages, etc.)
-   ❌ Más complejo y costoso

Este tutorial se enfoca en **Android** que es más simple y no requiere dominio.

## Table of Contents

-   Baseline Ionic Web Application
-   Supabase Auth Setup (Android específico)
-   Adding Sign In with Google Button
-   Setting Up Capacitor for Android
-   Custom URL Schemes for Android
-   Testing the App
-   Known Issues
-   Credits and References

## Overall Flow

Here's a rough overview of what we are about to do. Supabase acts as the middle-person that allows us to get a Supabase Authentication token using Google. Basically the user is able to authenticate to your Supabase app using their Google auth. The real trick is getting the OS to launch the Capacitor native app vs the web page (using Universal Links).

## Baseline Ionic Web Application

Feel free to jump to the Ionic documentation around creating an app, I'll walk through the high level steps but read their docs to really get a more accurate procedure and reasoning behind them: [https://ionicframework.com/docs/intro/cli](https://ionicframework.com/docs/intro/cli)

I hate having libraries install things globally to my system, drives me crazy. So if you want to do as I do, add the node_modules/.bin to your path by editing your `.zshrc` file (or `.bashrc` on Linux, or add to PATH on Windows) and put this at the bottom:

```bash
export PATH="./node_modules/.bin:$PATH"
```

Then initialize the application, you can use most any package manager but I tend to like npm or yarn these days:

```bash
npm init -y
```

This will create the package.json in your application and now you can do the steps described (mostly) in the Ionic setup. First let's install the CLI so we can use their nice app creation wizard:

```bash
npm i -D @ionic/cli
```

And now that we've updated our path we should be able to simply run the CLI commands directly in this folder and it didn't mess with our host system. Follow the steps in the Ionic setup cli, this will create another folder in our current folder but that's ok for now, we will move it:

```bash
ionic start
```

```
1. Use the app creation wizard? No << Don't bother with their online thing
2. Angular  | https://angular.io << Pick Angular
3. Project name: WTF App << App name, whatever you want
4. blank    | A blank starter project << Blank to stay simple
```

Unfortunately it'll also attempt to do the install of node_modules with npm and we also have a nested folder. This side effect is still worth the trouble vs having the cli installed globally. So let's do some cleanup:

```bash
rm -rf ./**/node_modules  # Wipe out all the node_modules folders for now
mv wtf-app/* .            # Moves the nested folder components here (overwrite is fine)
mv wtf-app/.* .           # Move hidden files too
rm -rf wtf-app            # Wipe out the empty folder
npm i                     # install the dependencies again
```

You should now see index.html, package.json etc in this original folder. Phew that was a little crazy but we are in a good spot to move forward now. You should be able to run the following command and see the application running in your browser:

```bash
npm i -D @ionic/cli  # only need to run this the first time to get the CLI back
ionic serve
```

Congrats you have a baseline Ionic app running (same result as the tutorial they provide): [https://ionicframework.com/docs/intro/cli](https://ionicframework.com/docs/intro/cli)

![A blank ionic web application](https://cjweed.com/media/posts/3/responsive/Blank-Ionic-2-md.png)

## Supabase Auth Setup (Android sin dominio)

We need to setup a simple Supabase application, in this case we are only going to worry about authentication. Once you have that out of the way building the rest of your app can be really easy and fun.

We will be following the tutorial that Supabase provides here: [https://supabase.com/docs/guides/auth/social-login/auth-google?queryGroups=platform&platform=web&queryGroups=environment&environment=client](https://supabase.com/docs/guides/auth/social-login/auth-google?queryGroups=platform&platform=web&queryGroups=environment&environment=client)

We will be following the "Application Code" path where we are going to provide our own button and logic to handle that button.

### Paso 1: Crear proyecto en Supabase

First off we need to create the application within Supabase. Creating an account and project is super easy. After signup you need to create a new project.

### Paso 2: Configurar Redirect URL en Supabase

After you create the project we need to go to the Authentication section and setup our **redirect URL**.

**🔴 IMPORTANTE para Android sin dominio:**

En lugar de usar una URL web como `https://app.isawesome.zone/logged`, vamos a usar un **Custom URL Scheme** que funciona en Android sin necesidad de dominio:

```
myapp://logged
```

-   `myapp://` es el esquema personalizado (puedes cambiar "myapp" por el nombre de tu app)
-   `logged` es la ruta donde queremos que el usuario llegue después de autenticarse

Agrega esta URL en: **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**

También agrega esta para desarrollo local:

```
http://localhost:8100/logged
```

### Paso 3: Crear OAuth Client en Google Cloud

Now we need to create the application within Google itself! Let's create the project here: [https://console.cloud.google.com/projectcreate](https://console.cloud.google.com/projectcreate). Add your project name and move on.

Then we will find the "APIs & Services" → "Credentials" in the left side menu.

**🔴 IMPORTANTE: Tipo de cliente para Android**

Cuando crees las credenciales OAuth 2.0, debes crear un **Web client** (NO un Android client). Esto es porque Supabase maneja la autenticación del lado del servidor.

En el Web client, configura:

**Authorized JavaScript origins:**

```
http://localhost:8100
http://localhost
```

**Authorized redirect URIs:**

```
https://[tu-proyecto-id].supabase.co/auth/v1/callback
```

Esta última URL la obtienes de Supabase: **Dashboard → Authentication → Providers → Google → Callback URL (for OAuth)**

Now once this is setup we will get three things:

-   **Client ID** = public client ID to identify your application
-   **Client Secret** = the secret used for auth
-   **Callback URL** = What Google will call back to with the auth information (Supabase maneja esto)

### Paso 4: Configurar Google Provider en Supabase

We are going to move that information over into Supabase, click the **Authentication → Providers → Google**:

You'll see a form asking for the Client ID and Secret. Place the two from the Google Cloud Console here.

Phew that was a little painful (especially the Google part) but now you have Supabase setup to use Google authentication!

**Resumen de URLs para Android:**

-   ✅ Redirect URL en Supabase: `myapp://logged` (para la app)
-   ✅ Redirect URL en Supabase: `http://localhost:8100/logged` (para desarrollo web)
-   ✅ Google OAuth Redirect: `https://[proyecto].supabase.co/auth/v1/callback`
-   ✅ NO necesitas dominio propio
-   ✅ NO necesitas configurar DNS ni GitHub Pages

## Adding Sign In With Google Button

Now that we have Supabase auth setup we need to put it into our actual code. Again I'm using the "roll your own" technique vs the "one tap" login. I'm doing this mostly as a design aspect but also as a more universal learning so this could be applied to other social logins like Facebook. We will be somewhat following the basic tutorial steps provided by Supabase: [https://supabase.com/docs/guides/auth/social-login/auth-google?queryGroups=platform&platform=web&queryGroups=environment&environment=client#signing-users-in](https://supabase.com/docs/guides/auth/social-login/auth-google?queryGroups=platform&platform=web&queryGroups=environment&environment=client#signing-users-in)

First, let's install the Supabase client library:

```bash
npm install @supabase/supabase-js
```

Now let's create a Supabase service that will handle setting up Supabase and provide the `supabase` functionality to components:

**src/app/services/supabase.service.ts**

```typescript
import { Injectable } from "@angular/core";
import { createClient, SupabaseClient, User } from "@supabase/supabase-js";
import { BehaviorSubject, Observable } from "rxjs";
import { environment } from "../../environments/environment";

@Injectable({
	providedIn: "root",
})
export class SupabaseService {
	private supabase: SupabaseClient;
	private currentUser$ = new BehaviorSubject<User | null>(null);

	constructor() {
		this.supabase = createClient(
			environment.supabaseUrl,
			environment.supabaseKey
		);

		// Initialize user state
		this.supabase.auth.getUser().then(({ data }) => {
			this.currentUser$.next(data.user);
		});

		// Listen to auth changes
		this.supabase.auth.onAuthStateChange((event, session) => {
			this.currentUser$.next(session?.user ?? null);
		});
	}

	get client(): SupabaseClient {
		return this.supabase;
	}

	get user$(): Observable<User | null> {
		return this.currentUser$.asObservable();
	}

	async signInWithGoogle(redirectTo: string) {
		return this.supabase.auth.signInWithOAuth({
			provider: "google",
			options: {
				redirectTo,
				queryParams: {
					access_type: "offline",
					prompt: "consent",
				},
			},
		});
	}

	async signOut() {
		return this.supabase.auth.signOut();
	}

	async getUser() {
		return this.supabase.auth.getUser();
	}

	async setSession(accessToken: string, refreshToken: string) {
		return this.supabase.auth.setSession({
			access_token: accessToken,
			refresh_token: refreshToken,
		});
	}
}
```

We need to create the environment files to hold our Supabase credentials:

**src/environments/environment.ts**

```typescript
export const environment = {
	production: false,
	baseUrl: "http://localhost:8100",
	supabaseUrl: "YOUR_SUPABASE_URL",
	supabaseKey: "YOUR_SUPABASE_ANON_KEY",
};
```

**src/environments/environment.prod.ts**

```typescript
export const environment = {
	production: true,
	baseUrl: "https://your-domain.com",
	supabaseUrl: "YOUR_SUPABASE_URL",
	supabaseKey: "YOUR_SUPABASE_ANON_KEY",
};
```

With that let's also create a `LoginComponent` that simply has the button and handles the click for that button:

**src/app/components/login/login.component.ts**

```typescript
import { Component } from "@angular/core";
import { SupabaseService } from "../../services/supabase.service";
import { environment } from "../../../environments/environment";

@Component({
	selector: "app-login",
	templateUrl: "./login.component.html",
	styleUrls: ["./login.component.scss"],
})
export class LoginComponent {
	constructor(private supabaseService: SupabaseService) {}

	async login() {
		await this.supabaseService.signInWithGoogle(
			`${environment.baseUrl}/logged`
		);
	}
}
```

**src/app/components/login/login.component.html**

```html
<div id="login">
	<ion-button (click)="login()">Log In with Google</ion-button>
</div>
```

**src/app/components/login/login.component.scss**

```scss
#login {
	display: flex;
	justify-content: center;
	align-items: center;
	height: 100%;
}
```

Notice how clean that looks with the service? Angular's dependency injection makes it really easy to share services across components.

Now let's use that component in our Home page:

**src/app/home/home.page.ts**

```typescript
import { Component } from "@angular/core";

@Component({
	selector: "app-home",
	templateUrl: "home.page.html",
	styleUrls: ["home.page.scss"],
})
export class HomePage {
	constructor() {}
}
```

**src/app/home/home.page.html**

```html
<ion-header [translucent]="true">
	<ion-toolbar>
		<ion-title> Auth Test </ion-title>
	</ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true">
	<ion-header collapse="condense">
		<ion-toolbar>
			<ion-title size="large">Auth Test</ion-title>
		</ion-toolbar>
	</ion-header>

	<app-login></app-login>
</ion-content>
```

We need one final component: the debug component so we can see that all of this works. Create a new component called DebugComponent:

**src/app/components/debug/debug.component.ts**

```typescript
import { Component, OnInit } from "@angular/core";
import { SupabaseService } from "../../services/supabase.service";
import { User } from "@supabase/supabase-js";
import { Observable } from "rxjs";

@Component({
	selector: "app-debug",
	templateUrl: "./debug.component.html",
	styleUrls: ["./debug.component.scss"],
})
export class DebugComponent implements OnInit {
	user$: Observable<User | null>;

	constructor(private supabaseService: SupabaseService) {
		this.user$ = this.supabaseService.user$;
	}

	ngOnInit() {}
}
```

**src/app/components/debug/debug.component.html**

```html
<div id="debug">
	<h2>Debug Info:</h2>
	<p>User</p>
	<pre>{{ (user$ | async) | json }}</pre>
</div>
```

**src/app/components/debug/debug.component.scss**

```scss
#debug {
	padding: 20px;

	pre {
		background-color: #f4f4f4;
		padding: 10px;
		border-radius: 5px;
		overflow-x: auto;
	}
}
```

This component is super basic and really just serves the purpose of showing us the logged in user using Angular's async pipe to handle the Observable subscription automatically.

Let's create a new page called LoggedIn so we can have two routes. Remember when we setup the redirect url we said `/logged` was the page we wished to land on. That's what we will make here.

First, generate the page:

```bash
ionic generate page logged
```

**src/app/logged/logged.page.ts**

```typescript
import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { SupabaseService } from "../services/supabase.service";

@Component({
	selector: "app-logged",
	templateUrl: "./logged.page.html",
	styleUrls: ["./logged.page.scss"],
})
export class LoggedPage implements OnInit {
	constructor(
		private router: Router,
		private supabaseService: SupabaseService
	) {}

	ngOnInit() {}

	async signOut() {
		await this.supabaseService.signOut();
		this.router.navigate(["/"]);
	}
}
```

**src/app/logged/logged.page.html**

```html
<ion-header [translucent]="true">
	<ion-toolbar>
		<ion-title>Logged In</ion-title>
		<ion-buttons slot="end">
			<ion-button (click)="signOut()">Sign Out</ion-button>
		</ion-buttons>
	</ion-toolbar>
</ion-header>

<ion-content [fullscreen]="true">
	<ion-header collapse="condense">
		<ion-toolbar>
			<ion-title size="large">Logged In</ion-title>
		</ion-toolbar>
	</ion-header>

	<app-debug></app-debug>
</ion-content>
```

Nothing fancy to this page, we are simply rendering the Sign Out button with a click handler but also rendering the Debug component so we can see the authenticated user when we land here.

Now let's setup the routing in app-routing.module.ts:

**src/app/app-routing.module.ts**

```typescript
import { NgModule } from "@angular/core";
import { PreloadAllModules, RouterModule, Routes } from "@angular/router";

const routes: Routes = [
	{
		path: "",
		redirectTo: "home",
		pathMatch: "full",
	},
	{
		path: "home",
		loadChildren: () =>
			import("./home/home.module").then((m) => m.HomePageModule),
	},
	{
		path: "logged",
		loadChildren: () =>
			import("./logged/logged.module").then((m) => m.LoggedPageModule),
	},
];

@NgModule({
	imports: [
		RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
	],
	exports: [RouterModule],
})
export class AppRoutingModule {}
```

We also need to declare our components in a shared module. Create a shared module:

**src/app/components/components.module.ts**

```typescript
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { IonicModule } from "@ionic/angular";
import { LoginComponent } from "./login/login.component";
import { DebugComponent } from "./debug/debug.component";

@NgModule({
	declarations: [LoginComponent, DebugComponent],
	imports: [CommonModule, IonicModule],
	exports: [LoginComponent, DebugComponent],
})
export class ComponentsModule {}
```

Then import this module in your page modules:

**src/app/home/home.module.ts**

```typescript
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { IonicModule } from "@ionic/angular";
import { FormsModule } from "@angular/forms";
import { HomePage } from "./home.page";
import { HomePageRoutingModule } from "./home-routing.module";
import { ComponentsModule } from "../components/components.module";

@NgModule({
	imports: [
		CommonModule,
		FormsModule,
		IonicModule,
		HomePageRoutingModule,
		ComponentsModule,
	],
	declarations: [HomePage],
})
export class HomePageModule {}
```

**src/app/logged/logged.module.ts**

```typescript
import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { IonicModule } from "@ionic/angular";
import { LoggedPageRoutingModule } from "./logged-routing.module";
import { LoggedPage } from "./logged.page";
import { ComponentsModule } from "../components/components.module";

@NgModule({
	imports: [
		CommonModule,
		FormsModule,
		IonicModule,
		LoggedPageRoutingModule,
		ComponentsModule,
	],
	declarations: [LoggedPage],
})
export class LoggedPageModule {}
```

As a final rundown, your application structure should now look like this:

```
/app
  /src
    /app
      app-routing.module.ts
      app.component.ts
      app.module.ts
      /components
        components.module.ts
        /debug
          debug.component.ts
          debug.component.html
          debug.component.scss
        /login
          login.component.ts
          login.component.html
          login.component.scss
      /home
        home.page.ts
        home.page.html
        home.module.ts
      /logged
        logged.page.ts
        logged.page.html
        logged.module.ts
      /services
        supabase.service.ts
    /environments
      environment.ts
      environment.prod.ts
```

Update your environment files with the actual Supabase credentials from your Supabase project settings.

Fire up the application with `npm start` or `ionic serve` and you should now be able to log in!

If the login process lands you on a 404 page, look at the url and verify that it's redirecting you to the local app properly. If it isn't check the Supabase URLs and change the "localhost" fallback to the proper location.

Before we move on let's kill the server by `Ctrl-C` in the terminal. This will end the local server and free us up a little bit for the next steps.

## Setting Up Capacitor for Android

First off we need to get Capacitor setup for Android. We will be following the instructions here: [https://capacitorjs.com/docs/getting-started/environment-setup](https://capacitorjs.com/docs/getting-started/environment-setup)

### Prerrequisitos para Android

Para desarrollar apps Android necesitas:

1. **Android Studio**: Descarga desde [https://developer.android.com/studio](https://developer.android.com/studio)
2. **Java JDK**: Android Studio lo instala automáticamente
3. **Android SDK**: Se instala con Android Studio

**NO necesitas:**

-   ❌ Cuenta de desarrollador de Google Play (solo para publicar, no para desarrollar)
-   ❌ Dominio propio
-   ❌ Servidor web

### Instalar Capacitor

First we will install Capacitor in our app:

```bash
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli
```

Con esto necesitamos inicializar Capacitor, esto creará algunos archivos necesarios:

```bash
npx cap init
```

Te preguntará:

-   **App name**: El nombre de tu app (ej: "Mi App")
-   **App ID**: Identificador único en formato reverse-domain (ej: "com.miapp.example")
    -   Usa algo como `com.tuusuario.nombreapp`
    -   Este NO necesita ser un dominio real que poseas
    -   Es solo un identificador único

### Configurar Capacitor

**capacitor.config.ts**

```typescript
import { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
	appId: "com.miapp.example", // Cambia esto por tu ID
	appName: "Mi App", // Cambia esto por el nombre de tu app
	webDir: "www",
	server: {
		androidScheme: "https",
	},
};

export default config;
```

**🔴 IMPORTANTE**: El `appId` aquí es solo un identificador, NO necesitas poseer el dominio "example.com". Es simplemente un formato de nomenclatura estándar de Android.

Nota que Angular construye en el directorio `www` por defecto, no `dist`.

### Construir y agregar Android

Ahora vamos a construir la aplicación y agregar la plataforma Android:

```bash
npm run build
npx cap add android
```

Este comando creará una carpeta `android/` en tu proyecto con todo el código nativo de Android.

### Configurar Custom URL Scheme para Android

Ahora viene la parte importante: configurar el esquema de URL personalizado para que el redirect de Google funcione en tu app Android.

Abre el archivo **android/app/src/main/AndroidManifest.xml** y dentro de la actividad principal (MainActivity), agrega este intent-filter:

**android/app/src/main/AndroidManifest.xml**

```xml
<activity
    android:name=".MainActivity"
    android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
    android:exported="true"
    android:label="@string/title_activity_main"
    android:launchMode="singleTask"
    android:theme="@style/AppTheme.NoActionBarLaunch">

    <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
    </intent-filter>

    <!-- AGREGA ESTE INTENT-FILTER para el Custom URL Scheme -->
    <intent-filter>
        <action android:name="android.intent.action.VIEW" />
        <category android:name="android.intent.category.DEFAULT" />
        <category android:name="android.intent.category.BROWSABLE" />
        <!-- Cambia "myapp" por el nombre de tu esquema -->
        <data android:scheme="myapp" />
    </intent-filter>

</activity>
```

**🔴 IMPORTANTE**: El `android:scheme="myapp"` debe coincidir con el esquema que configuraste en Supabase (`myapp://logged`).

### Abrir Android Studio

Una vez configurado todo, sincroniza y abre el proyecto en Android Studio:

```bash
npx cap sync
npx cap open android
```

Esto abrirá Android Studio con tu proyecto. La primera vez puede tardar un poco mientras descarga dependencias.

### Ejecutar en un dispositivo o emulador

En Android Studio:

1. **Para usar un emulador:**

    - Ve a **Tools → Device Manager**
    - Crea un nuevo dispositivo virtual (AVD) si no tienes uno
    - Selecciona un dispositivo (recomiendo Pixel 5 o similar)
    - Descarga una imagen del sistema (recomiendo la más reciente)

2. **Para usar tu teléfono físico:**

    - Habilita "Opciones de desarrollador" en tu teléfono Android
    - Habilita "Depuración USB"
    - Conecta tu teléfono por USB
    - Autoriza la depuración cuando aparezca el popup

3. **Ejecutar la app:**
    - Selecciona tu dispositivo/emulador en el dropdown superior
    - Presiona el botón ▶️ (Run) o Shift+F10

La primera vez puede tardar varios minutos en compilar.

### Probar la autenticación

Una vez que la app esté corriendo:

1. Presiona el botón "Log In with Google"
2. Te abrirá el navegador web del dispositivo
3. Selecciona tu cuenta de Google
4. Después de autenticar, debería abrir automáticamente tu app
5. Deberías ver la información del usuario en la página "Logged In"

**🔴 IMPORTANTE**: Si después de autenticar no vuelve a tu app, verifica:

-   El esquema en AndroidManifest.xml coincide con el de Supabase
-   La URL de redirect en Supabase es correcta (`myapp://logged`)
-   El intent-filter está correctamente configurado

## Custom URL Schemes for Android - Manejo en la App

Ya configuramos el esquema en Android, pero ahora necesitamos que nuestra app Angular maneje el deep link cuando llega.

Actualiza el servicio de deep links que ya creamos anteriormente:

**src/app/services/deep-link.service.ts**

```typescript
import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { App, URLOpenListenerEvent } from "@capacitor/app";
import { SupabaseService } from "./supabase.service";

@Injectable({
	providedIn: "root",
})
export class DeepLinkService {
	constructor(
		private router: Router,
		private supabaseService: SupabaseService
	) {}

	initialize() {
		App.addListener("appUrlOpen", (event: URLOpenListenerEvent) => {
			console.log("App opened with URL:", event.url);

			// La URL será algo como: myapp://logged#access_token=xxx&refresh_token=yyy
			const url = new URL(event.url);
			const params: Record<string, string> = {};

			// Parsear los parámetros del hash
			if (url.hash) {
				url.hash
					.substring(1) // Remover el #
					.split("&")
					.forEach((param) => {
						const [key, value] = param.split("=");
						params[key] = decodeURIComponent(value);
					});
			}

			const accessToken = params["access_token"] || "";
			const refreshToken = params["refresh_token"] || "";

			console.log("Tokens received:", {
				hasAccessToken: !!accessToken,
				hasRefreshToken: !!refreshToken,
			});

			// Solo hacer sign in si tenemos un access token
			if (accessToken) {
				this.supabaseService
					.setSession(accessToken, refreshToken)
					.then(() => {
						console.log("Session set successfully");
						// Navegar a la página de logged in
						this.router.navigateByUrl("/logged");
					})
					.catch((error) => {
						console.error("Error setting session:", error);
					});
			} else {
				// Si no hay token, solo navegar a la ruta
				const slug = url.pathname || "/logged";
				this.router.navigateByUrl(slug);
			}
		});
	}
}
```

Este servicio se inicializa en el app.component.ts (como ya lo hicimos antes):

**src/app/app.component.ts**

```typescript
import { Component, OnInit } from "@angular/core";
import { DeepLinkService } from "./services/deep-link.service";

@Component({
	selector: "app-root",
	templateUrl: "app.component.html",
	styleUrls: ["app.component.scss"],
})
export class AppComponent implements OnInit {
	constructor(private deepLinkService: DeepLinkService) {}

	ngOnInit() {
		// Inicializar el listener de deep links
		this.deepLinkService.initialize();
	}
}
```

### Actualizar el environment para usar el esquema correcto

**src/environments/environment.ts** (para desarrollo local)

```typescript
export const environment = {
	production: false,
	baseUrl: "http://localhost:8100", // Para desarrollo web
	supabaseUrl: "YOUR_SUPABASE_URL",
	supabaseKey: "YOUR_SUPABASE_ANON_KEY",
};
```

**src/environments/environment.prod.ts** (para la app Android)

```typescript
export const environment = {
	production: true,
	baseUrl: "myapp://", // Tu esquema personalizado
	supabaseUrl: "YOUR_SUPABASE_URL",
	supabaseKey: "YOUR_SUPABASE_ANON_KEY",
};
```

### Rebuild y sync después de cambios

Cada vez que hagas cambios en tu código Angular, necesitas:

```bash
npm run build && npx cap sync
```

Luego en Android Studio, vuelve a ejecutar la app (no necesitas cerrar Android Studio).

## Testing the App - Flujo completo

1. **Asegúrate de tener todo configurado:**

    - ✅ Supabase con Google OAuth configurado
    - ✅ Web client creado en Google Cloud Console
    - ✅ Redirect URL en Supabase: `myapp://logged`
    - ✅ AndroidManifest.xml con el intent-filter correcto
    - ✅ Deep link service inicializado

2. **Construye y sincroniza:**

    ```bash
    npm run build && npx cap sync
    ```

3. **Abre en Android Studio:**

    ```bash
    npx cap open android
    ```

4. **Ejecuta la app** en un emulador o dispositivo físico

5. **Prueba el flujo:**
    - Presiona "Log In with Google"
    - Se abrirá Chrome (o el navegador predeterminado)
    - Selecciona tu cuenta de Google
    - Después de autenticar, la app debería abrirse automáticamente
    - Deberías ver tu información de usuario

### Debugging

Si algo no funciona, abre **Logcat** en Android Studio (View → Tool Windows → Logcat) y busca los console.logs que pusimos en el DeepLinkService.

También puedes probar manualmente el deep link desde la terminal:

```bash
adb shell am start -W -a android.intent.action.VIEW -d "myapp://logged" com.miapp.example
```

(Reemplaza `com.miapp.example` con tu appId)

## Known Issues - Problemas Comunes y Soluciones

Aquí hay algunos problemas comunes que puedes encontrar:

### 1. La app no se abre después de autenticar

**Problema**: Después de autenticar con Google, el navegador no vuelve a abrir tu app.

**Soluciones:**

-   ✅ Verifica que el esquema en `AndroidManifest.xml` coincida exactamente con el de Supabase
-   ✅ Asegúrate de que el intent-filter esté dentro de la actividad correcta (MainActivity)
-   ✅ Verifica que la URL de redirect en Supabase sea exactamente `myapp://logged`
-   ✅ Intenta con `android:launchMode="singleTask"` en el MainActivity

### 2. "Client not found" o error de OAuth en Google

**Problema**: Google muestra un error al intentar autenticar.

**Soluciones:**

-   ✅ Asegúrate de usar **Web client** (no Android client) en Google Cloud Console
-   ✅ Verifica que el callback URL de Supabase esté agregado en Google Cloud Console
-   ✅ El callback URL debe ser: `https://[tu-proyecto].supabase.co/auth/v1/callback`
-   ✅ Espera unos minutos después de crear el cliente, puede tardar en propagarse

### 3. Error de CORS o "redirect_uri_mismatch"

**Problema**: Error de redirect URI no coincide.

**Soluciones:**

-   ✅ En Google Cloud Console, verifica las "Authorized redirect URIs"
-   ✅ Debe incluir: `https://[tu-proyecto].supabase.co/auth/v1/callback`
-   ✅ NO incluyas `myapp://logged` en Google, solo en Supabase

### 4. La app funciona en desarrollo web pero no en Android

**Problema**: Todo funciona con `ionic serve` pero no en la app.

**Soluciones:**

-   ✅ Verifica que estés usando `environment.prod.ts` en el build de producción
-   ✅ Asegúrate de hacer `npm run build && npx cap sync` después de cada cambio
-   ✅ Verifica los logs en Logcat de Android Studio
-   ✅ El baseUrl en production debe ser `myapp://` (tu esquema)

### 5. "Failed to set session" o problemas con tokens

**Problema**: Los tokens no se están guardando correctamente.

**Soluciones:**

-   ✅ Verifica que los tokens estén llegando en el deep link (console.log)
-   ✅ Asegúrate de que `setSession` sea async y esté esperando correctamente
-   ✅ Verifica que las credenciales de Supabase en environment sean correctas

### 6. El esquema personalizado no funciona

**Problema**: Android no reconoce tu esquema `myapp://`

**Soluciones:**

-   ✅ Después de modificar AndroidManifest.xml, haz `npx cap sync`
-   ✅ Limpia el build en Android Studio: **Build → Clean Project**
-   ✅ Desinstala la app del dispositivo/emulador e instálala de nuevo
-   ✅ Verifica que no haya typos en el esquema

### Comandos útiles para debugging:

```bash
# Ver logs de Android en tiempo real
adb logcat | grep -i "chromium\|capacitor\|supabase"

# Probar el deep link manualmente
adb shell am start -W -a android.intent.action.VIEW -d "myapp://logged#access_token=test" com.miapp.example

# Limpiar build y reconstruir
npm run build && npx cap sync && cd android && ./gradlew clean && cd ..

# Ver todos los dispositivos conectados
adb devices
```

## Resumen Final - Checklist Completo

### ✅ Configuración de Supabase:

-   [ ] Proyecto creado en Supabase
-   [ ] Google OAuth configurado con Client ID y Secret
-   [ ] Redirect URLs configuradas:
    -   `myapp://logged` (para Android)
    -   `http://localhost:8100/logged` (para desarrollo web)

### ✅ Configuración de Google Cloud:

-   [ ] Proyecto creado en Google Cloud Console
-   [ ] OAuth Consent Screen configurado
-   [ ] **Web client** creado (NO Android client)
-   [ ] Authorized redirect URIs:
    -   `https://[proyecto].supabase.co/auth/v1/callback`

### ✅ Configuración de la App Angular:

-   [ ] Supabase service creado con métodos de auth
-   [ ] Login component con botón de Google
-   [ ] Debug component para ver usuario
-   [ ] Logged page con sign out
-   [ ] Deep link service inicializado
-   [ ] Environment files configurados

### ✅ Configuración de Capacitor Android:

-   [ ] Capacitor instalado y configurado
-   [ ] `capacitor.config.ts` con appId correcto
-   [ ] Android agregado con `npx cap add android`
-   [ ] AndroidManifest.xml con intent-filter para esquema personalizado
-   [ ] Deep link listener funcionando

### ✅ Testing:

-   [ ] App corre en emulador/dispositivo
-   [ ] Botón de login abre navegador
-   [ ] Después de autenticar, vuelve a la app
-   [ ] Usuario se muestra correctamente
-   [ ] Sign out funciona

## URLs de ejemplo que debes tener

Para una app llamada "MiApp" con appId `com.miapp.example`:

**Supabase - Redirect URLs:**

```
myapp://logged
http://localhost:8100/logged
```

**Google Cloud Console - Authorized redirect URIs:**

```
https://abcdefghij.supabase.co/auth/v1/callback
```

**AndroidManifest.xml:**

```xml
<data android:scheme="myapp" />
```

**environment.prod.ts:**

```typescript
baseUrl: "myapp://";
```

## Next Steps - Próximos Pasos

Una vez que tengas la autenticación funcionando, puedes:

1. **Mejorar la UX:**

    - Agregar loading spinners
    - Manejar errores de autenticación
    - Guardar estado de autenticación (persist)

2. **Agregar más funcionalidad:**

    - Integrar con base de datos de Supabase
    - Agregar más providers (Facebook, Apple, etc.)
    - Implementar refresh tokens automático

3. **Preparar para producción:**

    - Configurar signing key para Android
    - Crear cuenta de Google Play Developer
    - Preparar íconos y splash screens
    - Configurar ProGuard/R8 para ofuscar código

4. **In-App Browser (Recomendado para producción):**
    - Usar `@capacitor/browser` para mejor control
    - Evita problemas de navegadores externos
    - Mejor experiencia de usuario

## Credits and References

-   Ionic Docs: [https://ionicframework.com/docs/](https://ionicframework.com/docs/)
-   Capacitor Docs: [https://capacitorjs.com/docs/](https://capacitorjs.com/docs/)
-   Supabase Docs: [https://supabase.com/docs/guides/getting-started/quickstarts/angular](https://supabase.com/docs/guides/getting-started/quickstarts/angular)
-   Angular Docs: [https://angular.io/docs](https://angular.io/docs)
-   Capacitor Android Deep Links: [https://capacitorjs.com/docs/guides/deep-links](https://capacitorjs.com/docs/guides/deep-links)
-   Google OAuth Setup: [https://console.cloud.google.com/](https://console.cloud.google.com/)
-   Supabase Social Auth Guide: [https://supabase.com/docs/guides/auth/social-login/auth-google](https://supabase.com/docs/guides/auth/social-login/auth-google)

**Tags:** [learning] | [tutorial] | [web] | [angular] | [ionic] | [android] | [capacitor] | [supabase]

---

© 2025 - Tutorial adaptado para Angular + Android

**Diferencias clave con iOS:**

-   ✅ Android NO requiere dominio propio
-   ✅ Usa Custom URL Schemes en lugar de Universal Links
-   ✅ Configuración más simple en AndroidManifest.xml
-   ✅ No requiere archivos en servidor web
-   ✅ No necesita cuenta de Apple Developer ($99/año)

---

---

_Adaptado del tutorial original de React + iOS en: [https://cjweed.com/capacitor-supabase-social-auth-react/](https://cjweed.com/capacitor-supabase-social-auth-react/)_
