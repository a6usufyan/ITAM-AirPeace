
import axios from 'axios';

// Configure Axios for Laravel Sanctum SPA authentication.
axios.defaults.withCredentials = true;
axios.defaults.withXSRFToken = true;
//withCredentials	sends session cookies with requests.
//withXSRFToken automatically sends the CSRF token header.

// Default headers for API requests.
axios.defaults.headers.common['Accept'] = 'application/json';
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
//Accept tells Laravel to return JSON responses.
//X-Requested-With identifies requests as AJAX requests.

export default axios;
