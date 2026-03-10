import axios from '@/utils/request';

export function uploadPhoto(file) {
  const formData = new FormData();
  formData.append('file', file);

  return axios.post('/photo/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

export function downloadPhoto(id) {
  return axios.get(`/photo/${id}`, {
    responseType: 'blob'
  });
}