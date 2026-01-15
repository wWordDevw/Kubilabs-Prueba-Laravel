import { useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ThemeToggle } from './ThemeToggle';
import styles from './Header.module.css';

export function Header(): ReactElement {
  const { t, i18n } = useTranslation();
  const [isLangOpen, setIsLangOpen] = useState(false);

  const currentLang = i18n.language;

  const changeLanguage = (lang: string): void => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
    setIsLangOpen(false);
  };

  return (
    <motion.header
      className={styles.header}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.container}>
        <motion.div
          className={styles.logo}
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <div className={styles.logoIcon}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <span className={styles.logoText}>{t('header.title')}</span>
        </motion.div>

        <nav className={styles.nav} aria-label="Navigation">
          <span className={styles.navItem}>{t('header.subtitle')}</span>

          <ThemeToggle />

          <div className={styles.langSelector}>
            <motion.button
              type="button"
              className={styles.langButton}
              onClick={() => setIsLangOpen(!isLangOpen)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label={t('language.switch')}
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
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <span>{currentLang.toUpperCase()}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`${styles.chevron} ${isLangOpen ? styles.chevronOpen : ''}`}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </motion.button>

            {isLangOpen && (
              <motion.div
                className={styles.langDropdown}
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <button
                  type="button"
                  className={`${styles.langOption} ${currentLang === 'en' ? styles.langOptionActive : ''}`}
                  onClick={() => changeLanguage('en')}
                >
                  <span className={styles.langFlag}>🇺🇸</span>
                  <span>{t('language.en')}</span>
                </button>
                <button
                  type="button"
                  className={`${styles.langOption} ${currentLang === 'es' ? styles.langOptionActive : ''}`}
                  onClick={() => changeLanguage('es')}
                >
                  <span className={styles.langFlag}>🇪🇸</span>
                  <span>{t('language.es')}</span>
                </button>
              </motion.div>
            )}
          </div>
        </nav>
      </div>

      <div className={styles.headerGlow} />
    </motion.header>
  );
}
