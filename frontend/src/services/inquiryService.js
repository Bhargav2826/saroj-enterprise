import api from './api';

export const submitInquiry = async (payload) => {
  const { data } = await api.post('/inquiries', payload);
  return data;
};

export const fetchInquiries = async (params = {}) => {
  const { data } = await api.get('/inquiries', { params });
  return data;
};

export const updateInquiryStatus = async (id, status) => {
  const { data } = await api.put(`/inquiries/${id}`, { status });
  return data;
};

export const deleteInquiry = async (id) => {
  const { data } = await api.delete(`/inquiries/${id}`);
  return data;
};
