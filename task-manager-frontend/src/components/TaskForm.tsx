import { useState, useEffect, useCallback } from 'react';
import type { ReactElement, FormEvent, ChangeEvent, MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import type { Task, TaskStatus, CreateTaskDTO, UpdateTaskDTO, FormValidationErrors } from '@/types';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import styles from './TaskForm.module.css';

interface TaskFormProps {
  readonly task?: Task | null;
  readonly userId: number;
  readonly onSubmit: (data: CreateTaskDTO | UpdateTaskDTO) => Promise<void>;
  readonly onCancel: () => void;
  readonly loading?: boolean;
}

const MIN_TITLE_LENGTH: number = 5;
const MAX_DESCRIPTION_LENGTH: number = 500;
const DEFAULT_STATUS: TaskStatus = 'pending';

export function TaskForm({
  task,
  userId,
  onSubmit,
  onCancel,
  loading = false
}: TaskFormProps): ReactElement {
  const { t, i18n } = useTranslation();
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [status, setStatus] = useState<TaskStatus>(DEFAULT_STATUS);
  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [activeField, setActiveField] = useState<'title' | 'description' | null>(null);

  const handleSpeechResult = useCallback((transcript: string): void => {
    if (activeField === 'title') {
      setTitle((prev) => (prev + ' ' + transcript).trim());
    } else if (activeField === 'description') {
      setDescription((prev) => (prev + ' ' + transcript).trim());
    }
  }, [activeField]);

  const speechLang = i18n.language === 'es' ? 'es-ES' : 'en-US';

  const {
    isListening,
    isSupported: isSpeechSupported,
    startListening,
    stopListening,
  } = useSpeechRecognition({
    lang: speechLang,
    onResult: handleSpeechResult,
  });

  useEffect((): void => {
    if (task !== null && task !== undefined) {
      setTitle(task.title);
      setDescription(task.description ?? '');
      setStatus(task.status);
    } else {
      setTitle('');
      setDescription('');
      setStatus(DEFAULT_STATUS);
    }
    setErrors({});
  }, [task]);

  const validate = (): boolean => {
    const newErrors: FormValidationErrors = {};
    const trimmedTitle: string = title.trim();

    if (trimmedTitle.length === 0) {
      newErrors.title = t('form.validation.titleRequired');
    } else if (trimmedTitle.length < MIN_TITLE_LENGTH) {
      newErrors.title = t('form.validation.titleMin');
    }

    if (description.length > MAX_DESCRIPTION_LENGTH) {
      newErrors.description = t('form.validation.descriptionMax');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const trimmedTitle: string = title.trim();
    const trimmedDescription: string = description.trim();

    if (task !== null && task !== undefined) {
      const updateData: UpdateTaskDTO = {
        title: trimmedTitle,
        description: trimmedDescription.length > 0 ? trimmedDescription : undefined,
        status,
      };
      await onSubmit(updateData);
    } else {
      const createData: CreateTaskDTO = {
        title: trimmedTitle,
        description: trimmedDescription.length > 0 ? trimmedDescription : undefined,
        status,
        user_id: userId,
      };
      await onSubmit(createData);
    }
  };

  const handleTitleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setTitle(event.target.value);
  };

  const handleDescriptionChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
    setDescription(event.target.value);
  };

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    setStatus(event.target.value as TaskStatus);
  };

  const toggleSpeech = (field: 'title' | 'description'): void => {
    if (isListening && activeField === field) {
      stopListening();
      setActiveField(null);
    } else {
      if (isListening) {
        stopListening();
      }
      setActiveField(field);
      setTimeout(() => {
        startListening();
      }, 100);
    }
  };

  const handleOverlayClick = (): void => {
    onCancel();
  };

  const handleModalClick = (event: MouseEvent<HTMLDivElement>): void => {
    event.stopPropagation();
  };

  const isEditing: boolean = task !== null && task !== undefined;
  const formTitle: string = isEditing ? t('form.editTitle') : t('form.createTitle');
  const submitButtonText: string = isEditing ? t('form.buttons.update') : t('form.buttons.create');

  return (
    <AnimatePresence>
      <motion.div
        className={styles.overlay}
        onClick={handleOverlayClick}
        role="dialog"
        aria-modal="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <motion.div
          className={styles.modal}
          onClick={handleModalClick}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className={styles.modalGlow} />

          <div className={styles.header}>
            <h2 className={styles.title}>{formTitle}</h2>
            <motion.button
              type="button"
              className={styles.closeBtn}
              onClick={onCancel}
              aria-label={t('common.close')}
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </motion.button>
          </div>

          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            <div className={styles.field}>
              <label htmlFor="task-title" className="label">
                {t('form.fields.title')} <span className={styles.required}>*</span>
              </label>
              <div className={styles.inputWithMic}>
                <input
                  id="task-title"
                  type="text"
                  className={`input ${errors.title !== undefined ? styles.inputError : ''}`}
                  value={title}
                  onChange={handleTitleChange}
                  placeholder={t('form.fields.titlePlaceholder')}
                  disabled={loading}
                  aria-invalid={errors.title !== undefined}
                  aria-describedby={errors.title !== undefined ? 'title-error' : undefined}
                />
                {isSpeechSupported && (
                  <motion.button
                    type="button"
                    className={`${styles.micButton} ${isListening && activeField === 'title' ? styles.micActive : ''}`}
                    onClick={() => toggleSpeech('title')}
                    disabled={loading}
                    aria-label={isListening && activeField === 'title' ? t('speech.stop') : t('speech.start')}
                    title={isListening && activeField === 'title' ? t('speech.stop') : t('speech.start')}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {isListening && activeField === 'title' ? (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <rect x="6" y="6" width="12" height="12" rx="2" />
                      </svg>
                    ) : (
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
                        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                        <line x1="12" x2="12" y1="19" y2="22" />
                      </svg>
                    )}
                  </motion.button>
                )}
              </div>
              {isListening && activeField === 'title' && (
                <motion.span
                  className={styles.listeningIndicator}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <span className={styles.pulsingDot} />
                  {t('speech.listening')}
                </motion.span>
              )}
              {errors.title !== undefined && (
                <motion.span
                  id="title-error"
                  className="error-text"
                  role="alert"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {errors.title}
                </motion.span>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="task-description" className="label">
                {t('form.fields.description')}
              </label>
              <div className={styles.textareaWithMic}>
                <textarea
                  id="task-description"
                  className={`textarea ${errors.description !== undefined ? styles.inputError : ''}`}
                  value={description}
                  onChange={handleDescriptionChange}
                  placeholder={t('form.fields.descriptionPlaceholder')}
                  disabled={loading}
                  aria-invalid={errors.description !== undefined}
                  aria-describedby="description-count"
                />
                {isSpeechSupported && (
                  <motion.button
                    type="button"
                    className={`${styles.micButton} ${styles.micButtonTextarea} ${isListening && activeField === 'description' ? styles.micActive : ''}`}
                    onClick={() => toggleSpeech('description')}
                    disabled={loading}
                    aria-label={isListening && activeField === 'description' ? t('speech.stop') : t('speech.start')}
                    title={isListening && activeField === 'description' ? t('speech.stop') : t('speech.start')}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {isListening && activeField === 'description' ? (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <rect x="6" y="6" width="12" height="12" rx="2" />
                      </svg>
                    ) : (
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
                        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                        <line x1="12" x2="12" y1="19" y2="22" />
                      </svg>
                    )}
                  </motion.button>
                )}
              </div>
              {isListening && activeField === 'description' && (
                <motion.span
                  className={styles.listeningIndicator}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <span className={styles.pulsingDot} />
                  {t('speech.listening')}
                </motion.span>
              )}
              <div id="description-count" className={styles.charCount}>
                <span className={description.length > MAX_DESCRIPTION_LENGTH ? styles.charCountError : ''}>
                  {description.length}
                </span>
                /{MAX_DESCRIPTION_LENGTH}
              </div>
              {errors.description !== undefined && (
                <motion.span
                  className="error-text"
                  role="alert"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {errors.description}
                </motion.span>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="task-status" className="label">
                {t('form.fields.status')}
              </label>
              <select
                id="task-status"
                className="select"
                value={status}
                onChange={handleStatusChange}
                disabled={loading}
              >
                <option value="pending">{t('tasks.status.pending')}</option>
                <option value="in_progress">{t('tasks.status.in_progress')}</option>
                <option value="completed">{t('tasks.status.completed')}</option>
              </select>
            </div>

            <div className={styles.actions}>
              <motion.button
                type="button"
                className="btn btn-secondary"
                onClick={onCancel}
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {t('form.buttons.cancel')}
              </motion.button>
              <motion.button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {loading ? (
                  <>
                    <span className={styles.btnSpinner} aria-hidden="true" />
                    {t('form.buttons.saving')}
                  </>
                ) : (
                  submitButtonText
                )}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
