# Política de privacidad de Nutrack

**Borrador técnico; requiere revisión del responsable y asesoramiento legal antes de publicarse.**

**Última revisión técnica:** 7 de diciembre de 2026.

Esta política resume los tratamientos observables en el código actual. No constituye una confirmación de cumplimiento legal. Antes de publicar, el responsable debe completar y verificar su identidad, datos de contacto, ubicación, plazos de conservación, configuración de Firebase y demás obligaciones aplicables.

## Responsable

- **Responsable del tratamiento:** pendiente de confirmar.
- **Contacto de privacidad:** pendiente de confirmar.
- **Ubicación/domicilio:** pendiente de confirmar.

No publicar esta política con esos campos pendientes.

## Datos tratados

### Cuenta

El usuario puede registrarse e iniciar sesión con correo y contraseña mediante Firebase Authentication. La aplicación también utiliza el identificador de usuario de Firebase para asociar los datos a su cuenta y gestiona la verificación de correo y los correos de recuperación de contraseña.

El último correo utilizado se guarda en el almacenamiento local del navegador/dispositivo para facilitar el siguiente inicio de sesión.

### Datos de la aplicación

La aplicación guarda en Firestore, asociados al identificador de cuenta:

- Alimentos personalizados o cambios en la lista de alimentos.
- Consumos, cantidades, fechas y tipos de comida.
- Objetivos actuales e historial de cambios de objetivos.
- Registros diarios, incluidos hábitos y calorías quemadas.

El código guarda cada conjunto como JSON en documentos bajo `users/{uid}/data/{key}`. Firestore mantiene además una caché local para facilitar el uso temporal sin conexión y sincroniza los cambios al recuperar conexión.

Algunos datos pueden conservarse en almacenamiento local heredado por compatibilidad y migración. El correo más reciente se guarda localmente. El PDF generado puede compartirse por acción explícita del usuario mediante las funciones de compartir del dispositivo.

## Finalidades

- Crear y mantener la sesión de la cuenta.
- Guardar y sincronizar los datos introducidos por el usuario.
- Mostrar cálculos, objetivos, resúmenes e historial.
- Permitir restablecer contraseña, verificar correo y eliminar la cuenta.
- Generar un PDF cuando el usuario solicita exportar o compartirlo.

## Proveedores y comunicaciones

La aplicación se integra con Firebase Authentication y Cloud Firestore, servicios de Google Firebase configurados en el proyecto. El registro, verificación y recuperación de contraseña implican comunicaciones por correo gestionadas por Firebase.

La configuración del proyecto identifica el proyecto Firebase `appnutrack`. El responsable debe confirmar la región efectiva, condiciones del servicio, subencargados, transferencias internacionales y plazos aplicables en su configuración y contrato vigentes.

No se debe interpretar esta lista como una auditoría de red completa ni como una afirmación de que no existan otros tratamientos en servicios externos.

## Conservación y seguridad

Los datos asociados a la cuenta se conservan hasta que el usuario los elimina o solicita eliminar su cuenta, sujeto a las copias, registros y plazos que el proveedor pueda conservar según su configuración y condiciones. El comportamiento exacto de backups y retención debe confirmarse con la configuración del proyecto Firebase.

La app requiere una conexión para autenticación y sincronización; la caché permite operaciones locales temporalmente sin conexión. No afirmamos aquí medidas de cifrado, certificaciones o cumplimiento que no se hayan verificado.

## Eliminación de cuenta y datos

La interfaz ofrece una opción para eliminar la cuenta. El código vuelve a autenticar al usuario, elimina los documentos de datos que encuentra en la colección `users/{uid}/data` y después solicita a Firebase Auth eliminar la cuenta. También intenta limpiar el almacenamiento local del dispositivo.

Si una operación falla, puede que la eliminación no se complete por entero. La política final debe indicar un canal de contacto para solicitar ayuda y aclarar los plazos aplicables y las posibles copias retenidas por proveedores.

## Derechos y contacto

Las personas pueden ejercer los derechos que les reconozca la normativa aplicable y formular consultas mediante el contacto de privacidad que el responsable debe completar antes de publicar esta política.

## Cambios

Esta política debe actualizarse cuando cambien los datos tratados, los proveedores o las finalidades. La fecha de revisión debe reflejar la versión que se publique.

## Lista de publicación pendiente

- Identificar al responsable real y facilitar un contacto operativo.
- Confirmar la región de Firebase, configuración de Auth/Firestore, reglas de acceso, retención y condiciones aplicables.
- Revisar requisitos legales para los países y tiendas donde se distribuya la aplicación.
- Publicar solo afirmaciones verificadas sobre derechos, seguridad, copias, transferencias y conservación.
