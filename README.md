# Nutrack

Aplicación React para registrar alimentos, consumos, objetivos y progreso diario. Se ejecuta en web y puede integrarse en iOS y Android mediante Capacitor.

## Requisitos

- Node.js 24 o superior y npm
- Xcode 27 o superior para compilar iOS con Capacitor 9
- Android Studio para compilar Android

## Desarrollo

```bash
npm install
npm run dev
```

Vite muestra en la terminal la URL local del servidor.

## Comprobaciones y compilación

```bash
npm test
npm run build
npm run preview
```

`npm test` ejecuta pruebas unitarias con el runner integrado de Node.js. `npm run build` genera la web de producción en `build/`.

## Aplicaciones nativas

Después de compilar la web:

```bash
npm run sync
npm run open:ios
npm run open:android
```

El proyecto nativo de iOS está incluido y se ha actualizado a Capacitor 9. El paquete de Android está instalado, pero este repositorio no contiene una carpeta `android/`; por tanto, Android todavía no se puede sincronizar ni abrir desde aquí.

## Datos y servicios

La aplicación utiliza Firebase Authentication para registro, inicio/cierre de sesión, verificación de correo y recuperación de contraseña. Los datos de alimentos, consumos, objetivos e historial se guardan por cuenta en Firestore, bajo `users/{uid}/data/{key}`. Firestore también mantiene una caché local para trabajar temporalmente sin conexión y sincronizar al recuperar conexión.

Las cuentas nuevas comienzan con la lista de alimentos vacía; cada alimento añadido por el usuario se guarda en Firestore. Los objetivos iniciales están definidos en `src/App.jsx`.

En la pantalla de objetivos se pueden configurar recordatorios locales independientes para desayuno, comida y cena. Empiezan desactivados, usan horarios sugeridos de 08:00, 14:00 y 21:00, y se guardan solo en el dispositivo donde se configuran. Al tocar una notificación, la app abre «Registrar».

La política de privacidad está preparada en [`POLITICA_PRIVACIDAD.md`](./POLITICA_PRIVACIDAD.md) y como página estática en `docs/privacy/`. El alojamiento de Firebase está configurado para `https://nutrack-privacy.web.app/`; hay que crear el sitio y desplegarlo desde el proyecto Firebase `appnutrack` para activar la URL.

## Estructura principal

```text
src/
  components/   Componentes compartidos
  constants/    Constantes de la aplicación
  context/      Contextos, incluida la sesión
  hooks/        Hooks de React y persistencia
  pages/        Pantallas principales
  styles/       Estilos por pantalla
  utils/        Funciones auxiliares
```

## Limitaciones conocidas

- No hay cobertura automatizada de componentes ni pruebas de extremo a extremo.
- El catálogo de alimentos aún está pendiente de definirse; las cuentas nuevas empiezan sin alimentos precargados.
- Las secciones de la app y Firestore se cargan bajo demanda. El chunk diferido de Firestore supera los 500 kB minificados (aprox. 162 kB gzip); solo se solicita al entrar en la app autenticada.
- La dependencia transitiva `tar` del Capacitor CLI se fija en la versión 8.0.2, que incluye la corrección de la alerta de seguridad. Las auditorías completa y de producción deben permanecer sin vulnerabilidades conocidas.
- La compilación nativa de iOS se ha verificado con Xcode. No se ha podido validar Android porque falta el proyecto nativo `android/`.
