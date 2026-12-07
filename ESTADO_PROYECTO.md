# Estado técnico del proyecto

Última revisión: 7 de diciembre de 2026.

## Funcionalidad presente

- Aplicación React/Vite para web y Capacitor para iOS y Android.
- Versión candidata a la primera carga de iOS en App Store Connect: 1.0.0 (build 1); la subida y la validación final de App Store siguen pendientes.
- Capacitor 9.1.0 en core, CLI y plataforma iOS; plugins oficiales Filesystem 9.0.0 y Share 9.0.2.
- El proyecto nativo iOS está migrado al punto de entrada SwiftUI requerido por Capacitor 9. El paquete Android está instalado, pero no existe la carpeta nativa `android/` en el repositorio.
- Autenticación Firebase por correo y contraseña, verificación de correo, restablecimiento de contraseña y eliminación de cuenta.
- Datos de alimentos, consumos, objetivos, historial de objetivos y registros diarios sincronizados por cuenta en Firestore.
- Caché local de Firestore para uso temporal sin conexión.
- Pantallas de resumen diario, registro, alimentos y objetivos; existe además el componente de historial aunque no aparece en la navegación principal actual.
- Exportación/compartición del resumen en PDF.
- Recordatorios locales opcionales para desayuno, comida y cena, configurables por hora y día en cada dispositivo; al tocar un aviso se abre «Registrar».

## Calidad y verificación

- `npm test`: pruebas unitarias de fechas locales, semanas y cuadrículas del calendario, recordatorios locales, cálculo nutricional, promedios mensuales y por intervalo del dashboard, historial de objetivos y orden de comidas mediante el runner integrado de Node.js.
- `npm run build`: compilación de producción con Vite.
- Compilación nativa de iOS verificada con Xcode 27.1; Android no se puede validar mientras no exista su proyecto nativo.
- Aún no hay pruebas automatizadas de interfaz, integración con Firebase ni flujos completos en navegador/dispositivo.
- Las secciones y Firestore usan carga diferida. El chunk de Firestore sigue superando 500 kB minificados (aprox. 162 kB gzip), pero se solicita después de autenticarse; el bundle inicial de la app es mucho menor.
- La dependencia transitiva `tar` del Capacitor CLI se fija en la versión 8.0.2 para incluir la corrección de la alerta de seguridad; las auditorías completa y de producción deben permanecer sin vulnerabilidades conocidas.

## Mantenimiento pendiente

- Mantener esta descripción sincronizada con los flujos y comandos del proyecto.
- Ampliar gradualmente las pruebas sobre cálculos nutricionales, persistencia y flujos de autenticación.
- Revisar si se puede reducir el chunk de Firestore manteniendo su caché persistente y sus suscripciones en tiempo real.
- Verificar que la fijación de `tar` se mantiene compatible cuando se actualice Capacitor CLI.
- Crear o recuperar el proyecto nativo de Android antes de validar esa plataforma.
- Definir el catálogo inicial de alimentos y verificar sus valores nutricionales con fuentes acordadas.
- Publicar la política desde `docs/privacy/` con GitHub Pages y revisar sus obligaciones locales antes de distribuir en cada mercado.
