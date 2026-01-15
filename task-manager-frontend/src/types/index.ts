/** Estados posibles de una tarea */
export type TaskStatus = 'pending' | 'in_progress' | 'completed';

/** Etiquetas de estado en español */
export const TASK_STATUS_LABELS: Readonly<Record<TaskStatus, string>> = {
  pending: 'Pendiente',
  in_progress: 'En progreso',
  completed: 'Completada',
} as const;

/** Modelo de Usuario */
export interface User {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly created_at: string;
  readonly updated_at: string;
}

/** Modelo de Tarea */
export interface Task {
  readonly id: number;
  readonly title: string;
  readonly description: string | null;
  readonly status: TaskStatus;
  readonly user_id: number;
  readonly created_at: string;
  readonly updated_at: string;
  readonly user?: User;
}

/** DTO para crear un usuario */
export interface CreateUserDTO {
  readonly name: string;
  readonly email: string;
}

/** DTO para crear una tarea */
export interface CreateTaskDTO {
  readonly title: string;
  readonly description?: string;
  readonly status: TaskStatus;
  readonly user_id: number;
}

/** DTO para actualizar una tarea */
export interface UpdateTaskDTO {
  readonly title?: string;
  readonly description?: string;
  readonly status?: TaskStatus;
}

/** Estructura de error de la API */
export interface ApiError {
  readonly message: string;
  readonly errors?: Readonly<Record<string, readonly string[]>>;
}

/** Tipo para validación de formularios (mutable para uso en estado React) */
export interface FormValidationErrors {
  title?: string;
  description?: string;
  status?: string;
  user_id?: string;
}

/** Estado de carga para componentes */
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

/** Props base para componentes con estado de carga */
export interface WithLoadingState {
  readonly loading?: boolean;
  readonly error?: string | null;
}
