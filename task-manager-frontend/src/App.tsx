import { useState, useEffect, useCallback } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Header, UserList, TaskList, TaskForm, useToast, useConfirm } from '@/components';
import { apiService, ApiException } from '@/services/api';
import type { User, Task, TaskStatus, CreateUserDTO, CreateTaskDTO, UpdateTaskDTO } from '@/types';
import styles from './App.module.css';

// Función auxiliar para obtener mensajes de error amigables para el usuario
function getErrorMessage(error: unknown, t: TFunction, defaultKey: string): string {
  if (error instanceof ApiException) {
    const { statusCode, errors } = error;

    // Manejar errores de validación (422)
    if (statusCode === 422) {
      // Verificar errores específicos por campo
      if (errors) {
        if (errors.email) {
          const emailError = errors.email[0]?.toLowerCase() || '';
          if (emailError.includes('taken') || emailError.includes('exists') || emailError.includes('already') || emailError.includes('usado')) {
            return t('messages.error.duplicateEmail');
          }
          if (emailError.includes('valid') || emailError.includes('format') || emailError.includes('válido')) {
            return t('messages.error.invalidEmail');
          }
          return t('messages.error.userEmailRequired');
        }
        if (errors.name) {
          return t('messages.error.userNameRequired');
        }
        if (errors.title) {
          const titleError = errors.title[0]?.toLowerCase() || '';
          if (titleError.includes('required') || titleError.includes('requerido')) {
            return t('messages.error.taskTitleRequired');
          }
          if (titleError.includes('characters') || titleError.includes('min') || titleError.includes('caracteres')) {
            return t('messages.error.taskTitleMin');
          }
        }
      }
      // Siempre retornar error de validación traducido para 422
      return t('messages.error.validationError');
    }

    // Manejar otros códigos de estado HTTP
    switch (statusCode) {
      case 401:
        return t('messages.error.unauthorized');
      case 403:
        return t('messages.error.unauthorized');
      case 404:
        return t('messages.error.notFound');
      case 500:
      case 502:
      case 503:
        return t('messages.error.serverError');
      default:
        // No mostrar mensajes en inglés del servidor, usar traducciones por defecto
        return t(defaultKey);
    }
  }

  // Errores de red
  if (error instanceof TypeError && (error.message.includes('fetch') || error.message.includes('network'))) {
    return t('messages.error.networkError');
  }

  // Para errores genéricos, usar traducción por defecto en lugar del mensaje crudo
  return t(defaultKey);
}

interface AppState {
  users: User[];
  tasks: Task[];
  selectedUserId: number | null;
  editingTask: Task | null;
  showForm: boolean;
  loadingUsers: boolean;
  loadingTasks: boolean;
  formLoading: boolean;
}

const INITIAL_STATE: AppState = {
  users: [],
  tasks: [],
  selectedUserId: null,
  editingTask: null,
  showForm: false,
  loadingUsers: true,
  loadingTasks: false,
  formLoading: false,
};

