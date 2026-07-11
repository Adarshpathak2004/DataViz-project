// CLIENT_URL / CORS_ORIGIN may hold a single origin or a comma-separated list
// (e.g. a stable production domain plus a specific preview deploy URL).
const parseOrigins = (value) => (value || '')
    .split(/[,\s]+/)
    .map((entry) => entry.trim().replace(/\/$/, ''))
    .filter(Boolean);

export default parseOrigins;
