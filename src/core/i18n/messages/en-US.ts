export const enUS = {
  home: {
    subtitle: "Frontend scaffold. Authentication and product UI to be built here.",
    databaseChecking: "Connecting to the database…",
    databaseConnected: "Database connected · {version} · {now}",
    databaseUnavailable: "Database unavailable: {message} (check DATABASE_URL in .env)",
  },
  controls: {
    switchLanguage: "Switch language",
    toggleTheme: "Toggle theme",
  },
};

/** The shape every locale must fill in; derived from the English messages. */
export type Messages = typeof enUS;