function App(): ReactElement {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const [users, setUsers] = useState<User[]>(INITIAL_STATE.users);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_STATE.tasks);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(INITIAL_STATE.selectedUserId);
  const [editingTask, setEditingTask] = useState<Task | null>(INITIAL_STATE.editingTask);
  const [showForm, setShowForm] = useState<boolean>(INITIAL_STATE.showForm);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(INITIAL_STATE.loadingUsers);
  const [loadingTasks, setLoadingTasks] = useState<boolean>(INITIAL_STATE.loadingTasks);
  const [formLoading, setFormLoading] = useState<boolean>(INITIAL_STATE.formLoading);

  const selectedUser: User | undefined = users.find(
    (user: User): boolean => user.id === selectedUserId
  );

  const fetchUsers = useCallback(async (): Promise<void> => {
    try {
      setLoadingUsers(true);
      const data: User[] = await apiService.getUsers();
      setUsers(data);
      if (data.length > 0 && selectedUserId === null) {
        setSelectedUserId(data[0].id);
      }
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err, t, 'messages.error.loadUsers');
      showToast(errorMessage, 'error');
    } finally {
      setLoadingUsers(false);
    }
  }, [selectedUserId, t, showToast]);

  const fetchTasks = useCallback(async (userId: number): Promise<void> => {
    try {
      setLoadingTasks(true);
      const data: Task[] = await apiService.getUserTasks(userId);
      setTasks(data);
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err, t, 'messages.error.loadTasks');
      showToast(errorMessage, 'error');
    } finally {
      setLoadingTasks(false);
    }
  }, [t, showToast]);

  useEffect((): void => {
    void fetchUsers();
  }, [fetchUsers]);

  useEffect((): void => {
    if (selectedUserId !== null) {
      void fetchTasks(selectedUserId);
    }
  }, [selectedUserId, fetchTasks]);

  const handleSelectUser = (userId: number): void => {
    setSelectedUserId(userId);
    setTasks([]);
  };

  const handleCreateUser = async (data: CreateUserDTO): Promise<void> => {
    try {
      const newUser: User = await apiService.createUser(data);
      setUsers((prevUsers: User[]): User[] => [...prevUsers, newUser]);
      setSelectedUserId(newUser.id);
      showToast(t('messages.success.userCreated'), 'success');
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err, t, 'messages.error.createUser');
      showToast(errorMessage, 'error');
      throw err;
    }
  };

  const handleAddTask = (): void => {
    setEditingTask(null);
    setShowForm(true);
  };

  const handleEditTask = (task: Task): void => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleDeleteTask = async (taskId: number): Promise<void> => {
    const confirmed = await confirm({
      title: t('messages.confirm.deleteTitle'),
      message: t('messages.confirm.deleteMessage'),
      confirmText: t('messages.confirm.deleteConfirm'),
      cancelText: t('common.cancel'),
      type: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      await apiService.deleteTask(taskId);
      setTasks((prevTasks: Task[]): Task[] =>
        prevTasks.filter((task: Task): boolean => task.id !== taskId)
      );
      showToast(t('messages.success.taskDeleted'), 'success');
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err, t, 'messages.error.deleteTask');
      showToast(errorMessage, 'error');
    }
  };

  const handleStatusChange = async (taskId: number, status: TaskStatus): Promise<void> => {
    try {
      const updatedTask: Task = await apiService.updateTask(taskId, { status });
      setTasks((prevTasks: Task[]): Task[] =>
        prevTasks.map((task: Task): Task =>
          task.id === taskId ? updatedTask : task
        )
      );
      showToast(t('messages.success.statusUpdated'), 'success');
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err, t, 'messages.error.updateStatus');
      showToast(errorMessage, 'error');
    }
  };

  const handleFormSubmit = async (data: CreateTaskDTO | UpdateTaskDTO): Promise<void> => {
    try {
      setFormLoading(true);

      if (editingTask !== null) {
        const updatedTask: Task = await apiService.updateTask(
          editingTask.id,
          data as UpdateTaskDTO
        );
        setTasks((prevTasks: Task[]): Task[] =>
          prevTasks.map((task: Task): Task =>
            task.id === editingTask.id ? updatedTask : task
          )
        );
        showToast(t('messages.success.taskUpdated'), 'success');
      } else {
        const newTask: Task = await apiService.createTask(data as CreateTaskDTO);
        setTasks((prevTasks: Task[]): Task[] => [...prevTasks, newTask]);
        showToast(t('messages.success.taskCreated'), 'success');
      }

      setShowForm(false);
      setEditingTask(null);
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err, t, 'messages.error.saveTask');
      showToast(errorMessage, 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleFormCancel = (): void => {
    setShowForm(false);
    setEditingTask(null);
  };

  return (
    <div className={styles.app}>
      <Header />

      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.grid}>
            <aside className={styles.sidebar}>
              <UserList
                users={users}
                selectedUserId={selectedUserId}
                onSelectUser={handleSelectUser}
                onCreateUser={handleCreateUser}
                loading={loadingUsers}
              />
            </aside>

            <section className={styles.content}>
              {selectedUser !== undefined ? (
                <TaskList
                  tasks={tasks}
                  userName={selectedUser.name}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                  onAddTask={handleAddTask}
                  loading={loadingTasks}
                />
              ) : (
                <motion.div
                  className={styles.noUser}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                    <line x1="9" y1="9" x2="9.01" y2="9" />
                    <line x1="15" y1="9" x2="15.01" y2="9" />
                  </svg>
                  <p>{t('tasks.selectUser')}</p>
                </motion.div>
              )}
            </section>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {showForm && selectedUserId !== null && (
          <TaskForm
            task={editingTask}
            userId={selectedUserId}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            loading={formLoading}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
