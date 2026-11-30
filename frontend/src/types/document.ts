export interface Document {
  id: number;
  filename: string;
  file_path: string;
  content_type: string;
  file_size: number;
  status: string;
  created_at: string;
  extracted_text: string | null;
}

export interface DocumentSource {
  chunk_id: number;
  chunk_index: number;
  distance: number;
  content: string;
}

export interface DocumentQuestionResponse {
  document_id: number;
  question: string;
  answer: string;
  sources: DocumentSource[];
}