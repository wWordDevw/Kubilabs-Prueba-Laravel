import type { ReactElement, ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { Task, TaskStatus } from '@/types';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  readonly task: Task;
  readonly onEdit: (task: Task) => void;
  readonly onDelete: (taskId: number) => void;
  readonly onStatusChange: (taskId: number, status: TaskStatus) => void;
  readonly index?: number;
  readonly isDraggingDisabled?: boolean;
}

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  index = 0,
  isDraggingDisabled = false,
}: TaskCardProps): ReactElement {
  const { t } = useTranslation();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task.id,
    data: {
      type: 'task',
      task,
      status: task.status,
    },
    disabled: isDraggingDisabled,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.3 : 1,
  };

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const newStatus: TaskStatus = event.target.value as TaskStatus;
    onStatusChange(task.id, newStatus);
  };

  const handleEditClick = (): void => {
    onEdit(task);
  };

  const handleDeleteClick = (): void => {
    onDelete(task.id);
  };

  const getStatusKey = (status: string): string => {
    return `tasks.status.${status}`;
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      className={`${styles.card} ${isDragging ? styles.dragging : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{
        duration: 0.4,
        delay: index * 0.05,
        ease: [0.22, 1, 0.36, 1]
      }}
      layout
    >
      <div className={styles.cardGlow} />

      {/* Drag Handle */}
      <div
        className={styles.dragHandle}
        {...attributes}
        {...listeners}
        title={t('tasks.dragToMove')}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="9" cy="5" r="1.5" />
          <circle cx="15" cy="5" r="1.5" />
          <circle cx="9" cy="12" r="1.5" />
          <circle cx="15" cy="12" r="1.5" />
          <circle cx="9" cy="19" r="1.5" />
          <circle cx="15" cy="19" r="1.5" />
        </svg>
      </div>

      <div className={styles.header}>
        <h3 className={styles.title}>{task.title}</h3>
        <span className={`${styles.badge} ${styles[`badge_${task.status}`]}`}>
          {t(getStatusKey(task.status))}
        </span>
      </div>

      {task.description !== null && task.description.length > 0 && (
        <p className={styles.description}>{task.description}</p>
      )}

      <div className={styles.footer}>
        <div className={styles.selectWrapper}>
          <select
            className={styles.statusSelect}
            value={task.status}
            onChange={handleStatusChange}
            aria-label={t('tasks.actions.changeStatus')}
          >
            <option value="pending">{t('tasks.status.pending')}</option>
            <option value="in_progress">{t('tasks.status.in_progress')}</option>
            <option value="completed">{t('tasks.status.completed')}</option>
          </select>
        </div>

        <div className={styles.actions}>
          <motion.button
            type="button"
            className={`${styles.actionBtn} ${styles.editBtn}`}
            onClick={handleEditClick}
            title={t('tasks.actions.edit')}
            aria-label={t('tasks.actions.edit')}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </motion.button>
          <motion.button
            type="button"
            className={`${styles.actionBtn} ${styles.deleteBtn}`}
            onClick={handleDeleteClick}
            title={t('tasks.actions.delete')}
            aria-label={t('tasks.actions.delete')}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
