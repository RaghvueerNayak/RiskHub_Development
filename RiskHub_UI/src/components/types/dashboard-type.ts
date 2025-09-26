
export interface formFieldType {
  id: string,
  label: string,
  type: string,
  rules?: {
    required?: string;
    minLength?: {
      value: number;
      message: string;
    };
    maxLength?: {
      value: number;
      message: string;
    };
    pattern?: {
      value: RegExp;
      message: string;
    };
    validate?: (value: string) => boolean | string;
  };
  helpText: string,
  visible: boolean,
  selectValues: any[],
  labelGridSize?:number,
  fieldGridSize?:number,
}
