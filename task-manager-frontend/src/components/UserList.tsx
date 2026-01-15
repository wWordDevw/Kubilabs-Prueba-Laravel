import { useState } from 'react';
import type { ReactElement, FormEvent, ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import type { User, CreateUserDTO } from '@/types';
import styles from './UserList.module.css';

interface UserListProps {
  readonly users: readonly User[];
  readonly selectedUserId: number | null;
  readonly onSelectUser: (userId: number) => void;
  readonly onCreateUser?: (data: CreateUserDTO) => Promise<void>;
  readonly loading?: boolean;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

export function UserList({
  users,
  selectedUserId,
  onSelectUser,
  onCreateUser,
  loading = false
}: UserListProps): ReactElement {
  const { t } = useTranslation();
  const [showForm, setShowForm] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [formLoading, setFormLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const getInitial = (userName: string): string => {
    return userName.charAt(0).toUpperCase();
  };

  const handleUserClick = (userId: number): void => {
    onSelectUser(userId);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!onCreateUser) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError(t('users.form.nameMin'));
      return;
    }

    if (!trimmedEmail.includes('@')) {
      setError(t('users.form.emailInvalid'));
      return;
    }

    try {
      setFormLoading(true);
      setError(null);
      await onCreateUser({ name: trimmedName, email: trimmedEmail });
      setName('');
      setEmail('');
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('users.form.error'));
    } finally {
      setFormLoading(false);
    }
  };

  const handleCancel = (): void => {
    setShowForm(false);
    setName('');
    setEmail('');
    setError(null);
  };

  if (loading) {
    return (
      <motion.div
        className={styles.container}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="loading">
          <div className="spinner" aria-label={t('users.loading')} />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.header}>
        <h2 className={styles.title}>{t('users.title')}</h2>
        <span className={styles.count}>{users.length}</span>
      </div>

      {/* Add User Button */}
      {onCreateUser && !showForm && (
        <motion.button
          type="button"
          className={styles.addButton}
          onClick={() => setShowForm(true)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="8.5" cy="7" r="4" />
            <line x1="20" y1="8" x2="20" y2="14" />
            <line x1="23" y1="11" x2="17" y2="11" />
          </svg>
          {t('users.addUser')}
        </motion.button>
      )}

      {/* Add User Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            className={styles.form}
            onSubmit={handleSubmit}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className={styles.formField}>
              <input
                type="text"
                className="input"
                placeholder={t('users.form.namePlaceholder')}
                value={name}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                disabled={formLoading}
              />
            </div>
            <div className={styles.formField}>
              <input
                type="email"
                className="input"
                placeholder={t('users.form.emailPlaceholder')}
                value={email}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                disabled={formLoading}
              />
            </div>
            {error && (
              <motion.p
                className={styles.formError}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {error}
              </motion.p>
            )}
            <div className={styles.formActions}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancel}
                disabled={formLoading}
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={formLoading}
              >
                {formLoading ? t('common.saving') : t('common.create')}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {users.length === 0 ? (
        <div className={styles.emptyState}>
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
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <p>{t('users.empty')}</p>
        </div>
      ) : (
        <motion.ul
          className={styles.list}
          role="listbox"
          aria-label={t('users.title')}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {users.map((user: User): ReactElement => {
            const isSelected: boolean = selectedUserId === user.id;

            return (
              <motion.li
                key={user.id}
                role="option"
                aria-selected={isSelected}
                variants={itemVariants}
              >
                <motion.button
                  type="button"
                  className={`${styles.userItem} ${isSelected ? styles.active : ''}`}
                  onClick={(): void => handleUserClick(user.id)}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className={`${styles.avatar} ${isSelected ? styles.avatarActive : ''}`} aria-hidden="true">
                    {getInitial(user.name)}
                  </div>
                  <div className={styles.userInfo}>
                    <span className={styles.userName}>{user.name}</span>
                    <span className={styles.userEmail}>{user.email}</span>
                  </div>
                  {isSelected && (
                    <motion.div
                      className={styles.activeIndicator}
                      layoutId="activeUser"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                </motion.button>
              </motion.li>
            );
          })}
        </motion.ul>
      )}
    </motion.div>
  );
}
