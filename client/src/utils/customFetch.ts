import axios from 'axios';
import { appConfig } from '@/config/appConfig';

const customFetch = axios.create({
  baseURL: appConfig.API_BASE_URL,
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
