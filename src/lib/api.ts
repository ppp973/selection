import axios from 'axios';

const BASE_URL = 'https://selectionwayapi.vipstydy.site';

export const api = axios.create({
  baseURL: BASE_URL,
});

export interface Batch {
  id: string;
  title: string;
  banner: string;
}

export interface Video {
  title: string;
  class_link: string;
}

export interface TopicVideos {
  topicName: string;
  classes: Video[];
}

export interface Pdf {
  title: string;
  uploadPdf: string;
}

export interface TopicPdfs {
  topicName: string;
  pdfs: Pdf[];
}

export const getBatches = async (): Promise<Batch[]> => {
  const response = await api.get('/allbatch');
  return response.data.data;
};

export const getChapters = async (batchId: string): Promise<TopicVideos[]> => {
  const response = await api.get(`/chapter/${batchId}`);
  return response.data.classes;
};

export const getPdfs = async (batchId: string): Promise<TopicPdfs[]> => {
  const response = await api.get(`/pdf/${batchId}`);
  return response.data.topics;
};
