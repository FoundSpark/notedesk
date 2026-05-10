/** 来源文件中的文本块 */
export interface Chunk {
  index: number;
  title: string;
  text: string;
}

/** 来源文件 */
export interface Source {
  id: string;
  notebookId: string;
  filename: string;
  type: 'epub' | 'pdf' | 'txt' | 'md' | 'paste';
  addedAt: string;
  textLength: number;
  chunks: Chunk[];
}
