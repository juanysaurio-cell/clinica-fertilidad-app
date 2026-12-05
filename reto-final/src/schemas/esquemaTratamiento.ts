import { z } from 'zod';
import { CATEGORIAS } from '../config';

export const esquemaTratamiento = z.object({
  nombre: z.string().trim().min(3, 'Mínimo 3 caracteres'),
  protocolo: z.string().trim().min(2, 'Obligatorio'),
  duracion: z.coerce.number({ error: 'Debe ser un número' }).min(0, 'No puede ser negativo'),
  complejidad: z.enum(CATEGORIAS, { error: 'Elige una opción' }),
});

/** Lo que escribe el formulario */
export type EntradaTratamiento = z.input<typeof esquemaTratamiento>;
/** Lo que sale validado */
export type SalidaTratamiento = z.output<typeof esquemaTratamiento>;