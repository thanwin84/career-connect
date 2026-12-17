import axios from 'axios';

const baseURL =
  process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:5100/api/v1';

const customFetch = axios.create({
  baseURL,
  withCredentials: true,
});

customFetch.interceptors.response.use(
  function (response) {
    return response.data;
  },
  function (error) {
    return Promise.reject(error);
  }
);

export default customFetch;
