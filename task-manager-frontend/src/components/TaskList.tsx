import { useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  pointerWithin,
} from '@dnd-kit/core';
import type { DragStartEvent, DragEndEvent, DragOverEvent } from '@dnd-kit/core';
import { snapCenterToCursor } from '@dnd-kit/modifiers';
import type { Task, TaskStatus } from '@/types';
import { TaskCard } from './TaskCard';
import styles from './TaskList.module.css';

interface TaskListProps {
  readonly tasks: readonly Task[];
  readonly userName: string;
  readonly onEdit: (task: Task) => void;
  readonly onDelete: (taskId: number) => void;
  readonly onStatusChange: (taskId: number, status: TaskStatus) => void;
  readonly onAddTask: () => void;
  readonly loading?: boolean;
}

interface TasksByStatus {
  readonly pending: Task[];
  readonly inProgress: Task[];
  readonly completed: Task[];
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const columnVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

// Componente de columna droppable
interface DroppableColumnProps {
  readonly id: TaskStatus;
  readonly children: React.ReactNode;
  readonly isOver: boolean;
}

function DroppableColumn({ id, children, isOver }: DroppableColumnProps): ReactElement {
  const { setNodeRef, isOver: isOverThis } = useDroppable({
    id,
    data: {
      type: 'column',
      status: id,
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={`${styles.columnContent} ${isOver || isOverThis ? styles.columnOver : ''}`}
    >
      {children}
    </div>
  );
}

export function TaskList({
  tasks,
  userName,
  onEdit,
  onDelete,
  onStatusChange,
  onAddTask,
  loading = false,
}: TaskListProps): ReactElement {
  const { t } = useTranslation();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent): void => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  // Función auxiliar para obtener la columna/estado destino
  const getTargetColumn = (overId: string | number, overData: Record<string, unknown> | undefined): TaskStatus | null => {
    // Si tiene data de tipo columna, usar el status directamente
    if (overData?.type === 'column' && overData?.status) {
      return overData.status as TaskStatus;
    }

    // Si es un id de columna directamente
    const columnIds: TaskStatus[] = ['pending', 'in_progress', 'completed'];
    const overIdStr = String(overId);
    if (columnIds.includes(overIdStr as TaskStatus)) {
      return overIdStr as TaskStatus;
    }

    return null;
  };

  const handleDragOver = (event: DragOverEvent): void => {
    const { over } = event;
    if (over) {
      const targetColumn = getTargetColumn(over.id, over.data.current);
      setOverColumn(targetColumn);
    } else {
      setOverColumn(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent): void => {
    const { active, over } = event;

    setActiveTask(null);
    setOverColumn(null);

    if (!over) return;

    const taskId = active.id as number;
    const targetColumn = getTargetColumn(over.id, over.data.current);

    if (!targetColumn) return;

    // Obtener la tarea arrastrada
    const task = tasks.find((t) => t.id === taskId);

    // Solo actualizar si el estado es diferente
    if (task && task.status !== targetColumn) {
      onStatusChange(taskId, targetColumn);
    }
  };

  const filterTasksByStatus = (): TasksByStatus => {
    const pending: Task[] = [];
    const inProgress: Task[] = [];
    const completed: Task[] = [];

    tasks.forEach((task: Task): void => {
      switch (task.status) {
        case 'pending':
          pending.push(task);
          break;
        case 'in_progress':
          inProgress.push(task);
          break;
        case 'completed':
          completed.push(task);
          break;
      }
    });

    return { pending, inProgress, completed };
  };

  if (loading) {
    return (
      <motion.div
        className={styles.container}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className={styles.header}>
          <h2 className={styles.title}>{t('tasks.title', { name: userName })}</h2>
        </div>
        <div className="loading">
          <div className="spinner" aria-label={t('tasks.loading')} />
        </div>
      </motion.div>
    );
  }

  const { pending, inProgress, completed }: TasksByStatus = filterTasksByStatus();
  const totalTasks: number = tasks.length;

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.header}>
        <div className={styles.headerInfo}>
          <h2 className={styles.title}>{t('tasks.title', { name: userName })}</h2>
          <div className={styles.stats}>
            <span className={styles.stat}>
              <span className={`${styles.statDot} ${styles.pendingDot}`} />
              {pending.length}
            </span>
            <span className={styles.stat}>
              <span className={`${styles.statDot} ${styles.progressDot}`} />
              {inProgress.length}
            </span>
            <span className={styles.stat}>
              <span className={`${styles.statDot} ${styles.completedDot}`} />
              {completed.length}
            </span>
          </div>
        </div>
        <motion.button
          type="button"
          className="btn btn-primary"
          onClick={onAddTask}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          {t('tasks.add')}
        </motion.button>
      </div>

      {totalTasks === 0 ? (
        <motion.div
          className={styles.emptyState}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className={styles.emptyIcon}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
          </div>
          <h3 className={styles.emptyTitle}>{t('tasks.empty')}</h3>
          <p className={styles.emptyText}>{t('tasks.emptyDescription')}</p>
          <motion.button
            type="button"
            className="btn btn-primary"
            onClick={onAddTask}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {t('tasks.add')}
          </motion.button>
        </motion.div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <motion.div
            className={styles.columns}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Columna Pendiente */}
            <motion.div className={styles.column} variants={columnVariants}>
              <div className={`${styles.columnHeader} ${styles.pendingHeader}`}>
                <div className={styles.columnTitle}>
                  <span className={`${styles.columnDot} ${styles.pendingDot}`} aria-hidden="true" />
                  <span>{t('tasks.status.pending')}</span>
                </div>
                <span className={styles.count}>{pending.length}</span>
              </div>
              <DroppableColumn id="pending" isOver={overColumn === 'pending'}>
                <AnimatePresence mode="popLayout">
                  {pending.map((task: Task, index: number): ReactElement => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onStatusChange={onStatusChange}
                      index={index}
                    />
                  ))}
                </AnimatePresence>
                {pending.length === 0 && (
                  <div className={styles.emptyColumn}>
                    {t('tasks.dropHere')}
                  </div>
                )}
              </DroppableColumn>
            </motion.div>

            {/* Columna En Progreso */}
            <motion.div className={styles.column} variants={columnVariants}>
              <div className={`${styles.columnHeader} ${styles.progressHeader}`}>
                <div className={styles.columnTitle}>
                  <span className={`${styles.columnDot} ${styles.progressDot}`} aria-hidden="true" />
                  <span>{t('tasks.status.in_progress')}</span>
                </div>
                <span className={styles.count}>{inProgress.length}</span>
              </div>
              <DroppableColumn id="in_progress" isOver={overColumn === 'in_progress'}>
                <AnimatePresence mode="popLayout">
                  {inProgress.map((task: Task, index: number): ReactElement => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onStatusChange={onStatusChange}
                      index={index}
                    />
                  ))}
                </AnimatePresence>
                {inProgress.length === 0 && (
                  <div className={styles.emptyColumn}>
                    {t('tasks.dropHere')}
                  </div>
                )}
              </DroppableColumn>
            </motion.div>

            {/* Columna Completada */}
            <motion.div className={styles.column} variants={columnVariants}>
              <div className={`${styles.columnHeader} ${styles.completedHeader}`}>
                <div className={styles.columnTitle}>
                  <span className={`${styles.columnDot} ${styles.completedDot}`} aria-hidden="true" />
                  <span>{t('tasks.status.completed')}</span>
                </div>
                <span className={styles.count}>{completed.length}</span>
              </div>
              <DroppableColumn id="completed" isOver={overColumn === 'completed'}>
                <AnimatePresence mode="popLayout">
                  {completed.map((task: Task, index: number): ReactElement => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onStatusChange={onStatusChange}
                      index={index}
                    />
                  ))}
                </AnimatePresence>
                {completed.length === 0 && (
                  <div className={styles.emptyColumn}>
                    {t('tasks.dropHere')}
                  </div>
                )}
              </DroppableColumn>
            </motion.div>
          </motion.div>

          {/* Drag Overlay */}
          <DragOverlay modifiers={[snapCenterToCursor]}>
            {activeTask ? (
              <div className={styles.dragOverlay}>
                <TaskCard
                  task={activeTask}
                  onEdit={() => {}}
                  onDelete={() => {}}
                  onStatusChange={() => {}}
                  isDraggingDisabled
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </motion.div>
  );
}
