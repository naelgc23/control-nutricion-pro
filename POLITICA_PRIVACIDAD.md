# Política de privacidad de Nutrack

**Estado: texto preparado para publicación; el responsable debe comprobar su exactitud y revisar los requisitos legales de los países de distribución.**

**Última revisión técnica:** 7 de diciembre de 2026.

Esta política describe los tratamientos observados en la versión actual de Nutrack. La app está destinada al público general y no solicita ni comprueba la edad. El responsable debe revisar las obligaciones de privacidad y protección de menores aplicables en cada país antes de ofrecerla allí.

## 1. Responsable y contacto

- **Responsable:** Nael Georges Chehade, persona física.
- **Correo para privacidad y soporte:** nutrack.privacidad@gmail.com.
- **Domicilio postal:** no publicado en esta política.
- **Ámbito previsto:** disponibilidad internacional, sujeto a las restricciones de la tienda y a la normativa aplicable en cada país.

El responsable debe mantener operativo el correo indicado y atender las consultas recibidas.

## 2. Datos que trata la aplicación

### Datos de cuenta

Al registrarse o iniciar sesión, Firebase Authentication trata la dirección de correo electrónico, una credencial de autenticación y un identificador de usuario. Nutrack ofrece verificación de correo, inicio y cierre de sesión, recuperación de contraseña y eliminación de cuenta. La contraseña no se guarda en los documentos de datos de Nutrack.

El último correo utilizado puede guardarse en el almacenamiento local del dispositivo para facilitar el siguiente inicio de sesión.

### Datos introducidos en Nutrack

La app guarda en Cloud Firestore, asociados al identificador de la cuenta:

- Alimentos personalizados y sus valores nutricionales.
- Consumos, cantidades, fechas y tipos de comida.
- Objetivos nutricionales e historial de cambios.
- Registros diarios, hábitos y calorías quemadas.

Estos datos describen alimentación y hábitos y, según el contexto, podrían revelar información relacionada con la salud. El usuario decide qué información introduce.

### Datos guardados solo en el dispositivo

- Preferencias de recordatorios locales de desayuno, comida y cena, incluidos horarios y días elegidos. Son opcionales y no se sincronizan con Firestore según la implementación actual.
- El último correo usado para iniciar sesión.
- Caché local de Firestore para facilitar el uso temporal sin conexión.

Los recordatorios se programan en el sistema operativo del dispositivo. La app no los envía a un servidor de Nutrack.

### Exportación

Cuando el usuario solicita exportar o compartir el resumen, la app genera un PDF y utiliza la función de compartir del dispositivo. El usuario elige si lo comparte y con qué aplicación o destinatario.

## 3. Finalidades y bases jurídicas

Nutrack trata los datos para crear y mantener la cuenta, guardar y sincronizar la información introducida, mostrar cálculos y resúmenes, gestionar la recuperación y verificación de la cuenta, atender la eliminación solicitada y generar una exportación cuando el usuario la pide.

El tratamiento es necesario para prestar las funciones que el usuario solicita al crear una cuenta y usar Nutrack. Cuando la normativa exija consentimiento u otra base jurídica específica —por ejemplo, para datos de salud o de menores— el responsable deberá obtenerla antes de tratar esos datos en el territorio correspondiente. Los permisos de notificación del sistema operativo son opcionales y se solicitan cuando el usuario activa el primer recordatorio.

## 4. Proveedores y transferencias

La app utiliza Firebase Authentication y Cloud Firestore, servicios de Google Firebase configurados para el proyecto. Google puede tratar datos técnicos necesarios para prestar, proteger y mantener esos servicios conforme a la configuración, contratos y documentación aplicables.

Los datos pueden procesarse en los países donde Google o sus proveedores prestan servicios. El responsable debe mantener verificadas la región de Firestore, las condiciones de Google, los subencargados y las garantías aplicables a transferencias internacionales.

En el código de cliente revisado no se encontró integración explícita con herramientas de publicidad o analítica. Esta observación no sustituye una revisión de las configuraciones de Firebase, del alojamiento web, de los sistemas operativos ni de los servicios de terceros.

## 5. Conservación

Los datos de cuenta y los documentos de Nutrack se conservan mientras la cuenta siga activa o hasta que se solicite su eliminación, salvo los plazos de conservación que resulten legalmente aplicables. Google puede conservar copias de seguridad, registros técnicos u otros datos conforme a su configuración y condiciones; el responsable debe verificar esos plazos.

Las preferencias de recordatorios y el último correo permanecen en el almacenamiento local hasta que se eliminen los datos de la app o se borre el almacenamiento del dispositivo. La caché sin conexión también puede permanecer en el dispositivo según la gestión de almacenamiento del sistema y de Firestore.

## 6. Seguridad

Los datos sincronizados se guardan en Firebase/Firestore y la app los asocia al identificador de cada cuenta. El responsable debe verificar las reglas de seguridad de Firestore, la configuración de Firebase, los accesos administrativos y las medidas contractuales y técnicas vigentes. Esta política no afirma certificaciones, cifrado específico ni medidas que no se hayan comprobado.

## 7. Eliminación de cuenta y datos

La app ofrece una opción para eliminar la cuenta. El flujo actual solicita la contraseña para volver a autenticar al usuario, elimina los documentos que encuentra en `users/{uid}/data` y después solicita a Firebase Authentication eliminar la cuenta. También intenta limpiar el almacenamiento local del dispositivo en el que se realiza la operación.

El borrado del almacenamiento local de la app no garantiza por sí solo la eliminación inmediata de la caché persistente de Firestore en ese dispositivo ni en otros dispositivos donde se haya usado la cuenta. Las copias y registros que mantenga el proveedor pueden estar sujetos a sus propios plazos. Si se produce un error durante el proceso, la eliminación puede quedar incompleta; el usuario debe poder contactar con el responsable mediante el correo indicado en esta política.

## 8. Derechos y consultas

Las personas pueden solicitar acceso, rectificación, supresión, limitación u oposición al tratamiento, portabilidad o retirar un consentimiento cuando esos derechos sean aplicables conforme a la normativa de su país. También pueden presentar reclamaciones ante la autoridad competente. Para consultas o solicitudes, pueden escribir al correo indicado en la sección 1.

## 9. Público general y menores

Nutrack está destinada al público general. La app no solicita ni verifica la fecha de nacimiento y no aplica un bloqueo por edad. Esto no sustituye los requisitos de consentimiento parental, edad mínima u otras garantías que puedan exigir las leyes locales para el uso de servicios digitales o el tratamiento de datos de menores. El responsable debe cumplir las obligaciones aplicables en cada territorio.

## 10. Cambios en esta política

Esta política se actualizará cuando cambien los datos tratados, las finalidades, los proveedores o los requisitos aplicables. La fecha de revisión se actualizará al publicar cada versión.

## Revisión operativa

- Mantener actualizado el correo de contacto.
- Revisar periódicamente las prácticas de la app, Firebase y los requisitos legales en los mercados donde se ofrezca.
- Actualizar esta política si cambian los datos, finalidades o proveedores.
