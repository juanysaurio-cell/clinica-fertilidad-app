# Bitácora de rescate — Clínica de Fertilidad

> Escribe al menos 15 palabras por misión, con tus palabras y con datos de tu app
> (tu entidad, tus campos, lo que viste). Menciona algo de tu dominio: `tratamientos`,
> `protocolo`, `duracion` o `complejidad`. Las líneas que empiezan con ">" no cuentan.

## Misión 1

> ¿Qué propiedad de Flexbox estaba mal y cómo se veía la tarjeta antes y después?

Antes los elementos de la tarjeta de `tratamientos` se veían apilados en columna; al ajustar la dirección con Flexbox pasaron a alinearse en una sola fila limpia mostrando `protocolo`, `duracion` y `complejidad`.

## Misión 2

> ¿Qué fallaba en la lista o el buscador y por qué importa la key?

En el listado de `tratamientos` había claves duplicadas y problemas de búsqueda; usar un identificador único en la `key` evita colisiones al filtrar o reordenar registros con nombres o campos similares.

## Misión 3

> ¿Qué error de navegación encontraste y cómo lo detectaste?

Se detectaron rutas duplicadas y marcadores colados en la navegación de `tratamientos`, además de errores de tipos en `pnpm type-check`; al corregir el stack y el nombre de la ruta `Detalle` volvió a navegar bien.

## Misión 4

> ¿Por qué la estrella no reaccionaba (o reaccionaba mal)? ¿Qué regla de Zustand se rompía?

La estrella fallaba porque el store mutaba arreglos directamente o filtraba mal al quitar un favorito; al devolver siempre un nuevo arreglo sin mutar el estado previo y suscribirse con selector en Zustand, la selección funcionó bien en `tratamientos`.

## Misión 5

> ¿Qué hacía mal TanStack Query y cómo lo comprobaste?

TanStack Query reutilizaba una clave genérica o no refrescaba bien al cambiar de registro; al separar la `queryKey` por `id` e invalidar `tratamientos` tras crear, abrir distintos registros mostró los datos de `protocolo`, `duracion` y `complejidad` sin quedarse pegado.

## Misión 6

> ¿Qué dejaba pasar el formulario? Escribe el registro que creaste.

El formulario enviaba datos sin validar o con `duracion` sin convertir a número y la API rechazaba; al conectar la validación y crear el registro con `nombre`, `protocolo`, `duracion` y `complejidad` (como `asdsad`), quedó guardado correctamente.

## Misión 7

> ¿Por qué se perdían los favoritos al recargar?

Los favoritos se borraban al recargar porque se limpiaban al arrancar la app o no se persistían bien los `ids`; al guardar los `ids` en `partialize` y quitar la limpieza al inicio, los favoritos de `tratamientos` sobrevivieron al recargar.

## Misión 8

> Describe el flujo 401 → refresh → reintento tal como lo viste en tu API.

Al expirar el token y hacer una petición sobre `tratamientos`, la API devolvió 401, el interceptor refrescó el token, guardó los nuevos tokens y reintentó la petición original con `Bearer` usando la instancia `api` sin sacarme al login.

## Misión 9

> Jefe final: ¿qué hiciste para que tu app resistiera la API hostil?

Pendiente de ejecutar y probar contra el jefe final sobre la entidad de `tratamientos` y sus campos `protocolo`, `duracion` y `complejidad`.