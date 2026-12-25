// Production API URL. Local development can use the local Express server.
window.PAANI_API_URL = window.PAANI_API_URL || (
  ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost:5000/api'
    : 'https://pani-alert-backend-eight.vercel.app/api'
);
