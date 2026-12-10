export type GridCellType = 'text' | 'number' | 'select' | 'date';

export interface GridSelectOption {
  label: string;
  value: string;
}

export interface GridColumnConfig {
  key: string;
  title: string;
  width: number;
  type: GridCellType;
  required?: boolean;
  placeholder?: string;
  options?: GridSelectOption[];
  align?: 'left' | 'right';
  visible?: boolean;
}

export type GridRowStatus = 'saved' | 'modified' | 'draft' | 'placeholder';

export interface GridRowData {
  id: string;
  isNewDraft?: boolean;
  rowStatus?: GridRowStatus;
  [key: string]: string | number | boolean | undefined;
}
